const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function node(attributes = {}, children = {}, lists = {}) {
    return {
        getAttribute: name => attributes[name] ?? null,
        querySelector: name => children[name] ?? null,
        querySelectorAll: name => lists[name] ?? []
    };
}

async function loadTileset(tiles, scale = 2) {
    const image = node({ source: 'atlas.png', width: '464', height: '48' });
    const root = node({ tilewidth: '16' }, { image }, { tile: tiles });
    const doc = { querySelector: name => name === 'tileset' ? root : null };
    class Sprite {
        constructor(args) {
            this.tile = { width: args.cell, height: args.cell, scaled: { factor: args.scale, width: args.cell * args.scale, height: args.cell * args.scale } };
        }
        async load() {}
    }
    const context = vm.createContext({ Sprite, DOMParser: class { parseFromString() { return doc; } } });
    for (const file of ['utils.js', 'entities/tileset.js', 'loaders/tsx.js']) {
        vm.runInContext(readFileSync(join(__dirname, '..', 'src', file), 'utf8'), context);
    }
    return vm.runInContext(`new LoaderTSX().parseTileSet({ xml: '', resource: {}, scale: ${scale} })`, context);
}

const plain = value => JSON.parse(JSON.stringify(value));

test('TSX rectangles replace full boxes, preserving scale, offsets, margin and firstgid', async () => {
    const rectangle = node({ x: '5', y: '0', width: '11', height: '16' });
    const tile = node({ id: '67' }, {}, { 'objectgroup > object': [rectangle] });
    const tileset = await loadTileset([tile]);
    assert.deepEqual(plain(tileset.getColliders([[0, 68, 1]], 3, 4, 1, 1)), [
        { left: 35, top: -9, right: 59, bottom: 25 },
        { left: 57, top: -9, right: 91, bottom: 25 }
    ]);
});

test('multiple rectangles retain fractional coordinates and unsupported shapes are ignored', async () => {
    const rectangles = [
        node({ x: '0.5', y: '2', width: '3', height: '4' }),
        node({ x: '8', y: '10', width: '2', height: '3' }),
        node({ width: '16', height: '16' }, { 'ellipse, polygon, polyline, point, text': {} }),
        node({ width: '16', height: '16', rotation: '45' }),
        node({ width: '0', height: '16' })
    ];
    const tileset = await loadTileset([node({ id: '0' }, {}, { 'objectgroup > object': rectangles })], 1);
    assert.deepEqual(plain(tileset.getColliders([[1]], 0, 0, 1)), [
        { left: 0.5, top: 2, right: 3.5, bottom: 6 },
        { left: 8, top: 10, right: 10, bottom: 13 }
    ]);
});

test('tiles without supported rectangles keep the full tile collider', async () => {
    const tileset = await loadTileset([node({ id: '0' }, {}, {
        'objectgroup > object': [node({ width: '16', height: '16', rotation: '90' })]
    })], 1);
    assert.deepEqual(plain(tileset.getColliders([[1, 0]], 0, 0, 1)), [
        { left: 0, top: 0, right: 16, bottom: 16 }
    ]);
});

test('tileset debug draws custom rectangles rather than full sprite bounds', async () => {
    const tileset = await loadTileset([node({ id: '67' }, {}, {
        'objectgroup > object': [node({ x: '5', y: '0', width: '11', height: '16' })]
    })], 3);
    const calls = [];
    tileset.debug({
        center: { x: 100, y: 200 }, offset: { x: -10, y: -20 },
        ctx: { fillRect: (...args) => calls.push(args) }
    }, [[68]], 0, 0, 1);
    assert.deepEqual(calls, [[105, 180, 33, 48]]);
});
