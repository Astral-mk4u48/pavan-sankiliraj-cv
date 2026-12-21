# Credits & Third-Party Attribution

## 3D World Engine & Base Assets (`world-engine/`)

The interactive 3D studio embedded in Section 2 (`world-engine/`, compiled to `public/world/`) is built from Bruno Simon's open-source [`folio-2025`](https://github.com/brunosimon/folio-2025) repository under the MIT License.

### Customizations & Transformations (Phases 1–4)

- **Build-time data sync:** `scripts/sync-portfolio-data.mjs` exports `src/data/portfolio.ts` into `world-engine/sources/data/portfolio.generated.json` so projects, hardware builds, recognition, and contact data stay synced with the Editorial CV.
- **Input, focus & bridge fixes:** Added automatic iframe focus, non-blocking `pointer-events-none` HUD overlay, null-safe `Keyboard.js` handling, `Space` brake mapping, default-muted audio (`M`), and a bidirectional `postMessage` bridge for start, reset, waypoint teleport, mute sync, project modals, contact modals, and `Esc` exit.
- **Identity & visual transformation:**
  - Replaced Bruno's spawn lettering with knockable extruded beveled 3D **`PAVAN SANKILIRAJ`** blocks (crimson `#D92638` + matte charcoal `#262C3A` + `#00DD72` base trim).
  - Restyled the vehicle to matte obsidian (`#2A303C` / `#14171D`) with crimson trim (`#D92638`), a `#00DD72` roof telemetry LED bar, and an **`ASTRAL-01`** rear license plate.
  - Shifted day/dusk/night/dawn lighting presets, slate-obsidian terrain/flagstones, emerald-teal grass, deep teal water, and crimson/pine/steel-blue tree canopies away from Bruno's defaults.
- **Portfolio zones & stripped clutter:**
  - Replaced `ProjectsArea` and `LabArea` screens with procedural `CanvasTexture` dossiers driven by `src/data/portfolio.ts`, opening a non-blocking daylight modal in Next.js.
  - Added a custom **`astral-node` server rack** (blinking `#00DD72` LEDs + spinning telemetry dish) and a **DRSEF 3rd Place Winner** recognition plaque beside the hardware lab.
  - Disabled the WebSocket multiplayer client (`Server.js`), live chat (`Whispers`), leaderboard (`circuit` tab), Bruno's gag statue/fans, and leftover personal zones (`altar`, `cookie`, `circuit`, `toilet`, `timeMachine`, `achievements`, `career`, `behindTheScene`).
  - Excluded `resources/` (Blender source files) and the three 44 MB uncompressed `.wav` music masters from `static/sounds/musics/` (keeping only the compressed CC0 1.0 `.mp3` tracks).

### Upstream License (`brunosimon/folio-2025`)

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

## Music Attribution (`world-engine/static/sounds/musics/`)

The `.mp3` music tracks (`Baguira.mp3`, `Boy.mp3`, `Sudo.mp3`) were composed by **Kounine** ([Linktree](https://linktr.ee/Kounine)) for `folio-2025` and released under the **CC0 1.0 Universal (Public Domain Dedication)** license per `world-engine/static/sounds/musics/license.md`.
