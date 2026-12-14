/**
 * Loads .acx actor xml file
 */

/*

Example #1:

<actor version="0.5" slug="chest" name="chest" class="Actor" resource="#chest" width="32" height="16" cols="2" rows="1">
    <collider x="-4" y="-4" width="24" height="24" />
</actor>

ACX v0.6 also accepts zero-based atlas coordinates instead of tileid:
<animation name="idle">
    <frame xy="6,10" duration="250"/>
</animation>
Use exactly one of xy or tileid per frame; tileid remains supported.

Example #2:

<actor version="0.5" slug="penguin-1" name="Penguin 1" class="MOB" resource="#mob1" width="88" height="88" cols="4" rows="4">
    <properties>
        <property name="spd" value="80"/>
        <property name="foo" value="bar"/>
    </properties>
    <collider x="0" y="0" width="22" height="22"/>
    <animation name="idle">
        <frame tileid="1" duration="100"/>
    </animation>
    <animation name="moveUp">
        <frame tileid="8" duration="100"/>
        <frame tileid="9" duration="100"/>
        <frame tileid="10" duration="100"/>
    </animation>
    <animation name="moveDown">
        <frame tileid="0" duration="100"/>
        <frame tileid="1" duration="100"/>
        <frame tileid="2" duration="100"/>
    </animation>
    <animation name="moveLeft">
        <frame tileid="12" duration="100"/>
        <frame tileid="13" duration="100"/>
        <frame tileid="14" duration="100"/>
    </animation>
    <animation name="moveRight">
        <frame tileid="4" duration="100"/>
        <frame tileid="5" duration="100"/>
        <frame tileid="6" duration="100"/>
    </animation>
    <mounts>
        <mount name="hand">
            <up x="0" y="-6" angle="180" rotate="true" behind="true"/>
            <down x="0" y="6" angle="0" rotate="false" behind="false"/>
            <left x="-6" y="2" angle="-90" rotate="true" behind="false"/>
            <right x="6" y="2" angle="90" rotate="true" behind="false"/>
        </mount>
    </mounts>
</actor>

*/

class LoaderACX {

    /**
     * Parse xml
     * @param args.id: string - unique id for an actor [optional]
     * @param args.type: string - group type for an actor [optional]
     * @param args.xml: string - xml to parse
     * @param args.scale: float - scale to multiply (default 1)
     * @param args.transform: {x, y} - where to spawn (default 0,0)
     * @param args.properties: custom properties
     */

    async parseActor(args) {
        const { id = null, type = null, scale = 1, transform = {x: 0, y: 0}, properties = {} } = args;

        if ('xml' in args) {
            const parser = new DOMParser();
            const doc = parser.parseFromString(args.xml, 'application/xml');
            const actor = doc.querySelector('actor');
            if (actor) {
                // Parse all data
                const params = this.parseData({
                    id,
                    type,
                    actor,
                    scale,
                    transform,
                    properties
                });
                // Create and return object
                if (params) {
                    const newActor = await this.createActor(params);
                    return newActor;
                }
            }
        }

        return null;
    }

    /**
     * Change xml string to serialized actor data
     */

