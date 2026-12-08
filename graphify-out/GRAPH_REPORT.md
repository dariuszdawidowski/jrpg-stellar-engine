# Graph Report - jrpg-stellar-engine  (2026-12-08)

## Corpus Check
- Corpus is ~39,417 words - fits in a single context window. You may not need a graph.

## Summary
- 623 nodes · 801 edges · 63 communities (34 shown, 29 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.79)
- Token cost: 1,500 input · 1,100 output

## Community Hubs (Navigation)
- Level Rendering & Baking
- Build & Release Scripts
- Actor Physics & Collision
- TMX Level Loader
- Package Manifest & Dependencies
- Viewport & Camera
- Deploy Workflow
- A* Pathfinding
- Build CI Workflow
- Sprite Rendering & Glow
- Performance Benchmark Tests
- Tileset Mirroring Tests
- Lighting System
- Asset Loading & Startup
- Render Pass Architecture
- Level Render Tests
- Image Layer Loader Tests
- XML Loader Tests
- Pathfinder Tests
- Player & Gameplay Design
- Environment Tile Sprites
- Tileset Collider Tests
- ZGate Tests
- Spawn Map Loader Tests
- HTTP Loader Tests
- Chest Item Sprite
- Cache Tests
- ACX Loader Tests
- Spatial Grid Tests
- Light Types
- Actor Spatial Grid Tests
- AnimSprite Actor Tests
- Level Chunk Tests
- Level Collider Tests
- Level Spatial Grid Tests
- TSX Image Loader Tests
- Build Targets & Packaging
- Utils Tests
- Tileset Rendering
- Example & Demo Architecture
- Spatial Index & Tiled Conventions
- Character Sprites
- Respawn Point
- Animated Sprite
- Stairs Geometry
- ACX Actor Loader
- TSX Tileset Loader
- Spatial Grid Index
- Mask
- Transform
- Geometry
- Portal
- Shape
- Spawn Point
- Text
- ZGate
- Color
- Cache Module

