# Credits & Third-Party Attribution

The interactive 3D studio in Section 2 (`src/components/world/`) is inspired by and structurally adapted from Bruno Simon's open-source [`folio-2025`](https://github.com/brunosimon/folio-2025) project. All geometry, materials, shaders/lighting setups, UI overlays, physics tuning, and audio synthesis in this repository were written from scratch in React Three Fiber, `@react-three/rapier`, and the Web Audio API, and heavily restyled into the obsidian/crimson/`#00DD72` identity of `pavan-sankiliraj.cv`.

No binary assets, 3D models, textures, fonts, or audio files were copied from `folio-2025/static/`.

## What Was Adapted & Transformed

- **Twilight diorama framing & entry flow:** Adapted the close landing-pad camera framing, coordinate floor grid, prop clusters (bench, lampposts, stylized low-poly trees, grass tufts), and `"CLICK TO START"` camera pull-out into driving. Restyled with an obsidian/charcoal studio palette (`#11131A` / `#141720`), warm amber lanterns (`#FFB347`), giant `"PAVAN SANKILIRAJ"` block lettering, and matte black / crimson (`#DC2626`) / `#00DD72` hardware accents.
- **Stylized off-road vehicle feel:** Adapted the chunky arcade off-road stance, front-wheel steering visual response, body pitch/roll suspension feedback, and rear dust/skid particle cue using procedural R3F meshes and Rapier impulse physics.
- **HUD affordance:** Adapted the compact top-right square control buttons into a collapsible side-docked drawer combining `Back to Editorial CV`, quick-jump waypoints, `About & Stack` (pulled from `src/data/portfolio.ts`), controls, and this attribution link.
- **Removed features:** Removed the leaderboard, multiplayer chat/speech bubbles, and unrelated mini-games. Replaced all world content with zones generated directly from `src/data/portfolio.ts`.

## Upstream License (`brunosimon/folio-2025`)

```text
MIT License

Copyright (c) 2025 Bruno Simon

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
