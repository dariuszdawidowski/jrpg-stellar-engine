/** Browser canvas API. Animation frame durations are milliseconds; update deltas are seconds. */
export = StellarEngine;

declare namespace StellarEngine {
    interface Point { x: number; y: number; }
    interface Collider { left: number; top: number; right: number; bottom: number; }
    interface Rectangle extends Point { width: number; height: number; }
    type Properties = Record<string, unknown>;
    interface Rotation { angle: number; offsetX: number; offsetY: number; }
    interface TransformOptions { x?: number; y?: number; rotation?: Rotation | null; }
    class Transform implements Point {
        constructor(options: TransformOptions);
        x: number;
        y: number;
        rotation: Rotation | null;
        clear(): void;
    }
    class Color {
        constructor(options?: { r?: number; g?: number; b?: number });
        r: number;
        g: number;
        b: number;
    }
    const Cache: {
        getImage(src: string): Promise<HTMLImageElement>;
        clear(): void;
    };
    interface SpriteOptions {
        id?: string | null;
        name?: string | null;
        slug?: string | null;
        resource: string | HTMLImageElement;
        width: number;
        height: number;
        cols?: number;
        rows?: number;
        cell?: number;
        scale?: number;
        transform?: TransformOptions;
    }
    interface GlowOptions { blur?: number; intensity?: number; }
    class Sprite {
        constructor(options: SpriteOptions);
        id: string | null;
        name: string | null;
        slug: string | null;
        resource: string | HTMLImageElement;
        transform: Transform;
        atlas: {
            width: number; height: number; cols: number; rows: number; cell: number;
            image: HTMLImageElement | null;
        };
        tile: {
            current: number; width: number; height: number;
            scaled: { factor: number; width: number; height: number; halfWidth: number; halfHeight: number };
        };
        origin: Point;
        load(): Promise<void>;
        position(x: number, y: number): void;
        rotation(angle: number, offsetX: number, offsetY: number): void;
        cell(index: number): void;
        getCollider(): Collider;
        update(deltaTime?: number): void;
        render(view: View, cullingMargin?: number): void;
        renderReflect(view: View): void;
        renderGlow(view: View, config?: GlowOptions): void;
        renderGlowLayer(view: View, config?: GlowOptions): void;
        debug(view: View): void;
    }
    interface AnimationFrame { frame: number | [number, number]; duration: number; }
    interface AnimSpriteOptions extends SpriteOptions { animations?: Record<string, AnimationFrame[]>; }
    interface AnimationState {
        animations: Record<string, AnimationFrame[]>;
        name: string | null;
        frames: AnimationFrame[] | null;
        index: number;
        time: number;
        loop: boolean;
        priority: number;
        play(name: string, loop?: boolean, priority?: number): void;
        update(deltaTime: number): void;
        stop(): void;
        frame(): number;
    }
    class AnimSprite extends Sprite {
        constructor(options: AnimSpriteOptions);
        anim: AnimationState;
        update(deltaTime?: number): void;
    }
    type Facing = 'up' | 'down' | 'left' | 'right';
    type Mountable = Omit<Sprite, 'render'> & { render(view: View): void };
    interface MountOffset { x?: number; y?: number; angle?: number; rotate?: boolean; behind?: boolean; }
    type MountOffsets = Partial<Record<Facing, MountOffset>>;
    interface ShadowOptions { rx?: number; ry?: number; alpha?: number; offsetY?: number; }
    interface ActorOptions extends AnimSpriteOptions {
        type?: string;
        properties?: Properties & { spd?: number };
        collider?: Rectangle;
        shadow?: boolean | ShadowOptions;
        reflect?: boolean;
        mounts?: Record<string, MountOffsets>;
    }
    interface MovementVector extends Point {
        dir: Point;
        readonly isUp: boolean;
        readonly isDown: boolean;
        readonly isLeft: boolean;
        readonly isRight: boolean;
        readonly isZero: boolean;
        set(x: number, y: number): void;
        clear(): void;
    }
    interface SerializedActor extends ActorOptions { className: string; }
    // The runtime subclass changes render's argument contract. Preserve that signature.
    interface Actor extends Omit<AnimSprite, 'render'> {}
    class Actor {
        constructor(options: ActorOptions);
        type: string;
        level: Level | null;
        view: View | null;
        properties: Properties & { spd?: number };
        transform: Transform & { vec: MovementVector };
        collider: Rectangle;
        shadow: boolean | ShadowOptions;
        reflect: boolean;
        diagonalNormalizer: number;
        mountPoints: Record<string, MountOffsets>;
        mounts: Record<string, { child: Mountable; offsets: MountOffsets }>;
        mountParent: Actor | null;
        mountDeferred: Record<string, boolean>;
        spawn?: RespawnPoint;
        idle(): void;
        getFacing(): Facing;
        mount(slot: string, child: Mountable, offsets?: MountOffsets | null): void;
        unmount(slot: string): Mountable | null;
        getMount(slot: string): Mountable | null;
        // Actor's second rendering argument is a mount flag, unlike Sprite's numeric margin.
        render(view: View, calledFromMount?: boolean, cullingMargin?: number): void;
        getMask(extend?: number): Collider;
        collide(others: Collider[], deltaTime: number): [number, number];
        collideGrid(grid: SpatialGrid, deltaTime: number): [number, number];
        move(x: number, y: number): void;
        stairsRight(others: Stairs[], deltaTime: number): number | null;
        stairsLeft(others: Stairs[], deltaTime: number): number | null;
        collideWithSprite(other: Sprite): boolean;
        collideWithMask(other: { getMask(extend?: number): Collider }, extend?: number): boolean;
        collideWithBox(other: Collider): boolean;
        renderShadow(view: View): void;
        serialize(): SerializedActor;
    }
    interface TileSetOptions extends SpriteOptions {
        anim?: Record<number, [number, number][]>;
        colliders?: Record<number, Rectangle[]>;
    }
    interface TileSet extends Omit<Sprite, 'render' | 'debug'> {}
    class TileSet {
        constructor(options: TileSetOptions);
        anim: Record<number, { nr: number; timer: number; sequence: [number, number][] }>;
        colliders: Record<number, Rectangle[]>;
        frame(index: number): number;
        getColliders(tiles: number[][], sx?: number, sy?: number, first?: number, margin?: number): Collider[];
        update(deltaTime: number): void;
        render(view: View, tiles: number[][], sx?: number, sy?: number, first?: number): void;
        debug(view: View, tiles: number[][], sx?: number, sy?: number, first?: number): void;
    }
    interface LevelLayer {
        type: string;
        name: string;
        class: string;
        properties: Properties;
        map?: number[][];
        offset?: Point;
        actors?: Actor[];
        src?: HTMLImageElement | null;
        x?: number; y?: number; w?: number; h?: number;
        repeat?: Point;
        parallax?: Point;
        coordinates?: 'world' | 'screen' | 'cover';
    }
    type RenderPass = { layers: string[]; render?: never } |
        { render: (view: View, level: Level) => void; lit?: boolean; layers?: never };
    interface LevelOptions { view: View; cullingMargin?: number; colliderGridCellSize?: number; chunkSize?: number; }
    interface SpawnOptions {
        id?: string;
        type: string;
        layer: string;
        x: number; y: number; w: number; h: number;
        actor: ActorLoadOptions | { data: SerializedActor };
        point?: RespawnPoint;
    }
    interface LevelLights {
        ambient: AmbientLight | null;
        points: PointLight[];
        spots: SpotLight[];
        mode: 'scene' | 'sprites';
    }
    class Level {
        constructor(options: LevelOptions);
        view: View;
        offset: Point;
        bounds: Collider;
        scale: number;
        tile: { w: number; h: number };
        tilesets: Map<string, { ref: TileSet; first: number }>;
        layers: LevelLayer[];
        actors: Record<string, Record<string, Actor>>;
        renderActors: Record<string, Actor[]>;
        spawnpoints: Record<string, SpawnPoint[]>;
        respawnpoints: RespawnPoint[];
        stairs: Stairs[];
        portals: Portal[];
        masks: Mask[];
        zgates: ZGate[];
        shapes: Shape[];
        texts: Text[];
        properties: Properties;
        lights: LevelLights;
        lightRender: Lighting;
        loader: { acx: LoaderACX };
        cullingMargin: number;
        colliders: Collider[] | null;
        colliderGrid: SpatialGrid | null;
        colliderGridCellSize: number;
        chunkSize: number;
        chunksEnabled: boolean;
        precalculateAmbient(color?: Color | null): Promise<void>;
        bakeChunks(): void;
        invalidateChunk(layerName: string, tileX: number, tileY: number): void;
        bakeChunk(layer: LevelLayer, cx: number, cy: number): void;
        genId(): number;
        getColliders(margin?: number): Collider[];
        getColliderGrid(cellSize?: number): SpatialGrid;
        invalidateColliderGrid(): void;
        getStairs(): Stairs[];
        getSpawnPoint(type: string): SpawnPoint | null;
        getSpawnPoint<T>(type: string, fallback: T): SpawnPoint | T;
        getSpawnPoints(type: string, fallback?: SpawnPoint[]): SpawnPoint[];
        respawn(): Promise<void>;
        spawn(options: SpawnOptions): Promise<Actor | null>;
        despawn(id: string): void;
        getPortal(name: string): Portal | undefined;
        getPortals(): Portal[];
        getMask(name: string): Mask | undefined;
        getMasks(): Mask[];
        getLayer(name: string): LevelLayer | null;
        getLayers(): LevelLayer[];
        resolveZBand(layer: LevelLayer): number;
        addCustomRenderLayer(name: string, actors: Record<string, (actor: Actor) => void>): void;
        update(deltaTime: number): void;
        render(view: View, layers?: string[] | { passes: RenderPass[] } | null): void;
        prepareRenderActors(view: View, layer: LevelLayer): void;
        applyZGates(actors: Actor[]): void;
        isActorVisible(view: View, actor: Actor): boolean;
        renderImageLayer(view: View, layer: LevelLayer): void;
        renderObjectsLayer(view: View, layer: LevelLayer): void;
        renderDeferredActors(view: View, layer: LevelLayer): void;
        renderTilesLayer(view: View, layer: LevelLayer): void;
        renderTilesLayerChunked(view: View, layer: LevelLayer): void;
        renderShadowsLayer(view: View, layer: LevelLayer): void;
        renderReflectLayer(view: View, layer: LevelLayer): void;
        renderCustomLayer(view: View, layer: LevelLayer): void;
        debug(view: View): void;
    }
    interface LevelLoadOptions { view: View; scale?: number; prefetch?: boolean; cullingMargin?: number; }
    interface TileSetLoadOptions { url?: string | null; resource?: string | HTMLImageElement | null; scale?: number; preload?: boolean; }
    interface ActorLoadOptions {
        xml: string;
        id?: string | null;
        type?: string | null;
        scale?: number;
        transform?: TransformOptions;
        properties?: Properties;
    }
    class LoaderACX {
        parseActor(options: ActorLoadOptions): Promise<Actor | null>;
        parseData(options: Omit<ActorLoadOptions, 'xml'> & { actor: Element }): SerializedActor | null;
        createActor(params: SerializedActor): Promise<Actor | null>;
    }
    class LoaderTSX {
        loadTileSet(options: TileSetLoadOptions & { url: string }): Promise<TileSet>;
        parseTileSet(options: TileSetLoadOptions & { xml: string }): Promise<TileSet>;
        fetchImage(url: string): Promise<HTMLImageElement>;
    }
    interface LevelResources {
        tsx: Record<string, { url: string; buffer: string | null; tileset: TileSet | null }>;
        acx: Record<string, string | null>;
    }
    class LoaderTMX {
        constructor(options?: { tilesets?: Record<string, TileSet> });
        tilesets: Record<string, TileSet> | null;
        loader: { tsx: LoaderTSX };
        loadLevel(options: LevelLoadOptions & { url: string }): Promise<Level>;
        parseLevel(options: LevelLoadOptions & { xml: string; url?: string | null }): Promise<Level>;
        createLevel(options: LevelOptions): Level;
        fetchResources(selector: Element, url: string | null, scale: number, prefetch: boolean): Promise<LevelResources>;
        parseTileSet(level: Level, resources: LevelResources, node: Element): void;
        parseImageLayer(level: Level, url: string | null, node: Element): Promise<void>;
        parseLayer(level: Level, node: Element): void;
        parseObjectGroup(level: Level, resources: LevelResources, node: Element): Promise<void>;
        parseObjectSpawn(level: Level, layer: LevelLayer, resources: LevelResources, name: string, x: number, y: number, w: number, h: number, properties: Properties): Promise<void>;
        parseObjectRespawn(level: Level, layer: LevelLayer, resources: LevelResources, name: string, x: number, y: number, w: number, h: number, properties: Properties): void;
        parseObjectStairs(level: Level, node: Element, x: number, y: number): void;
        parseObjectPortal(level: Level, node: Element, properties: Properties): void;
        parseObjectMask(level: Level, node: Element): void;
        parseObjectZGate(level: Level, node: Element, properties: Properties): void;
        parseObjectShape(level: Level, node: Element, properties: Properties): void;
        parseObjectText(level: Level, node: Element): void;
        parseObjectAmbientLight(level: Level, node: Element, properties: Properties): void;
        parseObjectPointLight(level: Level, node: Element, properties: Properties): void;
        parseObjectSpotLight(level: Level, node: Element, properties: Properties): void;
        parseObjectCustom(level: Level, node: Element, properties: Properties): unknown;
        calculateBounds(indexes: number[][], tileSize: number, offsetX: number, offsetY: number): Collider;
    }
    class View {
        constructor(options: { canvas: HTMLCanvasElement; bounds?: Collider; debug?: boolean; glowScale?: number });
        canvas: HTMLCanvasElement;
        ctx: CanvasRenderingContext2D;
        center: Point;
        offset: Point;
        bounds: Collider;
        debugEnabled: boolean;
        glowScale: number;
        glowCanvas: HTMLCanvasElement | null;
        glowCtx: CanvasRenderingContext2D | null;
        cls(): void;
        beginGlow(): void;
        compositeGlow(config?: GlowOptions): void;
        scroll(target: Point, delta: Point, levelBounds?: Collider | null, free?: Partial<Record<keyof Collider, boolean>>): void;
        fill(color: string): void;
        background(resource: CanvasImageSource, position: Point, size: { w: number; h: number }, repeat: Point, parallax: Point, coordinates?: 'world' | 'screen' | 'cover'): void;
        coverCanvas(imgWidth: number, imgHeight: number): [number, number, number, number];
        fitCanvas(): void;
        centre(options: Point & { lerp?: boolean; deltaTime?: number; speed?: number }): boolean;
        world2Screen(point: Point): Point;
        /** Returns a reusable scratch point; copy it before the next projection call if needed. */
        world2ScreenXY(x: number, y: number): Point;
        screen2World(point: Point): Point;
        screenshot(download?: boolean): HTMLImageElement;
        addDebugBox(box: ({ x: number; y: number; w: number; h: number } | Collider) & { color?: string }): void;
        debug(): void;
    }
    interface ColliderQuery { query(rect: Collider): Collider[]; }
    class SpatialGrid implements ColliderQuery {
        constructor(colliders?: Collider[], cellSize?: number);
        cellSize: number;
        rebuild(colliders: Collider[]): void;
        query(rect: Collider): Collider[];
    }
    class Pathfinder {
        constructor(options: { gridSize?: number; maxSearchDistance?: number });
        gridSize: number;
        maxSearchDistance: number;
        search: { complete: boolean; path: Point[] | null } | null;
        /** Returns null while searching or when no route exists. Continue calling to advance the search. */
        findPath(start: Point, end: Point, colliders: Collider[] | ColliderQuery, steps?: number): Point[] | null;
        invalidateSearch(): void;
        raycast(point: Point, vector: Point, colliders: Collider[]): Point;
        canFit(point: Point, colliders: Collider[], characterBox: { width: number; height: number }): boolean;
        reset(): void;
        static debugGrid(view: View, gridSize?: number, color?: string): void;
        debug(view: View, path: Point[] | null, color?: string): void;
    }
    class Portal implements Collider {
        constructor(options: Collider & { type?: string; map: string; spawn: string });
        type: string;
        map: string;
        spawn: string;
        left: number; top: number; right: number; bottom: number;
    }
    interface StairsOptions { type?: string; x1: number; y1: number; x2: number; y2: number; x3: number; y3: number; x4: number; y4: number; }
    class Stairs implements Collider, StairsOptions {
        constructor(options: StairsOptions);
        type: string;
        x1: number; y1: number; x2: number; y2: number; x3: number; y3: number; x4: number; y4: number;
        left: number; top: number; right: number; bottom: number;
        angle: number;
        precalc(): void;
        calculateTopEdgeAngle(): number;
    }
    class SpawnPoint implements Point {
        constructor(options: Point & { w?: number; h?: number });
        x: number; y: number; w: number; h: number;
    }
    interface RespawnOptions extends Omit<SpawnOptions, 'id' | 'point'> { range: [number, number]; delay: [number, number]; }
    class RespawnPoint extends SpawnPoint {
        constructor(options: RespawnOptions);
        type: string;
        layer: string;
        actor: SpawnOptions['actor'];
        range: [number, number];
        delay: [number, number];
        count: number;
        next: number;
        lastSpawn: number | null;
        respawnCheck(): SpawnOptions | null;
        spawnArgs(): SpawnOptions;
        decrease(): void;
    }
    class Mask implements Collider, Point {
        constructor(options: Collider & Point & { name: string; radius?: number });
        name: string;
        x: number; y: number;
        radius: number | undefined;
        left: number; top: number; right: number; bottom: number;
        getMask(extend?: number): Collider;
    }
    interface ShapeOptions extends Point { name: string; points: Point[]; properties?: Properties; }
    class Shape {
        constructor(options: ShapeOptions);
        name: string; x: number; y: number;
        points: Point[];
        properties: Properties;
    }
    interface GeometryOptions extends Point { type: string; name: string; w?: number | null; h?: number | null; properties?: Properties; }
    class Geometry {
        constructor(options: GeometryOptions);
        type: string; name: string; x: number; y: number; cx: number; cy: number;
        w: number | null; h: number | null;
        properties: Properties;
    }
    class Text {
        constructor(options: Point & { name: string; text: string; align: string });
        name: string; x: number; y: number; text: string; align: string;
    }
    interface LightOptions { color?: Color; }
    class Light {
        constructor(options?: LightOptions);
        color: Color;
    }
    class AmbientLight extends Light {
        constructor(options?: LightOptions & { baked?: boolean });
        baked: boolean;
    }
    interface PointLightOptions extends LightOptions { x?: number; y?: number; radius?: number; intensity?: number; dither?: { size: number; edge: number }; }
    class PointLight extends Light {
        constructor(options?: PointLightOptions);
        x: number; y: number; radius: number; intensity: number;
        dither: { size: number; edge: number };
    }
    class SpotLight extends PointLight {
        constructor(options?: PointLightOptions & { angle?: number; width?: number; cone?: number });
        angle: number; width: number; cone: number;
    }
    interface ZGateOptions extends Collider { name: string; layer: string; anchorY?: number; scope?: 'actor' | `mount:${string}`; include?: string[] | null; exclude?: string[] | null; }
    class ZGate implements Collider {
        constructor(options: ZGateOptions);
        name: string; layer: string; anchorY: number;
        scope: 'actor' | `mount:${string}`;
        include: string[] | null; exclude: string[] | null;
        left: number; top: number; right: number; bottom: number;
        active?: boolean;
    }
    class Lighting {
        constructor();
        disableSmoothing(): void;
        resize(view: View): void;
        begin(view: View): void;
        end(view: View, light: LevelLights): void;
        applyLighting(view: View, light: LevelLights): void;
        applyPointLight(view: View, data: Uint8ClampedArray, width: number, light: PointLight): void;
        applySpotLight(view: View, data: Uint8ClampedArray, width: number, light: SpotLight): void;
        ditherFalloff(falloff: number, x: number, y: number, cellSize: number, edge: number): number;
    }
    const EPSILON: number;
    const BAYER_4X4: number[];
    function randomRangeInt(min: number, max: number): number;
    function randomRangeFloat(min: number, max: number): number;
    function roundToNearestEven(value: number): number;
    function create2DArray<T>(values: T[], width: number): T[][];
    function resolvePath(basePath: string, relativePath: string): string;
    function point4Box(point: Point, rect: Collider): boolean;
    function anglePoints(a: Point, b: Point): number;
    function distancePoints(a: Point, b: Point): number;
    function box4Box(a: Collider, b: Collider): boolean;
    function parseProperties(node: Element | null): Properties;
    function parseIntRange(value: string): [number, number];
    function parseSlug(text: string): string;
}
