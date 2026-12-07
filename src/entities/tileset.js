/**
 * Tile set - multiple sprites
 */

class TileSet extends Sprite {

    /**
     * Create sprite
     * All Sprite params plus:
     * @param anim: Object - map of animations { frame: [[frame, ms], [frame, ms], ...], ... }
     */

    constructor(args) {
        super(args);

        // Animations { frame: {nr: current sequence, timer: current descending, seqence: [[frame, ms], [frame, ms], ...]}, }
        this.anim = {};

        // Map of tile IDs to arrays of unscaled collision rectangles.
        this.colliders = args.colliders || {};

        if ('anim' in args) Object.entries(args.anim).forEach(([frame, sequence]) => {
            this.anim[frame] = {nr: 0, timer: sequence[0][1], sequence};
        });
    }

    /**
     * Returns array of screen colliders
     * @param tiles: array [[nr, nr, ...], ...]
     * @param sx: Number - start x
     * @param sy: Number - start y
     * @param first: Number - numbering offset
     * @param margin: Number - optional margin to make collider bigger
     */

    getColliders(tiles, sx = 0, sy = 0, first = 0, margin = 0) {
        const colliders = [];
        const startX = -sx * this.tile.scaled.factor;
        let x = startX;
        let y = -sy * this.tile.scaled.factor;
        for (let row = 0; row < tiles.length; row++) {
            const line = tiles[row];
            for (let col = 0; col < line.length; col++) {
                // Tiled stores flip flags in the high four bits of the GID.
                const gid = line[col] & 0x0fffffff;
                const index = gid - first;
                if (gid > 0 && index > -1) {
                    const rectangles = this.colliders[index];
                    if (rectangles?.length) {
                        const factor = this.tile.scaled.factor;
                        for (const rectangle of rectangles) {
                            const localX = (line[col] & 0x80000000)
                                ? this.tile.width - rectangle.x - rectangle.width : rectangle.x;
                            const localY = (line[col] & 0x40000000)
                                ? this.tile.height - rectangle.y - rectangle.height : rectangle.y;
                            colliders.push({
                                left: x + localX * factor - margin,
                                top: y + localY * factor - margin,
                                right: x + (localX + rectangle.width) * factor + margin,
                                bottom: y + (localY + rectangle.height) * factor + margin
                            });
                        }
                    } else {
                        colliders.push({
                            left: x - margin,
                            top: y - margin,
                            right: x + this.tile.scaled.width + margin,
                            bottom: y + this.tile.scaled.height + margin
                        });
                    }
                }
                x += this.tile.scaled.width;
            }
            x = startX;
            y += this.tile.scaled.height;
        }
        return colliders;
    }

    /**
     * Get current frame for animation
     */

    frame(nr) {
        if (nr in this.anim) return this.anim[nr].sequence[this.anim[nr].nr][0];
        return nr;
    }

    /**
     * Update tiles animations
     */

    update(deltaTime) {

        Object.values(this.anim).forEach(anim => {
            if (anim.timer > 0) {
                anim.timer -= (deltaTime * 1000);
            }
            else {
                if (anim.nr < anim.sequence.length - 1) anim.nr ++;
                else anim.nr = 0;
                anim.timer = anim.sequence[anim.nr][1];
            }
        });

    }

    /**
     * Draw array of tiles
     * @param view: View context
     * @param tiles: array [[nr, nr, ...], ...]
     * @param sx: Number - start x
     * @param sy: Number - start y
     * @param first: Number - numbering offset
     */

    render(view, tiles, sx = 0, sy = 0, first = 0) {

        const startX = (-sx * this.tile.scaled.factor) + this.tile.scaled.halfWidth;
        let x = startX;
        let y = (-sy * this.tile.scaled.factor) + this.tile.scaled.halfHeight;
        for (let row = 0; row < tiles.length; row++) {
            const line = tiles[row];
            for (let col = 0; col < line.length; col++) {
                // Tiled stores flip flags in the high four bits of the GID.
                const gid = line[col] & 0x0fffffff;
                const index = gid - first;
                if (gid > 0 && index > -1 && index < this.atlas.cols * this.atlas.rows) {
                    this.position(x, y);
                    this.cell(this.frame(index));
                    const flipX = (line[col] & 0x80000000) !== 0;
                    const flipY = (line[col] & 0x40000000) !== 0;
                    if (flipX || flipY) {
                        // Mirror around the same rounded screen-space center used by Sprite.
                        const point = view.world2ScreenXY(x - this.origin.x, y - this.origin.y);
                        const centerX = Math.round(point.x) + this.tile.scaled.halfWidth;
                        const centerY = Math.round(point.y) + this.tile.scaled.halfHeight;
                        view.ctx.save();
                        view.ctx.translate(centerX, centerY);
                        view.ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
                        view.ctx.translate(-centerX, -centerY);
                        super.render(view);
                        view.ctx.restore();
                    } else {
                        super.render(view);
                    }
                }
                x += this.tile.scaled.width;
            }
            x = startX;
            y += this.tile.scaled.height;
        }

    }

    /**
     * Debug array of tiles
     * @param view: View context
     * @param tiles: array [[nr, nr, ...], ...]
     * @param sx: Number - start x
     * @param sy: Number - start y
     * @param first: Number - numbering offset
     */

    debug(view, tiles, sx = 0, sy = 0, first = 0) {

        view.ctx.fillStyle = 'rgba(225,0,0,0.5)';
        for (const collider of this.getColliders(tiles, sx, sy, first)) {
            view.ctx.fillRect(
                collider.left + view.center.x + view.offset.x,
                collider.top + view.center.y + view.offset.y,
                collider.right - collider.left,
                collider.bottom - collider.top
            );
        }

    }

}
