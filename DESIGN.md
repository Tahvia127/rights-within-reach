# Design system

All styling lives in `frontend/src/styles/global.css`. The top of that file defines
the tokens; everything below it uses them. If you need a value that is not a token,
add a token instead of hard-coding the value.

## Spacing

A 4px base scale, in rem so the A+ (big text) mode scales spacing with type.

| Token | px |
|---|---|
| `--space-1` | 4 |
| `--space-2` | 8 |
| `--space-3` | 12 |
| `--space-4` | 16 |
| `--space-6` | 24 |
| `--space-8` | 32 |
| `--space-12` | 48 |
| `--space-16` | 64 |
| `--space-24` | 96 |

Sections use `--section-y` (96px desktop, 64px phone). Cards use 24px padding
(16px on phones). Grids use a 24px gap.

## Type

The look is friendly and bold: soft heavy serif headlines with one burgundy
underlined word, a rounded sans for reading, and plenty of space.

- Headings: Fraunces with its soft and "wonky" axes on (`'SOFT' 100, 'WONK' 1`). Bold (700) for h1, h2 and big numbers, semibold (600) for smaller headings.
- Accent word: mark one word or phrase in a heading's translation string with
  asterisks, for example `'Know your *rights*.'`, and render it with `emph()` from
  `src/lib/emph.tsx`. It shows in burgundy with a thick underline (a lighter burgundy on navy).
  Use at most one accent per heading. Languages without a marked word simply render plain.
- Body: Poppins, 400 for text, 500 and 600 for labels and controls.
- Eyebrows: Poppins, uppercase, semibold, burgundy, led by a tiny speech bubble.

| Token | Size | Line height | Use |
|---|---|---|---|
| `--text-display` | 72 (48 phone) | 1 | Home hero only |
| `--text-stat` | 56 (40 phone) | 1 | Impact numbers |
| `--text-h1` | 48 (36 phone) | 1.05 | Page titles, closing call to action |
| `--text-h2` | 40 (32 phone) | 1.1 | Section titles |
| `--text-h3` | 24 (22 phone) | 1.25 | Sub-sections, referral titles |
| `--text-h4` | 20 | 1.3 | Card titles |
| `--text-lg` | 20 | 1.5 | Lead paragraphs |
| `--text-md` | 18 | 1.6 | Body |
| `--text-sm` | 16 | 1.5 | Controls, labels, card descriptions |
| `--text-xs` | 14 | 1.5 | Eyebrows, meta, fine print |

## Color

Only the brand palette: navy, burgundy and warm paper. Semantic tokens only; dark mode redefines the same tokens under `.dark`.

- Surfaces: `--color-bg` (warm paper), `--color-surface` (cards), `--color-sunken` (darker paper).
- Text: `--color-text`, `--color-text-muted`, `--color-heading` (navy).
- Chrome: `--color-chrome` (navy header, footer, navy band, navy blocks).
- Accent: `--color-accent` (burgundy) for the primary action, links, accent words, bubble bullets and burgundy blocks. `--color-accent-soft` is the same burgundy lightened for use on navy.
- Status: `--color-success`, `--color-warning-*`, `--color-danger`. Only for status.
- Do not add other hues, pastels or gradients.

## Components

- Radius: `--radius` (12px) for cards, inputs and accordion items; `--radius-lg` (24px) for the org list card; `--radius-pill` for buttons, chips and tags.
- Speech-bubble shape, taken from the logo: `--shape-bubble` (three round corners, bottom-left tucked in) for big blocks, `--shape-bubble-right` for its mirror, and `--shape-bubble-sm` for bullets, step numbers and arrow buttons.
- Block fills: `.fill-navy`, `.fill-burgundy`, `.fill-paper` (white with a navy outline) and `.fill-sunken`. Alternate them so neighbours differ.
- Cards are flat: no shadow. Topic tiles may lift 2px on hover.
- Only floating layers (speech settings popover, phone bottom nav) get `--shadow-overlay`.
- Buttons are pills: `.btn-burgundy` (primary), `.btn-midnight` (secondary), `.btn-outline` (tertiary, navy outline). Height 48px.

