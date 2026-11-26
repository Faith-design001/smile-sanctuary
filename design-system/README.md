# Smile Design System

A framework-agnostic design system extracted from **https://yinger.dev** (Max Yinger) on 2026-11-24. It is intended to be the visual layer for Smile, independent of the page/space architecture borrowed from `virtuallyeverafter.xyz`.

## Evidence

Values below were read from the live site's stylesheets and computed styles, not guessed:

- Custom properties in the page CSS: `--step--2` … `--step-5`, five easing curves, three font aliases, `--user-agent-color`.
- Computed body styles: `background: rgb(18,19,15)`, `color: rgb(228,223,218)`.
- Tailwind theme extensions found in the CSS: `dark-primary`, `primary`, `secondary`, `accent`.
- Component rules: `.styles_link__…`, `.styles_inner__…`, `.styles_char__…`, `.styles_reveal__…`, `.styles_digitTrack__…`, `.sm`-equivalent layout utilities.

## Files

| File | Purpose |
| --- | --- |
| `tokens.css` | Colors, typefaces, fluid type scale, easings, durations, spacing, radii |
| `components.css` | Base styles and the signature components/interactions |
| `index.html` | Living style guide — open it in a browser to see everything |

## Core tokens

### Color

| Token | Value | Role |
| --- | --- | --- |
| `--color-bg` | `#12130F` | Near-black canvas |
| `--color-fg` | `#E4DFDA` | Warm off-white text |
| `--color-accent` | `#2F9C95` | Teal accent / focus ring / active dot |
| `--color-line` | `rgb(228 223 218 / .2)` | Hairlines and dashed borders |
| `--color-surface` | `rgb(18 19 15 / .4)` | Translucent pill backgrounds |

The palette is deliberately near-monochrome. Accent appears only in tiny moments: active dot, selection, focus outline. Do not use it as a large fill.

### Type

Three roles, mirroring the reference:

1. **Body** (`--font-body`) — Arbeit Contrast. Neutral editorial copy, weight 400.
2. **Data** (`--font-mono`) — Arbeit Technik. Micro-labels, metadata, counters, links in footers. Uppercase, tabular numerals, slashed zero, slight negative tracking.
3. **Graphic** (`--font-graphic`) — Inline VF. Wordmark only. Variable width/opsz driven by `--f-w` / `--f-o`.

Type scale is fluid (`vi` units), from `~7.9px` micro labels to `~102px` wordmark. Avoid fixed `px` font sizes in product code; use the steps.

### Motion

| Token | Curve | Character |
| --- | --- | --- |
| `--ease-quint-out` | `cubic-bezier(0,.55,.45,1)` | Main entrances, underline sweep, lifts |
| `--ease-quint-in-out` | `cubic-bezier(.85,0,.15,1)` | Character reveals, digit rolls |
| `--ease-quart-in-out` | `cubic-bezier(.76,0,.24,1)` | Heavier state changes |
| `--ease-sine-in-out` | `cubic-bezier(.37,0,.63,1)` | Fades |
| `--ease-quint-in` | `cubic-bezier(.55,0,1,.45)` | Exits |

Durations: `250ms` micro, `400ms` link sweep, `500ms` pill hover, `700ms` char, `1s` reveal, `1.6s` delayed fade. Stagger: `60ms` per character.

### Components

- **Inline link (`.sm-link`)** — two hairlines: one retracts from the right while the other draws from the left on hover/focus. No color change.
- **Pill (`.sm-pill`)** — `1px` dashed border at 20% opacity, translucent blurred background, full radius, mono micro-type. On hover/focus the border becomes solid and full opacity over `500ms`.
- **Dot (`.sm-dot`)** — outlined circle with teal inner dot; the only "status" ornament.
- **Wordmark characters (`.sm-char`)** — scale-Y reveal with per-character stagger via `--i`.
- **Reveal (`.sm-reveal`)** — text rises from below its clipping box over `1s`.
- **Rolling digits (`.sm-digit-track`)** — numeric counters slide through a digit strip with `2.3s` quint-in-out.
- **Loader (`.sm-loader`)** — six tiny bars blinking in alternation.
- **Focus** — `2px` solid teal outline, `4px` offset. Included globally; never remove it.

### Layout

- Full viewport shell (`100dvh`), container `91.6667%` wide, vertical padding `16px` → `64px`.
- 12-column grid, `8px` gutters.
- Main copy constrained to `25ch`.
- Fixed/absolute metadata corners: local time, viewport dimensions, FPS, location, social links — all in mono micro-type. This "instrument panel" framing is a signature of the reference and should be adapted, not copied verbatim.

## Using this with the Smile architecture

The VEA-style architecture separates **PAGE** (static, crawlable) from **SPACE** (on-demand WebGL). Keep one token source for both:

- `tokens.css` is imported by the flat HTML pages **and** by the 3D concrete renderer.
- PAGE uses the DOM components above.
- SPACE translates the same palette, type scale and easing curves into materials and camera moves: `#12130F` fog/background, `#E4DFDA` surfaces, `#2F9C95` only for interactive highlights, quint-out for arrivals.
- Nothing should exist in SPACE that is not also text in PAGE — the design system does not change that rule.

## Fonts & licensing

The reference uses commercial fonts (Arbeit Contrast, Arbeit Technik, Inline VF) served from its own domain. They are **not included** here. The CSS declares those names first and falls back to Inter Tight / IBM Plex Mono / Arial Narrow. Before launch, either license the originals or deliberately choose substitutes and update the three `--font-*` variables. Do not hotlink yinger.dev's font files.

## Accessibility

- Motion is disabled under `prefers-reduced-motion: reduce`.
- Focus rings are teal, 2px, offset 4px.
- `sr-only` helper and semantic headings are provided.
- Contrast: `#E4DFDA` on `#12130F` is high; the 20% hairlines are decorative, not text.

## Attribution

Design language extracted from Max Yinger's personal site (`yinger.dev`) as a reference study. Do not reuse his copy, wordmark, imagery or fonts without permission.
