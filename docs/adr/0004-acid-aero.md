# ADR 0004 — Acid Aero: a print layer over the Swiss Index

- Status: accepted
- Date: 2026-12-10
- Amends: ADR 0003 (colour)

## Context

ADR 0003 set a quiet Swiss frame: achromatic, one Klein-blue accent, no texture. Two later asks
pushed it toward print. The first was to bring more print into the design. That gave the
`[print]` button, the A4 paper edition, crop marks, folios and the colophon. The second was a
magazine register with Riso grain, very large type and a contemporary neon green, in the spirit
of 2000s "Frutiger Aero" gloss. These were offered as ideas, not mandates, and the earlier
"no Riso texture" ruling was lifted.

The frame itself is still right. The index, the grid and the diagrams stay as they are. What
changes is the ink.

## Decision

The site is set as an issue of a magazine, printed in black plus one fluorescent spot ink.

- **Spot ink.** `acid` (`oklch(0.91 0.235 127)`) is a neon green. It is too light to carry text on
  paper, so it is only ever a fill under black type (`on-acid`): stickers, badges, the row wipe and
  overprints. `accent` is its text-safe shade on light (`oklch(0.47 0.16 140)`) and the ink itself
  on dark, so links and focus stay at AA. Klein blue is retired. The diagrams' `fail` red still
  never doubles as "selected".
- **Overprint.** `riso-overprint` prints a heading twice: black, then a second pass in acid, offset
  and blended (`--ink-blend`: multiply on paper, screen on dark). The second pass is generated
  content (`content: attr(data-ink) / ''`), so assistive tech announces the heading once. An e2e
  test asserts this.
- **Texture.** A fixed `body::after` grain layer and a speckle `mask-image` on spot-ink type, both
  inline SVG noise as `data:` URIs, so `img-src` covers them. The grain is faint enough not to move
  contrast. It is dropped under `prefers-contrast: more` and in print.
- **Big type.** The home page is the cover. It carries an issue strip with the build sha, a
  full-width condensed masthead, cover lines for the first three projects, a gloss sticker with the
  counts and a decorative barcode of the sha. "CONTENTS" introduces the index. Each case study
  carries its catalogue number as a giant acid numeral. That numeral is generated content, so it
  is decorative to axe and to screen readers; the readable "No. 01 / 07" sits above it.
- **Aero.** `aero-gloss` (a glossy pill with a highlight) and `aero-orb` (glass spheres) belong to
  the cover and the badges only. Orbs sit behind the text (`isolate` plus `-z-10`) and float only
  when motion is allowed.
- **Register, not marks.** The magazine reference is a register: density, numerals, overprint and
  rotated stickers. Bungie's Marathon marks, logos and iconography are not reproduced.
- **Paper.** In print, the canvas turns white, bands turn light with rules, the grain and packets
  are hidden, and spacing tightens (`--spacing: 0.17rem`). The overprints still print in colour.
  Sort controls print as plain header text, because Chromium drops form controls from a `<thead>`
  it repeats on later pages.

## Addendum: the mark (2026-12-10)

The RelleSoft mark keeps the owner's bitmap RS (2026-10-24) and its isometric extrusion, now
generated from one typed module (`src/lib/brand`) instead of stacked copies, and painted as true
prisms. **Mark Mono** is the primary: one ink, a solid face, the extrusion hatched along its
depth axis, in `currentColor` so the same file prints black on paper and paper under a dark
colour scheme. The two-ink acid and the aero renderings stay in `static/brand` for colour work.
The favicon is the bitmap itself, flat, because isometric cells fall below a pixel at tab size.
`pnpm brand` regenerates the set, and a test fails if `static/` drifts from the generator.

## Consequences

- One spot ink keeps the system to two decisions: black type, and acid as fill. A second ink
  (a fluorescent pink was tried) waits until something needs it.
- Spot-ink type relies on `mix-blend-mode` and `mask-image`. Where either is unsupported, the
  heading simply prints once in black.
- The masthead and numeral are the largest paint on their pages. They are text, not images, so
  they cost fonts that are already loaded and no extra requests.
