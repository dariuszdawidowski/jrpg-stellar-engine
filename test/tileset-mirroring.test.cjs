const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createTileset(args = {}) {
    const context = vm.createContext({});
    for (const file of ['primitives/transform.js', 'entities/sprite.js', 'entities/tileset.js']) {
        vm.runInContext(readFileSync(join(__dirname, '..', 'src', file), 'utf8'), context);
    }
    context.args = { width: 32, height: 16, cell: 16, scale: 2, resource: {}, ...args };
    return vm.runInContext('new TileSet(args)', context);
}

const plain = value => JSON.parse(JSON.stringify(value));
const flags = [0, 0x80000000, 0x40000000, 0xc0000000];

for (const flag of flags) {
    test(`custom collider mirrors with Tiled flags 0x${flag.toString(16)}`, () => {
        const tileset = createTileset({ colliders: { 0: [{ x: 2, y: 3, width: 5, height: 7 }] } });
        const x = flag & 0x80000000 ? 9 : 2;
        const y = flag & 0x40000000 ? 6 : 3;
        assert.deepEqual(plain(tileset.getColliders([[flag + 17]], 4, 5, 17, 1)), [{
            left: x * 2 - 9, top: y * 2 - 11,
            right: (x + 5) * 2 - 7, bottom: (y + 7) * 2 - 9
        }]);
    });

    test(`render resolves the atlas frame and mirrors around tile center for flags 0x${flag.toString(16)}`, () => {
        const tileset = createTileset();
        const calls = [];
        const ctx = Object.fromEntries(['save', 'restore', 'translate', 'scale', 'drawImage'].map(name => [name, (...args) => calls.push([name, ...args])]));
        const view = { ctx, canvas: { width: 500, height: 500 }, world2ScreenXY: (x, y) => ({ x: x + 20, y: y + 30 }) };
        tileset.render(view, [[flag + 18, 19, 0]], 0, 0, 17);
        const draws = calls.filter(call => call[0] === 'drawImage');
        assert.equal(draws.length, 1, 'tiles outside this tileset and empty cells must not render');
        assert.deepEqual(draws[0].slice(2), [16, 0, 16, 16, 20, 30, 32, 32]);
        if (flag) {
            assert.deepEqual(calls.slice(0, 4), [
                ['save'], ['translate', 36, 46],
                ['scale', flag & 0x80000000 ? -1 : 1, flag & 0x40000000 ? -1 : 1],
                ['translate', -36, -46]
            ]);
            assert.deepEqual(calls.at(-1), ['restore']);
        } else {
            assert.equal(calls.length, 1);
        }
    });
}

test('flipped animations use the decoded tile ID and keep their mirror flags', () => {
    const tileset = createTileset({ anim: { 0: [[1, 100]] } });
    const draws = [];
    const ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => draws.push(args) };
    tileset.render({ ctx, canvas: { width: 100, height: 100 }, world2ScreenXY: (x, y) => ({ x, y }) }, [[0x80000001]], 0, 0, 1);
    assert.equal(draws.length, 1);
    assert.equal(draws[0][1], 16);
});

test('flagged empty GIDs create no colliders and bit 29 is stripped from tile IDs', () => {
    const tileset = createTileset();
    assert.deepEqual(plain(tileset.getColliders([[0x80000000]], 0, 0, 1)), []);
    assert.deepEqual(plain(tileset.getColliders([[0x10000001]], 0, 0, 1)), [
        { left: 0, top: 0, right: 32, bottom: 32 }
    ]);
});
