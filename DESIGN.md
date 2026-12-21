# Design System — Daylight Architectural Studio

Section 1 (Editorial CV) and the `ProjectModal` overlay use the cool-slate daylight palette below. Section 2 (the lazy-loaded 3D Interactive World and its side-docked HUD drawer) uses a scoped **Dark Twilight Diorama** override documented at the end of this file.

All CSS custom properties live in `src/app/globals.css` and are mapped into Tailwind v4 via `@theme inline`.

## 1. Color Tokens (Section 1: Editorial CV & Daylight Modal)

| CSS Token | Hex / Value | Role | Strict Usage Rule |
| --- | --- | --- | --- |
| `--bg-page` | `#F8F9FA` | Page canvas | Matte off-white background for Section 1 CV. |
| `--bg-surface` | `#FFFFFF` | Solid surface | Modals, sticky bars, and tactile interactive blocks. No glassmorphism. |
| `--bg-world` | `#F4F5F7` | Loading fallback | Neutral matte canvas before the 3D chunk mounts. |
| `--ink-primary` | `#111827` | Primary ink | Headings, primary body copy, active navigation items. |
| `--ink-secondary` | `#4B5563` | Secondary ink | Descriptions, muted metadata, quiet secondary links. |
| `--ink-muted` | `#6B7280` | Tertiary ink | Years, keyboard hints, subtle captions. |
| `--border-subtle` | `#E5E7EB` | Hairline rules | 1px horizontal rules separating ledger rows and sections. |
| `--accent` | `#0F4C81` | Primary accent | Deep architectural blue. Primary CTA, focus rings, active links. |
| `--accent-hover` | `#0B3A63` | Hover state | Darker blue for primary button hover/pressed states. |
| `--shadow-tint` | `rgba(15,23,42,0.06)` | Soft shadows | Layered, low-opacity slate-tinted shadows on colored or elevated elements. |

## 2. Typography & Hierarchy

- **Display & Body:** `Urbanist` (weights `400`, `500`, `600`, `700`) via `next/font/google` in the DOM and self-hosted WOFF files in `public/fonts/` for drei `<Text>` and Open Graph rendering. Tight heading tracking: `-0.03em` on `h1`, `-0.02em` on `h2`.
- **Technical Metadata:** `JetBrains Mono` (weights `400`, `500`) strictly for years, stack tags, coordinates, and keycap hints (`W` `A` `S` `D`).
- **Hierarchy by Weight & Scale:** Rely on weight, contrast, and one clear scale jump on the hero name (`clamp(2.75rem, 6.5vw, 4.5rem)`) instead of five competing font sizes on one row.
- **Measure:** Constrain body paragraphs to `max-w-[62ch]` and hang quotation marks outside the margin where quotes appear.

## 3. Strict 15-Point Anti-Slop Ban List (Section 1 & Daylight UI)

Zero instances of the following patterns are allowed anywhere in Section 1 (`src/app/`, `src/components/cv/`, and `ProjectModal.tsx`):

1. **No Indigo/Violet/Purple Gradients:** Never use `bg-indigo-*`, `bg-purple-*`, or multi-hue gradients.
2. **No Gradient Text:** Never apply gradient text to a heading or highlighted word.
3. **No Default Starter Fonts:** Never use `Inter`, `Geist`, `Space Grotesk`, `Roboto`, or bare `system-ui` as the primary typeface.
4. **No Stock SaaS Hero:** Never build a centered hero with two equal-sized buttons over three feature cards.
5. **No Fake Stats Strip:** Never add a big-number stats bar under the hero.
6. **No Identical Card Grids:** Never use a 3-column grid of identical rounded cards with identical drop shadows for projects; use an editorial horizontal-rule ledger instead.
7. **No Tinted Icon Squares:** Never place `lucide-react` icons inside colored rounded squares on every row or card, and never use sparkle icons.
8. **No Emoji UI Icons:** Never use emojis in headings, buttons, navigation, or status indicators.
9. **No ALL-CAPS Eyebrow Labels:** Never place tracked uppercase eyebrow tags above every section heading.
10. **No Decorative Template Chrome:** Never use `01/02/03` on non-sequences, middle-dot meta strings, or unnecessary arrows appended to every button.
11. **No Glassmorphism / Blurred Blobs:** Use crisp solid surfaces and 1px rules; no frosted glass cards or ambient background blobs.
12. **No Near-Black + Neon Glow:** Do not default to dark mode with neon green/red/cyan glows in Section 1 (scoped override applies exclusively to the Section 2 3D diorama below).
13. **No Cream + Serif + Terracotta Default:** Stay strictly within the cool-slate + deep blue palette for Section 1.
14. **No SaaS Buzzword Copy:** Never use words like "supercharge," "unlock," "seamless," "empower," "revolutionize," or "all-in-one."
15. **No Scroll-Reveal Fade-Up Spam:** Never fade-up every section on scroll or add hover-lift to every card. Tie motion strictly to direct user actions.

## 4. Micro-Polish & Accessibility

- Use `100svh` (not `100vh`) for full-viewport views so mobile address bars do not cause layout jumps.
- Apply `whitespace-nowrap` to button labels so they never wrap onto two lines. Keep every interactive button and link at least `40px x 40px` (`44px+` for primary actions).
- Write button copy as verb + object (for example, `Email me`, `Drive my portfolio`, `Exit to CV`).
- Never remove keyboard focus rings. Keep visible `2px solid #0F4C81` focus outlines with `2px` offset (or `#00DD72` inside the dark 3D HUD drawer for contrast).
- Honor `prefers-reduced-motion` across Framer Motion (`<MotionConfig reducedMotion="user">`) and 3D animations.
- Maintain zero horizontal overflow at `390px` mobile width.
- Cover default, loading, empty, and error/WebGL2-fallback states across interactive views.

## 5. Scoped Section 2 Override — Dark Twilight 3D Diorama

By explicit design choice, only the lazy-loaded 3D world (`src/components/world/`, excluding `ProjectModal.tsx` which remains crisp daylight `#FFFFFF` / `#111827` / `#0F4C81`) and its dark side-docked HUD drawer switch to a twilight obsidian studio aesthetic inspired by and adapted from `brunosimon/folio-2025` (see `CREDITS.md`).

- **Studio Ground & Atmosphere:** Obsidian matte floor (`#141720`), background and horizon fog (`#11131A`), coordinate grid (`#202536` minor cells, `#2D344B` major sections).
- **Lighting:** Cool twilight directional key light (`#B7C4FF`, intensity `1.8`, `2048x2048` soft moving shadow frustum), cool hemisphere fill (`#4C5A8A` sky / `#151822` ground), warm amber lanterns and headlights (`#FFB347` / `#FFF3D1`).
- **Hardware Identity Accents:** Matte black chassis and rack frames (`#14161B`), crimson red trim and structural highlights (`#DC2626`), and restrained terminal-green status/waypoint indicators (`#00DD72`).
- **HUD Drawer:** Solid dark obsidian surface (`#12141B`) with `1px` crisp borders (`#2A2F42`, crimson/`#00DD72` active accents), zero frosted glass blur blobs, and a subtle attribution footer pointing to `CREDITS.md` / `brunosimon/folio-2025`.
