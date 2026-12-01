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

The look is friendly and structured: bold soft serif headlines with one
highlighted word, a rounded sans for reading, and small mono stickers for labels.

- Headings: Fraunces with its soft and "wonky" axes on (`'SOFT' 100, 'WONK' 1`). Bold (700) for h1 and h2 and big numbers, semibold (600) for smaller headings.
- Highlighted accent: mark one word or phrase in a heading's translation string with
  asterisks, for example `'Know your *rights*.'`, and render it with `emph()` from
  `src/lib/emph.tsx`. It shows as a pink highlighter block (`--color-mark`) behind the word.
  Use at most one accent per heading. Languages without a marked word simply render plain.
- Body: Poppins, 400 for text, 500 and 600 for labels and controls.
- Labels: eyebrows, numbered stickers and the marquee use the system monospace stack (`--font-label`), uppercase, in a tinted pill. No extra font is downloaded.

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

Semantic tokens only. Dark mode redefines the same tokens under `.dark`.

- Surfaces: `--color-bg` (warm paper), `--color-surface` (cards), `--color-sunken` (nested panels).
- Text: `--color-text`, `--color-text-muted`, `--color-heading` (navy).
- Chrome: `--color-chrome` (navy header, footer, navy band, secondary buttons).
- Accent: `--color-accent` (burgundy) for the primary action, links, and small dots.
- Tints: `--tint-blush`, `--tint-sky`, `--tint-sage`, `--tint-butter` are pastel versions of
  burgundy, navy, green and paper. They fill colored blocks (stats, topic tiles, closing
  block, marquee, stickers). Text on a tint is always `--color-heading`. Do not add new hues.
- Status: `--color-success`, `--color-warning-*`, `--color-danger`. Only for status.

## Components

- Radius: `--radius` (12px) for cards, inputs and accordion items; `--radius-lg` (24px) for big
  colored blocks; `--radius-pill` for buttons, chips, tags and stickers.
- Cards are flat: 1px `--color-border`, no shadow. Colored tiles may lift 2px on hover.
- Only floating layers (speech settings popover, phone bottom nav) get `--shadow-overlay`.
- Buttons are pills: `.btn-burgundy` (primary), `.btn-midnight` (secondary), `.btn-outline`
  (tertiary, navy outline with a small burgundy dot). Height 48px.
- Eyebrows are mono uppercase stickers on `--tint-sky`.

## Motion and loading

- Transitions are 150ms on color, background, and border only.
- Pages fade in on route change. Loaded results fade in.
- The organization finder shows skeleton cards while loading and a Try again button on failure.
- The chat shows a spinner and skeleton answer while waiting, and the send button turns into a spinner.
- Everything respects `prefers-reduced-motion`.

## Layout

- Container: `--container` (1152px), gutter 24px (16px phones).
- Content is left aligned on a single grid. Long-form text is capped at `--prose` (42rem).
- Below 768px the header links collapse and the bottom nav takes over.

## Page patterns

- **Grid paper**: page heroes (`.hero`, `.topic-page-hero`) sit on a faint 32px grid.
- **Split section** (`.split`): heading block on the left, content on the right. Stacks below 1080px.
- **Impact numbers** (`.stats`): four tinted blocks (blush, sky, sage, butter) with big bold figures. Only use real figures from the project (sources in `data/rights_sources.csv`, organizations on the Resources page).
- **Marquee** (`.marquee`): a sage strip under the home hero listing the topics and the six languages. It is `aria-hidden` because it repeats content, pauses on hover, and stands still under `prefers-reduced-motion`.
- **Topic tiles** (`.topic-tiles`, `.topic-tile`): 2x2 colored cards with a round arrow button.
- **Principles band** (`.section-midnight` with `.principles`): navy band with rounded raised cards and numbered stickers.
- **Org list** (`.row-list`): ruled rows inside one rounded white card, each with a burgundy dot.
- **Accordion** (`.accordion`, native `<details>`): separate rounded cards; the open one gets a navy border. The first item starts open.
- **Numbered steps** (`.step-list`): ruled rows with the number in a tinted circle.
- **Closing block** (`.close-inner`): centered butter block.
- No photos, testimonials, emoji or stickers that are not real content.

## QA before merging UI changes

Run the UI check after any visual change. It lists failures and fixes nothing.

1. One-time setup in `frontend/`: `npm i -D playwright && npx playwright install chromium`.
2. Start the dev server (`npm run dev`), then run `npm run qa:ui`. Point it at a preview with `BASE=https://... npm run qa:ui`.
3. Screenshots (1440px and 375px for every route) and `failures.txt` land in `frontend/qa-output/<label>/`, which git ignores.

What it checks:

- No sideways scroll at 375px on any route.
- axe-core WCAG 2.1 A and AA rules, including 4.5:1 text contrast, in light and dark mode.
- Every internal link resolves to a route, every `#anchor` has a target, `tel:` and `mailto:` links are well formed. External links are listed in `external.txt` for a manual check.
- The phone bottom nav reaches every page and no label is clipped.
- Forms: the deadline calculator rejects empty and invalid input with a visible message and accepts a valid one; chat consent blocks Continue until checked; an empty question cannot be sent; the ZIP field keeps digits only.
- Keyboard: the first Tab lands on the skip link, every focused element shows a focus ring, focus moves to `main` after a route change, Escape closes the speech settings popover.

Fix failures three at a time and re-run after each batch. Stop after three rounds and write down whatever is left.
