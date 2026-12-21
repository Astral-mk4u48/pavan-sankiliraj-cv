# pavan-sankiliraj.cv

My personal developer portfolio combining a fast editorial CV with a lazy-loaded, drivable Three.js and Rapier 3D physics studio driven by one typed data file.

## Architecture & Features

Every piece of content—projects, experience, technical stack, recognition, and contact links—lives in `src/data/portfolio.ts`. Appending or editing an entry there automatically updates both the Editorial CV ledger and the 3D Projects Boulevard on the next build.

Section 1 loads immediately without pulling Three.js, drei, or Rapier into the initial JavaScript bundle. Clicking **Drive** or **Drive my portfolio** dynamically imports `WorldCanvas` (`ssr: false`) and mounts the Rapier WASM physics world inside a `100svh` daylight studio that shares the exact cool-slate and `#0F4C81` palette defined in `DESIGN.md`.

```mermaid
flowchart LR
  Data["src/data/portfolio.ts"] --> CV["Editorial CV (Initial Bundle)"]
  Data --> Boulevard["ProjectsBoulevard.tsx"]
  Data --> Server["ServerTower.tsx"]
  Data --> Plaza["ContactPlaza.tsx"]

  CV --> Layout["layout.tsx + OG / robots / sitemap"]
  CV --> Ledger["ProjectLedger.tsx + Credentials.tsx"]
  CV -. "next/dynamic (ssr: false)" .-> World["WorldCanvas.tsx (R3F + Rapier)"]

  World --> Rover["RoverVehicle.tsx"]
  World --> Boulevard
  World --> Sandbox["PhysicsSandbox.tsx"]
  World --> Server
  World --> Plaza
  World --> Hud["WorldHud.tsx + ProjectModal.tsx"]
  Rover --> Sound["src/lib/sound.ts (Web Audio)"]
```

- **Editorial CV:** Minimal sticky header, left-aligned hero with copy-email button, hairline-ruled project ledger with category filters and expandable technical notes, structured experience/stack/recognition sections, and a bottom portal CTA.
- **3D Daylight Studio:** Drivable architectural rover with keyboard (`W A S D` / arrows, `Space`, `R`, `M`, `Esc`) and coarse-pointer touch joystick controls, procedural project monoliths with sensor pads, an instanced breakable brick wall, jump ramp, bowling pins, an `astral-node` server tower sculpture, and a recognition/contact plaza.
- **Procedural Audio:** Lightweight Web Audio synthesizer (engine hum and throttled collision thuds), muted by default with a single-click toggle.

## Trade-offs & Known Limitations

- **Arcade impulse physics over raycast suspension:** I modeled the rover as a single dynamic rigid body with heavy low ballast, downward ground raycast, speed-sensitive yaw targeting, and lateral grip damping instead of a full four-wheel raycast suspension solver. It feels predictable and resists flipping, though it sacrifices realistic independent wheel travel over sharp bumps.
- **Self-hosted WOFF fonts in `public/fonts/`:** Drei `<Text>` defaults to loading a remote CDN font and Satori (`opengraph-image.tsx`) requires WOFF/TTF binaries, so I vendored the Latin subsets of `Urbanist` and `JetBrains Mono` from `@fontsource/*` to avoid network dependencies and stay off generic fallback fonts.
- **Static client-side architecture:** There is no backend, database, or API surface, so I intentionally skipped structured server logging, `/healthz`, and `zod` runtime environment validation.
- **3D bundle weight & software WebGL:** Three.js and Rapier WASM are heavy, which is why they stay strictly behind `next/dynamic(..., { ssr: false })`. Devices without WebGL2 fall back cleanly to a daylight card pointing back to the CV; software WebGL renderers run slower than hardware GPUs.
- **Contact plaza pads:** Driving onto the `Email me` or `GitHub` pad opens the daylight modal with a clickable action link rather than triggering popups automatically, since browsers block non-gesture navigation.

## Local Setup

```bash
git clone git@github.com:Astral-mk4u48/pavan-sankiliraj-cv.git
cd pavan-sankiliraj-cv
npm install
npm run dev
```

Useful scripts:

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

## Deployment

- Custom domain: https://pavan-sankiliraj.cv
- Production deployment (Vercel): https://pavan-sankiliraj-cv.vercel.app

## License

MIT
