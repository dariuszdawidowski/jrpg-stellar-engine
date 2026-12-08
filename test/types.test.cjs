const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { readFileSync, mkdtempSync, mkdirSync, symlinkSync, copyFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const ts = require('typescript');
const root = join(__dirname, '..');

test('package declarations support CommonJS, ESM and bundler imports in strict mode', () => {
    const consumer = mkdtempSync(join(tmpdir(), 'stellar-types-'));
    try {
        mkdirSync(join(consumer, 'node_modules'));
        symlinkSync(root, join(consumer, 'node_modules/jrpg-stellar-engine'), 'dir');
        for (const file of ['commonjs.cts', 'esm.mts']) {
            copyFileSync(join(__dirname, 'types', file + '.txt'), join(consumer, file));
        }
        for (const [module, resolution] of [['NodeNext', 'NodeNext'], ['ESNext', 'Bundler']]) {
            const result = spawnSync(process.execPath, [require.resolve('typescript/bin/tsc'),
                '--noEmit', '--strict', '--esModuleInterop', '--target', 'ES2020',
                '--module', module, '--moduleResolution', resolution,
                ...(resolution === 'NodeNext' ? ['commonjs.cts', 'esm.mts'] : ['esm.mts'])], { cwd: consumer, encoding: 'utf8' });
            assert.equal(result.status, 0, result.stdout + result.stderr);
        }
    } finally {
        rmSync(consumer, { recursive: true, force: true });
    }
});

test('declarations expose every runtime export from the bundle manifest', () => {
    const manifest = readFileSync(join(root, 'jrpg-stellar-engine.js.ejs'), 'utf8');
    const exports = manifest.match(/return \{ ([^}]+) \};/)[1].split(',').map(name => name.trim());
    const source = ts.createSourceFile('index.d.ts', readFileSync(join(root, 'index.d.ts'), 'utf8'), ts.ScriptTarget.Latest);
    const namespace = source.statements.find(ts.isModuleDeclaration);
    const names = new Set(namespace.body.statements.flatMap(statement => {
        if (ts.isVariableStatement(statement)) return statement.declarationList.declarations.map(d => d.name.text);
        return statement.name ? [statement.name.text] : [];
    }));
    for (const name of exports) assert.ok(names.has(name), `Missing declaration: ${name}`);
});
