const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const levelSource = readFileSync(join(__dirname, '..', 'src', 'level.js'), 'utf8');

function createLevel() {
    const context = vm.createContext({
        Lighting: class {},
        LoaderACX: class {}
    });
    vm.runInContext(levelSource, context);
    return vm.runInContext('new Level({})', context);
}

function createTileset(name, calls) {
    return {
        getColliders(map, offsetX, offsetY, first, margin) {
            calls.push({ name, map, offsetX, offsetY, first, margin });
            const colliders = [];
            map.forEach((row, y) => row.forEach((gid, x) => {
                if (gid >= first) colliders.push({ name, gid, x, y });
            }));
            return colliders;
        }
    };
}

test('getColliders assigns each GID to the correct tileset range', () => {
    const level = createLevel();
    const calls = [];
    level.tilesets.set('later', { ref: createTileset('later', calls), first: 100 });
    level.tilesets.set('earlier', { ref: createTileset('earlier', calls), first: 1 });
    level.layers.push({ class: 'colliders', map: [[1, 100, 2, 101, 0]] });

    const colliders = level.getColliders();

    assert.equal(calls.length, 2);
    assert.equal(calls[0].name, 'earlier');
    assert.deepEqual(Array.from(calls[0].map[0]), [1, 0, 2, 0, 0]);
    assert.equal(calls[1].name, 'later');
    assert.deepEqual(Array.from(calls[1].map[0]), [0, 100, 0, 101, 0]);
    assert.deepEqual(
        Array.from(colliders, collider => [collider.name, collider.gid, collider.x]),
        [['earlier', 1, 0], ['earlier', 2, 2], ['later', 100, 1], ['later', 101, 3]]
    );
});

test('getColliders preserves single-tileset behavior and ignores empty GIDs', () => {
    const level = createLevel();
    const calls = [];
    level.tilesets.set('only', { ref: createTileset('only', calls), first: 1 });
    level.layers.push({ class: 'colliders', map: [[0, 1, 2]] });

    const colliders = level.getColliders();

    assert.equal(calls.length, 1);
    assert.deepEqual(Array.from(calls[0].map[0]), [0, 1, 2]);
    assert.deepEqual(Array.from(colliders, collider => collider.gid), [1, 2]);
});
test('debug draws cached collision rectangles once, without full-tile overlays from other tilesets', () => {
    const level = createLevel();
    const calls = [];
    level.colliders = [
        { left: 15, top: 0, right: 48, bottom: 48 },
        { left: 48, top: 0, right: 78, bottom: 48 }
    ];
    const unexpectedDebug = () => assert.fail('debug must use actual level colliders');
    level.tilesets.set('test', { first: 1, ref: { debug: unexpectedDebug } });
    level.tilesets.set('water', { first: 88, ref: { debug: unexpectedDebug } });
    level.layers.push({ class: 'colliders', map: [[68, 70]] });
    level.debug({
        center: { x: 100, y: 200 },
        offset: { x: -10, y: -20 },
        ctx: { fillRect: (...args) => calls.push(args) }
    });
    assert.deepEqual(calls, [[105, 180, 33, 48], [138, 180, 30, 48]]);
});

test('mirrored GIDs select the original tileset while retaining flags for collider transforms', () => {
    const level = createLevel();
    const calls = [];
    level.tilesets.set('later', { ref: createTileset('later', calls), first: 100 });
    level.tilesets.set('earlier', { ref: createTileset('earlier', calls), first: 1 });
    level.layers.push({ class: 'colliders', map: [[0x80000001, 0x40000064, 0xc0000002, 0x80000000]] });
    level.getColliders();
    assert.deepEqual(Array.from(calls[0].map[0]), [0x80000001, 0, 0xc0000002, 0]);
    assert.deepEqual(Array.from(calls[1].map[0]), [0, 0x40000064, 0, 0]);
});