    parseData(args) {
        const { actor, scale, transform } = args;
        const version = actor.getAttribute('version');
        if (version && (version == '0.2' || version == '0.3' || version == '0.4' || version == '0.5' || version == '0.6')) {
            const name = actor.getAttribute('name');
            const slug = actor.hasAttribute('slug') ? actor.getAttribute('slug') : parseSlug(name);
            const className = actor.hasAttribute('class') ? actor.getAttribute('class') : actor.getAttribute('type');
            const resource = actor.getAttribute('resource');
            const width = actor.getAttribute('width');
            const height = actor.getAttribute('height');
            const cols = actor.getAttribute('cols');
            const rows = actor.getAttribute('rows');
            if (name && className && resource && width && height && cols && rows) {

                // Base params
                const params = {
                    className,
                    name,
                    slug,
                    resource,
                    width: parseInt(width),
                    height: parseInt(height),
                    cols: parseInt(cols),
                    rows: parseInt(rows),
                    scale,
                    transform,
                };

                // Optional ID
                if (args.id) params['id'] = args.id;
                // Optional type
                if (args.type) params['type'] = args.type;

                // Properties (v0.3+)
                const acxProperties = parseProperties(actor.querySelector('properties'));
                const tmxProperties = ('properties' in args) ? args.properties : {};
                params['properties'] = {...acxProperties, ...tmxProperties};

                // Movement (v0.2+)
                const movement = actor.querySelector('movement');
                if (movement) {
                    const speed = movement.getAttribute('speed');
                    if (speed) params['properties']['spd'] = parseInt(speed);
                }

                // Collider
                const collider = actor.querySelector('collider');
                if (collider) {
                    const colliderX = collider.getAttribute('x');
                    const colliderY = collider.getAttribute('y');
                    const colliderWidth = collider.getAttribute('width');
                    const colliderHeight = collider.getAttribute('height');
                    if (colliderX && colliderY && colliderWidth && colliderHeight) {
                        params['collider'] = {
                            x: parseInt(colliderX),
                            y: parseInt(colliderY),
                            width: parseInt(colliderWidth),
                            height: parseInt(colliderHeight)
                        };
                    }
                }

                // Precalculate values
                if ('spd' in params['properties']) params['properties']['spd'] *= params.scale;
                if ('collider' in params) params['collider'] = {
                    x: params['collider'].x * params.scale,
                    y: params['collider'].y * params.scale,
                    width: params['collider'].width * params.scale,
                    height: params['collider'].height * params.scale
                };

                // Animations
                const animations = actor.querySelectorAll('animation');
                if (animations) {
                    const anim = {};
                    animations.forEach(animation => {
                        const animName = animation.getAttribute('name');
                        anim[animName] = [];
                        const frames = animation.querySelectorAll('frame');
                        frames.forEach(frame => {
                            let frameIndex = parseInt(frame.getAttribute('tileid'));
                            if (version === '0.6' && frame.hasAttribute('xy')) {
                                const xy = frame.getAttribute('xy').split(',').map(value => value.trim());
                                if (frame.hasAttribute('tileid') || xy.length !== 2 ||
                                    !xy.every(value => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)))) {
                                    throw new Error(`Invalid ACX animation "${animName}": xy requires two non-negative integer coordinates and no tileid`);
                                }
                                // AnimSprite converts zero-based atlas coordinates to a tile index.
                                frameIndex = xy.map(Number);
                            }
                            const duration = parseInt(frame.getAttribute('duration'));
                            anim[animName].push({frame: frameIndex, duration});
                        });
                    });
                    params['animations'] = anim;
                }

                // Mounts (v0.5+)
                const mountEls = actor.querySelectorAll('mounts > mount');
                if (mountEls.length) {
                    const mounts = {};
                    mountEls.forEach(mountEl => {
                        const slot = mountEl.getAttribute('name');
                        const table = {};
                        ['up', 'down', 'left', 'right'].forEach(direction => {
                            const directionEl = mountEl.querySelector(direction);
                            if (directionEl) {
                                table[direction] = {
                                    x: parseFloat(directionEl.getAttribute('x') || 0) * params.scale,
                                    y: parseFloat(directionEl.getAttribute('y') || 0) * params.scale,
                                    angle: parseFloat(directionEl.getAttribute('angle') || 0),
                                    rotate: directionEl.getAttribute('rotate') === 'true',
                                    behind: directionEl.getAttribute('behind') === 'true'
                                };
                            }
                        });
                        mounts[slot] = table;
                    });
                    params['mounts'] = mounts;
                }

                return params;
            }
        }
        else {
            console.error('Unreckognized ACX format')
        }
    }

    /**
     * Create an actor from serialized data (see actor.js:serialize())
     */

    async createActor(params) {
        let newActor = null;
        const classReference = new Function(`return ${params.className}`)();
        if (classReference) {
            newActor = new classReference(params);
        }
        else {
            newActor = new window[params.className];
        }
        if (newActor) await newActor.load();
        return newActor;
    }


}
