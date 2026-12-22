# Design System — Industrial Editorial Studio

Editorial CV (`/`) uses an industrial hardware-inspired dual-mode design system drawn from Teenage Engineering hardware precision, high-impact hero hierarchy, and restrained spring motion. The 3D Interactive World lives in isolation at `/drive` (`src/app/drive/page.tsx` -> `src/components/world/WorldCanvas.tsx`) so `/` ships zero Three.js/Rapier WebGL bundle weight.

All color, surface, border, PCB reveal, and CAD overlay custom properties live in `src/styles/theme.css` and are mapped into Tailwind v4 in `src/app/globals.css`. Components must reference semantic tokens rather than raw hex values.

## 1. Dual-Mode Palette Tokens (`src/styles/theme.css`)

Default mode is **Designer Gray** (Light Industrial). Users can switch live between Designer Gray and **Nocturnal Obsidian** via the top utility bar hardware switch or the docked `astral-sh` terminal (`theme light` / `theme dark`).

| CSS Token | Designer Gray (Default) | Nocturnal Obsidian (Dark) | Role |
| --- | --- | --- | --- |
| `--bg-canvas` | `#E6E5E0` | `#0C0D10` | Primary matte architectural canvas |
| `--bg-surface` | `#EFECE6` | `#14161B` | Drafting cards, spec sheets, docked terminal bar |
| `--bg-elevated` | `#F5F3EE` | `#1B1E25` | Active states, modals, input wells |
| `--ink-primary` | `#111214` | `#F2F1EC` | Headings, hero wordmark, primary body copy |
| `--ink-secondary` | `#52545C` | `#8E929C` | Secondary descriptions, metadata, quiet nav links |
| `--ink-muted` | `#52545C` | `#8E929C` | Technical specs and tertiary captions |
| `--border-hairline` | `#CFCBC2` | `#242730` | 1px structural rules and hardware bezels |
| `--accent` | `#D92338` | `#E11D48` | Signal crimson (Von Restorff focus only) |
| `--accent-hover` | `#B81B2D` | `#BE123C` | Primary CTA hover/pressed state |
| `--accent-ink` | `#FFFFFF` | `#FFFFFF` | Text on signal crimson surfaces |
| `--pcb-substrate` | `#181A1F` | `#090A0D` | Recessed internal PCB cavity inside hero X-ray |
| `--pcb-copper` | `#C87D4B` | `#D68A56` | Copper trace routing and pads |
| `--pcb-crimson` | `#D92338` | `#E11D48` | Active signal traces and RF highlights |
| `--pcb-silkscreen` | `#DCDAD3` | `#E6E5E0` | Component silkscreen labels |
| `--cad-grid` | `rgba(217, 35, 56, 0.22)` | `rgba(225, 29, 72, 0.28)` | Blueprint structural grid lines |
| `--cad-line` | `rgba(217, 35, 56, 0.55)` | `rgba(225, 29, 72, 0.65)` | Component bounding callout lines |
| `--shadow-tint` | `rgba(17, 18, 20, 0.08)` | `rgba(0, 0, 0, 0.42)` | Subtle depth shadows |

## 2. Von Restorff Accent Rule

Signal crimson (`--accent`) is reserved strictly for:
1. Primary `/drive` CTA (`Launch /drive`).
2. Active terminal prompt cursor and hardware status LED.
3. 5-node boot preloader rack LEDs.
4. Active build index indicator bar and CAD blueprint overlay lines.

## 3. Typography & Hierarchy

- **Display:** `Syne` (`700`, `800`) via `next/font/google` (`--font-syne`) — massive 3x+ scale jump on `PAVAN SANKILIRAJ` in the hero and section headings.
- **Body:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) via `next/font/google` (`--font-jakarta`) — clean architectural readability, `max-w-[62ch]` prose measure.
- **Technical / Terminal:** `JetBrains Mono` (`400`, `500`, `600`) via `next/font/google` (`--font-jetbrains`) — strictly inside `astral-sh`, hardware spec sheets, status tags (`[LIVE]`, `[HW]`, `[BUILD]`, `[ARCHIVED]`), and CAD blueprint callouts. Never used as decorative eyebrow labels above headings.

## 4. Strict Anti-AI-Slop Rules

Zero instances of the following patterns are permitted across `src/styles/theme.css`, `src/app/`, and `src/components/cv/`:
1. No purple, indigo, violet, or multi-hue gradients anywhere.
2. No gradient text or single colored words inside headlines.
3. No `Inter`, `Roboto`, `Geist`, or `Space Grotesk`.
4. No Lucide sparkle icons, no emojis in UI/headings/buttons, and no tinted icon squares on cards.
5. No uppercase tracked eyebrow labels above headings, no fake stats strips, and no generic 3-column icon card grids.
6. No frosted-glass blur blobs (`backdrop-blur`) or SaaS buzzword copy ("seamless", "supercharge", "unlock", "revolutionize").
7. No uniform fade-up reveals on every section or hover-lift on every card. Respect `prefers-reduced-motion` and keep `390px` mobile viewports overflow-free.

## 5. Key Interaction Systems

- **5-Node Boot Sequence:** Fast ~0.9s industrial boot bar with 5 sequential LEDs (`PWR`, `MEM`, `BUS`, `NET`, `RDY`). Skipped automatically via `sessionStorage` (`astral-boot-seen`) on repeat/back navigation and under `prefers-reduced-motion: reduce`.
- **Liquid-Cursor Hardware X-Ray Hero:** Spring-physics SVG metaball mask driven directly by DOM refs in `requestAnimationFrame` peels back the matte typography surface to expose a detailed ESP32-S3 / copper / crimson PCB cavity underneath.
- **Docked Bottom Terminal (`astral-sh`):** Collapsed 40px status bar pinned at the bottom of `/`, expanding with spring physics to ~320px. Supports `help`, `whoami`, `projects` / `ls`, `open <project>`, `github`, `drive`, `theme light|dark`, `cad` / `xray`, `status` / `neofetch`, `contact`, and `clear`, plus Up/Down history, `Tab` autocomplete, quick-command chips, `/` open shortcut, and `Esc` collapse.
- **Engineering CAD Overlay (`cad` / `xray`):** Non-blocking structural grid, live viewport coordinates, and 1px section bounding callouts across the entire CV.
- **Route Isolation:** `/` is exclusively the lightweight Editorial CV. `/drive` mounts the dynamic Three.js/Rapier studio (`WorldCanvas`) and routes back to `/` on exit.
