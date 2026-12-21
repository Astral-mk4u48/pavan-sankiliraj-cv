# Design System — Daylight Architectural Studio

Both Section 1 (Editorial CV) and Section 2 (Interactive 3D Studio) share the same cool-slate daylight palette so moving between reading and driving feels intentional rather than switching between two unrelated sites.

All CSS custom properties live in `src/app/globals.css` and are mapped into Tailwind v4 via `@theme inline`.

## 1. Color Tokens

| CSS Token | Hex / Value | Role | Strict Usage Rule |
| --- | --- | --- | --- |
| `--bg-page` | `#F8F9FA` | Page canvas | Matte off-white background for Section 1 CV. |
| `--bg-surface` | `#FFFFFF` | Solid surface | Modals, sticky bars, and tactile interactive blocks. No glassmorphism. |
| `--bg-world` | `#F4F5F7` | 3D ground | Warm-cool matte studio floor for the Three.js world. |
| `--ink-primary` | `#111827` | Primary ink | Headings, primary body copy, active navigation items. |
| `--ink-secondary` | `#4B5563` | Secondary ink | Descriptions, muted metadata, quiet secondary links. |
| `--ink-muted` | `#6B7280` | Tertiary ink | Years, keyboard hints, subtle captions. |
| `--border-subtle` | `#E5E7EB` | Hairline rules | 1px horizontal rules separating ledger rows and sections. |
| `--accent` | `#0F4C81` | Primary accent | Deep architectural blue. Primary CTA, focus rings, active links, 3D rover trim. |
| `--accent-hover` | `#0B3A63` | Hover state | Darker blue for primary button hover/pressed states. |
| `--shadow-tint` | `rgba(15,23,42,0.06)` | Soft shadows | Layered, low-opacity slate-tinted shadows on colored or elevated elements. |

### 3D Studio Material Palette

- Ground plane: `#F4F5F7` matte floor with `#E5E7EB` architectural grid lines.
- Sunlight: directional `#FFFDF9`, intensity `1.4`, casting soft PCF shadows onto a tight moving orthographic frustum (`2048x2048`).
- Fill light: hemisphere light with `#E2E8F0` sky and `#CBD5E1` ground so cast shadows pick up a subtle cool-slate tint.
- Fog: `#F4F5F7` matching the floor so the horizon dissolves cleanly with no hard skybox edge.
- Rover: matte charcoal chassis (`#1F2937`), white roof accent (`#FFFFFF`), deep architectural blue trim (`#0F4C81`), dark tires (`#111827`).
- Project monoliths: matte concrete (`#D9DCE1`) with `#0F4C81` accent strips (or per-project `plaqueAccent`) and `#0F4C81` trigger pads.

## 2. Typography & Hierarchy

- **Display & Body:** `Urbanist` (weights `400`, `500`, `600`, `700`) via `next/font/google` in the DOM and self-hosted WOFF files in `public/fonts/` for drei `<Text>` and Open Graph rendering. Tight heading tracking: `-0.03em` on `h1`, `-0.02em` on `h2`.
- **Technical Metadata:** `JetBrains Mono` (weights `400`, `500`) strictly for years, stack tags, coordinates, and keycap hints (`W` `A` `S` `D`).
- **Hierarchy by Weight & Scale:** Rely on weight, contrast, and one clear scale jump on the hero name (`clamp(2.5rem, 6vw, 4.25rem)`) instead of five competing font sizes on one row.
- **Measure:** Constrain body paragraphs to `max-w-[62ch]` and hang quotation marks outside the margin where quotes appear.

## 3. Strict 15-Point Anti-Slop Ban List

Zero instances of the following patterns are allowed anywhere in the repository:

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
12. **No Near-Black + Neon Glow:** Do not default to dark mode with neon green/red/cyan glows.
13. **No Cream + Serif + Terracotta Default:** Stay strictly within the cool-slate + deep blue palette.
14. **No SaaS Buzzword Copy:** Never use words like "supercharge," "unlock," "seamless," "empower," "revolutionize," or "all-in-one."
15. **No Scroll-Reveal Fade-Up Spam:** Never fade-up every section on scroll or add hover-lift to every card. Tie motion strictly to direct user actions.

## 4. Micro-Polish & Accessibility

- Use `100svh` (not `100vh`) for full-viewport views so mobile address bars do not cause layout jumps.
- Apply `whitespace-nowrap` to button labels so they never wrap onto two lines. Keep every interactive button and link at least `40px x 40px` (`44px+` for primary actions).
- Write button copy as verb + object (for example, `Email me`, `Drive my portfolio`, `Exit to CV`).
- Never remove keyboard focus rings. Keep visible `2px solid #0F4C81` focus outlines with `2px` offset.
- Honor `prefers-reduced-motion` across Framer Motion (`<MotionConfig reducedMotion="user">`) and 3D animations.
- Maintain zero horizontal overflow at `390px` mobile width.
- Cover default, loading, empty, and error/WebGL2-fallback states across interactive views.
