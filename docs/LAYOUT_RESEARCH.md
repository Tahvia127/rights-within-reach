# Layout research: width, line length and grid

This is the reasoning behind the layout rules in [DESIGN.md](../DESIGN.md#layout).

## What the research says

| Topic | Finding | Source |
|---|---|---|
| Line length | Body text reads best at 50 to 75 characters per line. | [Baymard Institute](https://baymard.com/blog/line-length-readability) |
| Line length, accessibility | WCAG 1.4.8 (AAA) asks for lines of no more than 80 characters, or 40 for Chinese, Japanese and Korean. | [W3C, Understanding 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation) |
| Page width | GOV.UK caps pages at 1020px and puts reading text in a two-thirds column so lines stay at about 75 characters or fewer. | [GOV.UK Design System, layout](https://design-system.service.gov.uk/styles/layout) |
| Container and gutters | The US Web Design System caps its container at 1024px. Its gutters are 16px on small screens and 32px from desktop up. | [USWDS layout grid](https://designsystem.digital.gov/utilities/layout-grid/) |
| Breakpoints | USWDS uses 320, 480, 640, 880, 1024, 1200 and 1400px. The two that matter most for switching layouts are tablet (640 to 880) and desktop (1024). | [USWDS layout grid](https://designsystem.digital.gov/utilities/layout-grid/) |
| Reflow | WCAG 1.4.10 (AA) requires content to fit a 320px-wide screen with no sideways scrolling. | [W3C, Understanding 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow) |

## What the audit of this site found

Every page was checked at 375, 768, 1024, 1440 and 1920px on 1 December 2026.

1. At 768px (portrait tablet), 10 of 11 pages scrolled sideways. The cause was the header: the phone layout switched off at 767px, but the full header needed about 780px.
2. On wide screens, the logo and the footer sat at the screen edge while the page content was centered in a 1152px column. At 1920px they were 360px apart.
3. Legal pages (About, Privacy, Terms and the others) centered a narrow column, so their left edge was 240px to the right of every other page at 1440px.
4. Sizes jumped at one breakpoint: the home headline went from 48px straight to 72px at 768px, and section spacing from 64px to 96px.
5. Line length was already fine: the longest body text measured 59 to 76 characters, inside the 80-character limit.

## What changed

- **One container, one set of edges.** A single `--page-x` padding lines up the header, every section and the footer on the same 1152px column. Content, logo and footer now share a left edge on every page and every width.
- **Reading column on the left.** Legal pages keep their 42rem reading column (about 60 to 70 characters) but align it to the container's left edge, the way GOV.UK uses its two-thirds column, instead of floating it in the middle.
- **Fluid gutter and spacing.** The side gutter grows from 16px on phones to 40px on laptops, and section spacing from 64px to 96px, smoothly, with no jumps.
- **Fluid headline sizes.** Display, h1, h2 and the big numbers scale smoothly between their phone and desktop sizes.
- **Breakpoints at 768 and 1024.** The phone layout ends at 767px; the two-column layouts start at 1024px (was 1080). Between them, the header tightens so it fits at 768px.
- **Check widened.** `npm run qa:ui` now also fails on sideways scrolling at 768, 1024 and 1920px, so this cannot slip back in.

The chat page stays a centered 50rem column on purpose: it is a conversation, not a document, and centering keeps both sides of the conversation in view.