## Motion and loading

- Transitions are 150ms on color, background, and border only.
- Pages fade in on route change. Loaded results fade in.
- The organization finder shows skeleton cards while loading and a Try again button on failure.
- The chat shows a spinner and skeleton answer while waiting, and the send button turns into a spinner.
- Everything respects `prefers-reduced-motion`.

## Layout

See [docs/LAYOUT_RESEARCH.md](docs/LAYOUT_RESEARCH.md) for the research and audit behind these rules.

- **One container:** `--container` (72rem, 1152px). Every full-width band (header, sections, page heroes, footer) uses `padding-left/right: var(--page-x)`, which is the gutter on small screens and whatever centers the 1152px column on large ones. Do not add a separate max-width wrapper with its own edges.
- **Gutter:** `--gutter` grows from 16px on phones to 40px at 1280px and wider.
- **Section spacing:** `--section-y` grows from 64px to 96px.
- **Reading column:** long text is capped at `--prose` (42rem, about 60 to 70 characters) and aligned to the container's left edge. Never let body text run past 80 characters.
- **Breakpoints:** phone up to 767px (bottom nav, one column); tablet 768 to 1023px (header links, stacked splits, two-column grids); desktop 1024px and up (split sections side by side).
- **Headline sizes** are fluid with `clamp()`, so there are no size jumps at breakpoints.
- The chat is the one exception: a centered 50rem column.
- Nothing may scroll sideways at 320px or any wider width.

## Page patterns

- **Split section** (`.split`): heading block on the left, content on the right. Stacks below 1024px.
- **Impact numbers** (`.stats`): four speech bubbles (navy, burgundy, outlined paper, sunken paper) with big bold figures. Only use real figures from the project (sources in `data/rights_sources.csv`, organizations on the Resources page).
- **Topic tiles** (`.topic-tiles`, `.topic-tile`): 2x2 speech bubbles in a checkerboard of fills, each with a bubble-shaped arrow.
- **Principles band** (`.section-midnight` with `.principles`): navy band with raised bubbles that alternate direction; numbers sit in small burgundy bubbles.
- **Org list** (`.row-list`): ruled rows inside one rounded white card, each led by a tiny bubble.
- **Accordion** (`.accordion`, native `<details>`): separate rounded cards; the open one turns into a bubble with a navy outline and a burgundy toggle. The first item starts open.
- **Numbered steps** (`.step-list`): ruled rows with the number in a small burgundy bubble.
- **Closing block** (`.close-inner`): one centered outlined paper bubble.
- No photos, testimonials, emoji, tickers or decorations borrowed from other sites.

## QA before merging UI changes

Run the UI check after any visual change. It lists failures and fixes nothing.

1. One-time setup in `frontend/`: `npm i -D playwright && npx playwright install chromium`.
2. Start the dev server (`npm run dev`), then run `npm run qa:ui`. Point it at a preview with `BASE=https://... npm run qa:ui`.
3. Screenshots (1440px and 375px for every route; sideways scroll is also checked at 768, 1024 and 1920px) and `failures.txt` land in `frontend/qa-output/<label>/`, which git ignores.

What it checks:

- No sideways scroll at 375, 768, 1024, 1440 or 1920px on any route.
- axe-core WCAG 2.1 A and AA rules, including 4.5:1 text contrast, in light and dark mode.
- Every internal link resolves to a route, every `#anchor` has a target, `tel:` and `mailto:` links are well formed. External links are listed in `external.txt` for a manual check.
- The phone bottom nav reaches every page and no label is clipped.
- Forms: the deadline calculator rejects empty and invalid input with a visible message and accepts a valid one; chat consent blocks Continue until checked; an empty question cannot be sent; the ZIP field keeps digits only.
- Keyboard: the first Tab lands on the skip link, every focused element shows a focus ring, focus moves to `main` after a route change, Escape closes the speech settings popover.

Fix failures three at a time and re-run after each batch. Stop after three rounds and write down whatever is left.