## God Nodes (most connected - your core abstractions)
1. `Level` - 38 edges
2. `Actor` - 25 edges
3. `LoaderTMX` - 23 edges
4. `Pathfinder` - 17 edges
5. `Sprite` - 15 edges
6. `Lighting` - 10 edges
7. `TileSet` - 7 edges
8. `Readiness Caveats in the Current Source` - 6 edges
9. `Chest Item Sprite Sheet (32x16, 2 frames)` - 6 edges
10. `steps` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Readiness Caveats in the Current Source` --conceptually_related_to--> `Global Build and CommonJS Entry`  [INFERRED]
  .agents/skills/jrpg-stellar-engine-game-development/references/engine-api.md → README.md
- `Avoid Global Singleton` --references--> `Player`  [INFERRED]
  .agents/skills/jrpg-stellar-engine-game-development/references/gameplay-patterns.md → example/index.html
- `Player` --references--> `Collider Grid Spatial Index`  [INFERRED]
  example/index.html → README.md
- `View Initialization` --references--> `View`  [EXTRACTED]
  example/index.html → .agents/skills/jrpg-stellar-engine-game-development/references/engine-api.md
- `loadLevel` --references--> `level.bakeChunks()`  [EXTRACTED]
  example/index.html → .agents/skills/jrpg-stellar-engine-game-development/references/engine-api.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Asset Loading and Readiness Pipeline** — _agents_skills_jrpg_stellar_engine_game_development_references_assets_and_tiled_asset_layout, _agents_skills_jrpg_stellar_engine_game_development_references_assets_and_tiled_prefetch, _agents_skills_jrpg_stellar_engine_game_development_references_engine_api_loadertmx_loadlevel, _agents_skills_jrpg_stellar_engine_game_development_references_engine_api_readiness_caveats, example_index_loadlevel [EXTRACTED 1.00]
- **Multi-Target Build and Release Pipeline** — _agents_skills_jrpg_stellar_engine_game_development_references_build_targets_web_build, _agents_skills_jrpg_stellar_engine_game_development_references_build_targets_electron_forge, _agents_skills_jrpg_stellar_engine_game_development_references_build_targets_steampipe, _agents_skills_jrpg_stellar_engine_game_development_references_build_targets_capacitor, _agents_skills_jrpg_stellar_engine_game_development_references_build_targets_release_safety [EXTRACTED 1.00]
- **Layer Ordering and Rendering Model** — readme_zband, readme_zgate, readme_render_passes, _agents_skills_jrpg_stellar_engine_game_development_references_engine_api_render_passes, _agents_skills_jrpg_stellar_engine_game_development_references_engine_api_frame_loop [EXTRACTED 1.00]
- **Characters Directory Sprite Sheet Collection** — public_sprites_characters_blob_green, public_sprites_characters_chara_0, public_sprites_characters_jinn, public_sprites_characters_pinguin_22x22 [EXTRACTED 1.00]
- **Multi-Frame Directional Animation Sprite Sheets** — public_sprites_characters_chara_0, public_sprites_characters_pinguin_22x22, public_sprites_characters_blob_green [INFERRED 0.85]
- **Enemy Creature Sprite Family** — public_sprites_characters_blob_green, public_sprites_characters_jinn, public_sprites_characters_blob_green_enemy_creature_concept [INFERRED 0.75]
- **Environment Sprite Asset Set (chunk 3)** — public_sprites_environment_clouds_cloud_parallax_sheet, public_sprites_environment_ground_environment_tileset, public_sprites_environment_props_campfire_animation, public_sprites_environment_sky_sky_fill_layer, public_sprites_environment_soil_soil_tile, public_sprites_environment_sun_sun_sprite, public_sprites_environment_water_water_tile [INFERRED 0.85]
- **Background Parallax Layer Stack** — public_sprites_environment_sky_sky_fill_layer, public_sprites_environment_clouds_cloud_parallax_sheet, public_sprites_environment_sun_sun_sprite [INFERRED 0.75]
- **Walkable Terrain Tiles** — public_sprites_environment_ground_grass_tile, public_sprites_environment_soil_soil_tile, public_sprites_environment_water_water_tile, public_sprites_environment_ground_stone_tile [INFERRED 0.75]

## Communities (63 total, 29 thin omitted)

### Community 1 - "Build & Release Scripts"
Cohesion: 0.08
Nodes (23): isWithin(), lstatOrNull(), main(), parseArgs(), build(), { dirname, resolve }, ejs, files (+15 more)

### Community 4 - "Package Manifest & Dependencies"
Cohesion: 0.10
Nodes (21): author, bugs, url, description, devDependencies, ejs@^6.0.1, terser@^5.49.0, homepage (+13 more)

### Community 6 - "Deploy Workflow"
Cohesion: 0.11
Nodes (18): permissions, runs-on, steps, jobs, deploy, name, on, release (+10 more)

### Community 9 - "Build CI Workflow"
Cohesion: 0.12
Nodes (15): runs-on, steps, jobs, build, name, on, pull_request, push (+7 more)

### Community 11 - "Performance Benchmark Tests"
Cohesion: 0.12
Nodes (11): actorSource, animspriteSource, assert, { join }, pathfinderSource, { readFileSync }, spatialGridSource, spriteSource (+3 more)

### Community 12 - "Tileset Mirroring Tests"
Cohesion: 0.15
Nodes (6): assert, flags, { join }, { readFileSync }, test, vm

### Community 14 - "Asset Loading & Startup"
Cohesion: 0.22
Nodes (5): Asset Layout and BASE_URL Resolution, Loader Prefetch Semantics, LoaderTMX.loadLevel(), Default Directory Layout, Explicit Async Startup Lifecycle

### Community 15 - "Render Pass Architecture"
Cohesion: 0.18
Nodes (8): level.bakeChunks(), Render Pass Pipeline, View, Global Build and CommonJS Entry, Engine Release Process, Render Passes, zband Layer Ordering, ZGate

### Community 16 - "Level Render Tests"
Cohesion: 0.18
Nodes (6): assert, { join }, levelSource, { readFileSync }, test, vm

### Community 17 - "Image Layer Loader Tests"
Cohesion: 0.18
Nodes (7): assert, { join }, { readFileSync }, sourceFiles, sourceRoot, test, vm

### Community 18 - "XML Loader Tests"
Cohesion: 0.18
Nodes (7): assert, { join }, { readFileSync }, sourceFiles, sourceRoot, test, vm

### Community 19 - "Pathfinder Tests"
Cohesion: 0.18
Nodes (7): assert, { join }, pathfinderSource, { readFileSync }, spatialGridSource, test, vm

### Community 20 - "Player & Gameplay Design"
Cohesion: 0.20
Nodes (8): Actor Subclassing, LoaderACX.parseActor(), Interaction Workflow, Single Owner for Mutable Collections, Focused Module Responsibilities, keyUpHandler, MOB, Player

### Community 21 - "Environment Tile Sprites"
Cohesion: 0.22
Nodes (10): Cloud Parallax Sprite Sheet (256x256, 3 white puffy clouds), Environment Tileset Sheet (464x48: sand/grass tiles, pine tree, magenta tree, topiary, wooden fence, stone masonry), Grass Terrain Tile (green, orange-bordered variants), Pixel-Art Pine/Conifer Tree Sprite, Stone Masonry / Brick Path Tile, Campfire Animated Prop (64x16, 4 fire frames over logs), Sky Fill Layer (solid light-blue 256x256 background), Soil / Dirt Tile (solid brown 16x16) (+2 more)

### Community 22 - "Tileset Collider Tests"
Cohesion: 0.22
Nodes (7): assert, { join }, loadTileset(), node(), { readFileSync }, test, vm

### Community 23 - "ZGate Tests"
Cohesion: 0.22
Nodes (8): assert, box4Box(), createLevel(), { join }, levelSource, { readFileSync }, test, vm

### Community 24 - "Spawn Map Loader Tests"
Cohesion: 0.20
Nodes (7): assert, { join }, { readFileSync }, sourceFiles, sourceRoot, test, vm

### Community 25 - "HTTP Loader Tests"
Cohesion: 0.20
Nodes (7): assert, { join }, { readFileSync }, sourceFiles, sourceRoot, test, vm

### Community 26 - "Chest Item Sprite"
Cohesion: 0.42
Nodes (9): Amber/Gold Horizontal Iron Band Highlight, Chest Item Sprite Sheet (32x16, 2 frames), Chest Lock Plate with Keyhole, In-Game Loot / Interactable Item Role, Chest Frame B - Solid Panel Lid with Top Latch, Low-Resolution 16x16 Top-Down Pixel-Art Sprite Style, Chest Frame A - Plank/Gap Lid Variant, Treasure Chest Loot Container (+1 more)

### Community 27 - "Cache Tests"
Cohesion: 0.22
Nodes (6): assert, cacheSource, { join }, { readFileSync }, test, vm

### Community 28 - "ACX Loader Tests"
Cohesion: 0.22
Nodes (5): assert, { join }, { readFileSync }, test, vm

### Community 29 - "Spatial Grid Tests"
Cohesion: 0.22
Nodes (6): assert, { join }, { readFileSync }, spatialGridSource, test, vm

### Community 30 - "Light Types"
Cohesion: 0.31
Nodes (4): AmbientLight, Light, PointLight, SpotLight

### Community 31 - "Actor Spatial Grid Tests"
Cohesion: 0.22
Nodes (6): assert, { join }, { readFileSync }, sourceFiles, test, vm

### Community 32 - "AnimSprite Actor Tests"
Cohesion: 0.22
Nodes (6): assert, { join }, { readFileSync }, sourceRoot, test, vm

### Community 33 - "Level Chunk Tests"
Cohesion: 0.22
Nodes (6): assert, { join }, levelSource, { readFileSync }, test, vm

### Community 34 - "Level Collider Tests"
Cohesion: 0.22
Nodes (6): assert, { join }, levelSource, { readFileSync }, test, vm

### Community 35 - "Level Spatial Grid Tests"
Cohesion: 0.22
Nodes (7): assert, { join }, levelSource, { readFileSync }, spatialGridSource, test, vm

### Community 36 - "TSX Image Loader Tests"
Cohesion: 0.22
Nodes (7): assert, { join }, { readFileSync }, sourceFiles, sourceRoot, test, vm

### Community 37 - "Build Targets & Packaging"
Cohesion: 0.36
Nodes (7): Capacitor iOS/Android Workflow, Electron Forge Packaging, stage-steam.mjs Helper, SteamPipe Staging and Upload, Build Target Matrix, Web Build (dist/web), Build and Release Boundaries

### Community 38 - "Utils Tests"
Cohesion: 0.25
Nodes (5): assert, { join }, { readFileSync }, test, vm

### Community 40 - "Example & Demo Architecture"
Cohesion: 0.33
Nodes (5): Inline TMX/TSX/ACX Content, Nested TSX/ACX Loader Sequence, loadLevel, mainLoop, View Initialization

### Community 41 - "Spatial Index & Tiled Conventions"
Cohesion: 0.33
Nodes (6): Tiled Authoring Conventions, Secure Custom Protocol for Fetch, Collider Grid Spatial Index, cullingMargin Parameter, Pathfinder, Tiled Mirror Flags and Collider Mirroring

### Community 42 - "Character Sprites"
Cohesion: 0.53
Nodes (6): Green Slime Blob Sprite Sheet, Hostile Enemy Creature, Orange-Haired Hero Character Sprite Sheet, Playable Protagonist Character, Jinn Genie Enemy Sprite Sheet, Penguin 22x22 Walking Character Sprite Sheet

## Ambiguous Edges - Review These
- `Penguin 22x22 Walking Character Sprite Sheet` → `Hostile Enemy Creature`  [AMBIGUOUS]
  public/sprites/characters/pinguin_22x22.png · relation: conceptually_related_to

## Knowledge Gaps
- **14 isolated node(s):** `Focused Module Responsibilities`, `Tiled Authoring Conventions`, `Pathfinder`, `ZGate`, `Engine Release Process` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 359 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ejs` connect `Package Manifest & Dependencies` to `Build & Release Scripts`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `Focused Module Responsibilities`, `Tiled Authoring Conventions`, `Pathfinder` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Level Rendering & Baking` be split into smaller, more focused modules?**
  _Cohesion score 0.0796221322537112 - nodes in this community are weakly interconnected._
- **Why does `terser` connect `Package Manifest & Dependencies` to `Build & Release Scripts`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Should `Build & Release Scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.07741935483870968 - nodes in this community are weakly interconnected._
- **Should `Actor Physics & Collision` be split into smaller, more focused modules?**
  _Cohesion score 0.12307692307692308 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Penguin 22x22 Walking Character Sprite Sheet` and `Hostile Enemy Creature`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._