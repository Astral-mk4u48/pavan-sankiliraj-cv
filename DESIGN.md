# Design System — Industrial Editorial Studio

Editorial CV (`/`) uses an industrial hardware-inspired dual-mode design system drawn from Teenage Engineering hardware precision, high-impact hero hierarchy, and restrained spring motion. The 3D Interactive World lives in isolation at `/drive` (`src/app/drive/page.tsx` -> `src/components/world/WorldCanvas.tsx`) so `/` ships zero Three.js/Rapier WebGL bundle weight.

All color, surface, border, and PCB reveal custom properties live in `src/styles/theme.css` and are mapped into Tailwind v4 in `src/app/globals.css`. Components must reference semantic tokens rather than raw hex values.

## 1. Dual-Mode Palette Tokens (`src/styles/theme.css`)

Default mode is **Designer Gray** (Light Industrial). Users can switch live between Designer Gray and **Nocturnal Obsidian** exclusively via the floating `astral-sh` terminal (`theme light` / `theme dark`).

| CSS Token | Designer Gray (Default) | Nocturnal Obsidian (Dark) | Role |
| --- | --- | --- | --- |
| `--bg-canvas` | `#E6E5E0` | `#0C0D10` | Primary matte architectural canvas |
| `--bg-surface` | `#EFECE6` | `#14161B` | Drafting cards, spec sheets, floating terminal widget |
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
| `--shadow-tint` | `rgba(17, 18, 20, 0.08)` | `rgba(0, 0, 0, 0.42)` | Subtle depth shadows |

## 2. Von Restorff Accent Rule

Signal crimson (`--accent`) is reserved strictly for:
1. Primary header `Contact` CTA and `Send Message` button.
2. Active terminal cursor, floating launcher status dot, and 5-node boot LEDs.
3. Active build index indicator bar and `LIVE` status dot.

## 3. Typography & Hierarchy

- **Display:** `Syne` (`700`, `800`) via `next/font/google` (`--font-syne`) — hero wordmark and section headings.
- **Body:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) via `next/font/google` (`--font-jakarta`) — clean architectural readability, `max-w-[62ch]` prose measure.
- **Technical / Terminal:** `JetBrains Mono` (`400`, `500`, `600`) via `next/font/google` (`--font-jetbrains`) — strictly inside `astral-sh`, hardware spec sheets, and status tags (`LIVE`, `IN DEV`, `HARDWARE`, `REPO`, `ARCHIVED`).

## 4. Strict Anti-AI-Slop Rules

Zero instances of the following patterns are permitted across `src/styles/theme.css`, `src/app/`, and `src/components/cv/`:
1. No purple, indigo, violet, or multi-hue gradients anywhere.
2. No gradient text or single colored words inside headlines.
3. No `Inter`, `Roboto`, `Geist`, or `Space Grotesk`.
4. No Lucide sparkle icons, no emojis in UI/headings/buttons, and no tinted icon squares on cards.
5. No uppercase tracked eyebrow labels above headings, no fake stats strips, no progress bars, and no generic 3-column icon card grids.
6. No frosted-glass blur blobs (`backdrop-blur`) or SaaS buzzword copy.
7. Respect `prefers-reduced-motion` and keep `390px` mobile viewports overflow-free.

## 5. Key Interaction Systems

- **Header:** Minimal `PAVAN` wordmark on the left, centered `Bio`, `Builds`, `Skills`, `Honors`, and quiet `3D World` links, and a single crimson `Contact` CTA on the right.
- **5-Node Boot Sequence:** Fast ~0.9s industrial boot bar with 5 sequential LEDs (`PWR`, `MEM`, `BUS`, `NET`, `RDY`), skipped via `sessionStorage` and `prefers-reduced-motion`.
- **Liquid-Cursor Hardware X-Ray Hero:** Spring-physics SVG metaball mask revealing a detailed ESP32-S3 / copper / crimson PCB cavity underneath `PAVAN SANKILIRAJ`.
- **Floating Terminal Widget (`astral-sh`):** Compact bottom-right floating launcher (`>_ astral-sh`) expanding smoothly into a ~400×420px floating panel via click or `/`. Supports `help`, `whoami`, `projects` / `ls`, `open <project>`, `github`, `drive`, `theme light|dark`, `status` / `neofetch`, `contact`, and `clear`, plus Up/Down history, `Tab` autocomplete, quick-command chips, and `Esc` collapse.
- **Weekly GitHub ISR + README Sync:** `src/lib/github.ts` caches pinned and `portfolio-featured` repos for 7 days (`github-projects` tag) with README summary parsing and on-demand refresh via `/api/revalidate?secret=...`.
- **Route Isolation:** `/` is exclusively the lightweight Editorial CV. `/drive` mounts the dynamic Three.js/Rapier studio (`WorldCanvas`) via full document navigation for clean WebGL foliage initialization.
