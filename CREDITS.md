# Credits & Third-Party Attribution

## 3D World Engine & Base Assets (`world-engine/`)

The interactive 3D studio embedded in Section 2 (`world-engine/`, compiled to `public/world/`) is built from Bruno Simon's open-source [`folio-2025`](https://github.com/brunosimon/folio-2025) repository under the MIT License.

### Customizations & Stripped Components (Step 1)

- Built standalone via Vite (`base: './'`) into `public/world/` and mounted lazily inside Next.js via `next/dynamic(..., { ssr: false })` only when the user clicks **Drive** or **Drive my portfolio**.
- Disabled the WebSocket multiplayer client (`world-engine/sources/Game/Server.js` converted to an offline no-op).
- Disabled live multiplayer chat bubbles (`Whispers` removed from `World.js` startup).
- Hidden the `circuit` leaderboard and `whispers` menu tabs in `world-engine/sources/index.html`.
- Replaced Bruno Simon's personal links, Discord links, bio, and metadata in `sources/data/social.js`, `sources/data/consoleLog.js`, and `sources/index.html` with Pavan Sankiliraj's links (`me@pavan-sankiliraj.cv`, `@Astral-mk4u48`).
- Excluded `resources/` (Blender source files) and the three 44MB uncompressed `.wav` music masters from `static/sounds/musics/` (keeping only the compressed `.mp3` tracks loaded by `Audio.js`).
- Added an `Escape` → `window.parent.postMessage` bridge to return cleanly to the Editorial CV.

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
