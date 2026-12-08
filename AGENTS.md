# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project

JRPG Stellar Engine is a dependency-free, browser-first 2D JRPG engine written in plain JavaScript. It renders canvas-based, top-down levels authored in Tiled (TMX/TSX), with actors, collision detection, spatial indexing, dynamic lighting, render passes, Z-gates, portals, stairs and A* pathfinding.

The engine is distributed as one UMD bundle that works both as a browser `<script>` (globals) and as a CommonJS package (`require('jrpg-stellar-engine')`).

## Requirements

- Node.js 24+ (matches CI) and npm.
- No global tooling is required. All scripts use local dependencies.

## Commands

```bash
npm ci                  # install exactly what package-lock specifies
npm run build           # minify sources and write dist/jrpg-stellar-engine.js
npm test                # run the node:test suite (test/*.test.cjs)
node --test test/foo.test.cjs   # run a single test file
```

There is no lint or formatter script; match the surrounding code style.

To try the demo, serve the repository root with any static server and open `/example/index.html` (the demo fetches tileset files from `level/`). Opening it via `file://` may be blocked by browser security rules.

## Codebase Navigation (Graphify)

This repository has a pre-built structural knowledge graph in `graphify-out/`.

1. **Start with the graph report:** Before running broad file searches (`grep`, `find`, or reading multiple files) to understand architecture, module boundaries, or dependencies, read `graphify-out/GRAPH_REPORT.md`.
2. **Trace exact dependencies:** When you need specific callers, callees, symbol definitions, or cross-file relationships, inspect `graphify-out/graph.json` (or query it via `graphify query` / `graphify explain` if shell execution is available) before scanning source files.
3. **Read only targeted files:** Use the file paths identified in `GRAPH_REPORT.md` or `graph.json` to open only the specific Swift/source files relevant to the task.
4. **Fallback if missing or stale:** If `graphify-out/GRAPH_REPORT.md` does not exist or clearly omits newly created files, fall back to standard code search.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/` | Engine source. Plain browser scripts, no modules. |
| `src/primitives/` | Math/color primitives (`Transform`, `Color`). |
| `src/entities/` | Renderable and map entities: `Sprite`, `Actor`, `TileSet`, lights, masks, `ZGate`, portals, etc. |
| `src/loaders/` | `LoaderTMX`, `LoaderTSX`, `LoaderACX` for Tiled maps and actor XML. |
| `src/level.js` | Level orchestration: layers, actors, colliders, render passes, chunks, spawns. |
| `src/view.js`, `src/lighting.js`, `src/pathfinder.js`, `src/spatial-grid.js`, `src/cache.js`, `src/utils.js` | Core engine systems. |
| `jrpg-stellar-engine.js.ejs` | Bundle manifest: source include order, version header and public exports. |
| `build.js` | Build pipeline (EJS + Terser + atomic write). |
| `example/index.html` | Monolithic engine demo and API playground. |
| `level/` | Demo Tiled maps and tilesets. |
| `public/sprites/` | Demo graphics. |
| `test/` | `node:test` suites (`*.test.cjs`). |
| `dist/` | Generated bundle. Gitignored; never edit by hand. |
| `.agents/skills/` | Bundled game-development skill and reference notes. |

## Module and build architecture (critical)

- Source files are plain browser scripts. There are **no** `import`/`export` statements, no bundler resolution and no `package.json` `type` field. Classes and functions are declared at top level and become globals when loaded by a `<script>` tag.
- `build.js` minifies each file listed in `jrpg-stellar-engine.js.ejs` separately, then concatenates the results inside a single UMD factory.
- The order of `<%- await minjs('...') %>` lines in `jrpg-stellar-engine.js.ejs` **is the dependency order**. A class must be included after every symbol it references at definition time and before every file that uses it.
- The object returned at the bottom of the EJS factory is the complete public API. When adding a public class or function, add it there, otherwise it will not exist in the npm/CommonJS build.
- In the browser the UMD wrapper merges exports into the global object; in Node it returns the same object via `module.exports`. Do not rely on file-level side effects that only work in one environment.
- `dist/` is generated and gitignored. The build writes to a temp file and renames it, so a failed build preserves the previous bundle.
- `example/index.html` loads individual `src/` files with ordered `<script>` tags. Keep that order in sync when adding or moving files, or the demo breaks even if the bundle builds.

## Core subsystem map

| Area | Key files | Notes |
| --- | --- | --- |
| Level | `src/level.js` | Owns layers, actor collections, colliders, render passes, `zband` ordering, chunks, spawns, portals, stairs, masks, Z-gates. |
| Actor | `src/entities/actor.js` | Movement, collision, animation, mounts, grid-based collision. |
| Tiled loading | `src/loaders/tmx.js`, `tsx.js`, `acx.js` | Parse XML, tilesets, animated tiles, image layers, actor properties. |
| Rendering | `src/view.js`, `src/entities/*.js` | Viewport/camera and entity draw methods. Respect canvas coordinate conversion helpers. |
| Lighting | `src/lighting.js`, `src/entities/light.js` | Batched lighting passes; custom render callbacks can opt into `lit: true`. |
| Broad phase | `src/spatial-grid.js` | Spatial hash used by collider and actor queries. Call `level.invalidateColliderGrid()` after mutating colliders in place. |
| Pathfinding | `src/pathfinder.js` | Incremental A*. May return `null` while a search is incomplete; call again to continue. |
| Assets | `src/cache.js` | Image loading/caching shared by sprites and loaders. |
| Utilities | `src/utils.js` | Math helpers, rect tests, property/range parsing. |

## Coding conventions

- Indentation is 4 spaces in most files (`src/utils.js` is a legacy 2-space exception). Follow the file you are editing.
- Use semicolons and single quotes. Keep one primary class per file, named exactly like the file where practical.
- Preserve the existing JSDoc-style block comments above classes and constructors. Document non-obvious math and Tiled-specific behavior inline.
- Do not add runtime dependencies. `ejs` and `terser` are build-time dev dependencies only.
- Keep the public API backward compatible. User-visible behavior changes belong in `README.md`.
- Colliders are screen-space rectangles with `left`, `top`, `right`, `bottom`. Be consistent with existing coordinate and scaling conventions.
- Avoid allocations in per-frame render, collision and pathfinding loops when a reusable object or typed structure is available.
- Match existing naming: `LoaderTMX`, `SpatialGrid`, `Pathfinder`, `ZGate`, `AnimSprite`, and so on.

## Testing

- Tests use Node's built-in runner (`node --test`) with `node:assert/strict` and `.cjs` files.
- Most tests load individual source files into a `vm.createContext` and stub browser APIs (`document`, `Image`, `fetch`, canvas contexts). Source files must therefore remain runnable as plain scripts without ESM or Node-only top-level APIs.
- Add a focused `test/<feature>.test.cjs` for new behavior. Use temp directories for build tests, as `test/build.test.cjs` does.
- Known baseline: the suite is currently red because several tests still read pre-refactor flat paths such as `src/loader-tsx.js` and `src/sprite.js` instead of `src/loaders/...` and `src/entities/...`. These failures are not regressions from your change. Update the path when you touch such a test.
- `npm run build` must also pass; `test/build.test.cjs` covers the template/minification pipeline.

## Adding or changing a source module

1. Create or edit the file under the correct `src/` subdirectory using plain top-level declarations.
2. Add its `minjs(...)` line to `jrpg-stellar-engine.js.ejs` in dependency order.
3. Export any new public symbol in the factory's return object.
4. Add the file to `example/index.html` in the same relative order if the demo should use it.
5. Add or update tests.
6. Run `npm run build` and the narrowest relevant test file, then `npm test`.

## Build and release

- CI (`.github/workflows/build.yml`) runs `npm ci` and `npm run build` on Node 24 for pushes and pull requests to `main`.
- Publishing (`.github/workflows/deploy.yml`) runs on a published GitHub release: it builds and runs `npm publish`.
- Release checklist (also in `README.md`):
  - Bump `version` in `package.json`, then run `npm install` so `package-lock.json` follows.
  - Bump the version shown in `README.md`.
  - Update the version and `build.<number>` header in `jrpg-stellar-engine.js.ejs`; the build number comes from `git rev-list --count HEAD`.
- Do not commit `dist/`, generated bundles, `node_modules/`, or local staging output.

## Gotchas

- `example/index.html` is intentionally a single-file demo, not a template for application architecture. Use it to verify API behavior, not as a production pattern.
- `graphify-out/` contains generated knowledge-graph artifacts. Do not hand-edit them; most cache files are gitignored.
- If the public API changes, keep `.agents/skills/jrpg-stellar-engine-game-development/references/` consistent with the source and README.
- The engine supports both browser globals and CommonJS; verify changes work in the built bundle, not only when individual files are loaded.
- Tiled mirroring, custom box colliders, `zband`, Z-gates, chunked layers and render passes are all covered by tests with specific semantics. Read the relevant test before changing render or collider ordering.
