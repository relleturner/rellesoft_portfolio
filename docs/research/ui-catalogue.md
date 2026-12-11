# UI catalogue research: five visual directions for the portfolio

Research date: 2026-12-10. Source: [Danil0v3s/ui-catalogue](https://github.com/Danil0v3s/ui-catalogue) at commit `37206dff` (2026-12-01).

This document surveys the catalogue and proposes five visual directions for the new portfolio that
will replace the apex of rellesoft.com. The work the site has to present is backend systems, MCP
servers, generative-art render pipelines and homelab infrastructure. The stack is SvelteKit 3 with
Svelte 5, Tailwind v4 using CSS-first `@theme` tokens, deployed as a mostly prerendered Cloudflare
Worker.

The brief asks for a **clean break** from the previous house style. None of the directions below
uses risograph print texture, alchemical glyphs, eclipse or occult imagery, or a dark
military/tactical HUD look. Where a catalogue pattern drifts toward one of those, it is flagged.

> **Attribution.** None of the work cited here belongs to the catalogue or to this project. Every
> design belongs to its creator. Each reference below gives the catalogue design id, title, creator
> name and the public source URL from the catalogue data. Where the catalogue lists no creator, the
> site itself is credited. References are for patterns to learn from, not layouts to copy. No
> catalogue images are stored in this repository.

## Contents

1. [Method](#1-method)
2. [Quantitative findings](#2-quantitative-findings)
3. [Design languages observed](#3-design-languages-observed)
4. [The five directions](#4-the-five-directions)
   - [A. Field Manual](#a-field-manual)
   - [B. Swiss Index](#b-swiss-index)
   - [C. Workbench](#c-workbench)
   - [D. Live Systems](#d-live-systems)
   - [E. Plotter Studio](#e-plotter-studio)
5. [Side-by-side comparison](#5-side-by-side-comparison)
6. [Patterns to avoid and patterns that last](#6-patterns-to-avoid-and-patterns-that-last)
7. [Implementation notes for this stack](#7-implementation-notes-for-this-stack)
8. [Limits of this research](#8-limits-of-this-research)
9. [Appendix: reference index](#9-appendix-reference-index)

---

## 1. Method

- **Corpus.** 5,627 designs: 2,129 Sites, 1,644 UI Elements, 520 Motion, 566 Graphic, 469 Apps &
  Screenshots and 299 Ads. 4,480 are videos and 1,147 are images. `data/stats.json` lists 459 tags.
  The repository was cloned without video files, and only the poster stills that were needed were
  fetched.
- **Quantitative pass.** Scripts read `data/designs.jsonl` and counted tag frequency, lift and
  pair/triple co-occurrence, plus the light/dark split. The **portfolio set** is every design in
  `Sites / Portfolio` plus every design tagged `Portfolio`, `Personal`, `Case study` or
  `Portfolio grid`: **600 designs**. A **developer-flavoured subset** of 169 designs is the portfolio
  set filtered to `Developer tools`, `Monospace`, `Techy`, `Ascii`, `Dithering`, `Open source` or
  `Documentation`, or with engineer/developer/code/terminal/software in the title or description.
- **Qualitative pass.** About **225 poster stills** were examined in labelled contact sheets, and the
  key references were then viewed one at a time at full poster size. They covered:
  - portfolio and personal sites;
  - agency and studio sites;
  - developer tool and documentation sites;
  - editorial, Swiss, brutalist, typographic, ASCII, dithering and generative tags;
  - UI elements relevant to a portfolio: navigation, page transitions, text effects, scroll effects,
    lists and tables, timelines, command menus, 404 pages, footers and charts;
  - Motion items in abstract/generative, kinetic typography and data visualisation.
- **Synthesis.** The observations were grouped into 13 recurring design languages (§3). Five clean-break
  directions were derived from them (§4). Each direction's colour tokens were checked for WCAG
  contrast with an OKLCH-to-sRGB conversion script.

## 2. Quantitative findings

### 2.1 Light or dark

| Slice                                |     n |  Light mode |   Dark mode |
| ------------------------------------ | ----: | ----------: | ----------: |
| All designs                          | 5,627 | 2,928 (52%) | 1,741 (31%) |
| Sites                                | 2,129 | 1,391 (65%) |   768 (36%) |
| Portfolio set                        |   600 |   370 (62%) |   170 (28%) |
| Sites / Portfolio category only      |   284 |   213 (75%) |    83 (29%) |
| Sites / Developer Tools and Docs     |   134 |    74 (55%) |    61 (46%) |
| Developer-flavoured portfolio subset |   169 |    92 (54%) |    55 (33%) |

Personal portfolios lean **light** by about 2.6 to 1. Developer-tool sites are the most dark-leaning
web category, at nearly even. An engineer's portfolio that goes light is in line with the genre's
majority, and it also stands apart from the dev-tool category it borrows content patterns from.

### 2.2 What sets portfolios apart

Lift is a tag's share in the portfolio set divided by its share across all designs. The tags that
define the set (Case study, Portfolio grid, Personal, Portfolio) are trivially at about 9.4×. The
meaningful ones:

| Tag               | In portfolio set | Lift |
| ----------------- | ---------------: | ---: |
| Image gallery     |              122 | 4.9× |
| Social links      |               37 | 4.0× |
| About page        |               92 | 3.8× |
| Page transition   |              116 | 3.8× |
| Zoom transition   |               13 | 3.4× |
| Blog index        |               10 | 3.2× |
| Gallery page      |               38 | 2.8× |
| Cursor effect     |               44 | 2.3× |
| Dark light toggle |               31 | 2.3× |
| WebGL             |               54 | 2.3× |
| Whitespace heavy  |               23 | 2.2× |
| Condensed type    |               18 | 2.2× |
| Uppercase         |               41 | 1.8× |
| Timeline          |               20 | 1.6× |
| Editorial         |               26 | 1.6× |

### 2.3 Motion vocabulary, portfolio set compared with all Sites

| Motion tag        | Portfolio set | All Sites |
| ----------------- | ------------: | --------: |
| Micro interaction |           38% |       34% |
| Hover effect      |           36% |       34% |
| Scroll animation  |       **30%** |   **56%** |
| Page transition   |       **19%** |   **10%** |
| Interactive 3D    |           18% |       17% |
| WebGL             |            9% |        7% |
| Smooth scroll     |            8% |       11% |
| Drag interaction  |            8% |        4% |
| Cursor effect     |            7% |        4% |
| Reveal            |            5% |        8% |
| Physics           |            3% |        2% |
| Marquee           |            1% |        2% |
| Text scramble     |            1% |        1% |

Portfolios use **scroll-triggered animation about half as often** as landing pages do, and **page
transitions about twice as often**. Motion in good portfolios goes into moving between pieces of
work, not into choreographing a single long scroll.

### 2.4 Typography in the portfolio set

| Type tag       | Count | Share | Light / Dark |
| -------------- | ----: | ----: | -----------: |
| Serif          |   102 |   17% |      62 / 27 |
| Monospace      |    83 |   14% |      49 / 31 |
| Display type   |    81 |   14% |      26 / 30 |
| Oversized type |    48 |    8% |      29 / 16 |
| Uppercase      |    41 |    7% |            — |
| Typographic    |    24 |    4% |            — |
| Kinetic type   |    22 |    4% |            — |
| Condensed type |    18 |    3% |            — |

Serif type skews light, at a ratio of 2.3 to 1. Monospace is more evenly split, which matches
monospace's "terminal" associations on dark.

### 2.5 Recurring combinations (portfolio set, colour and platform tags removed)

- **Pairs:**
  - Hover effect + Scroll animation: 84
  - Design tools + Hover effect: 82
  - Art culture + Image gallery: 59
  - Hover effect + Image gallery: 59
  - Design tools + Mockups: 56
  - 3D render + Interactive 3D: 49
  - Hover effect + Page transition: 46
  - Interactive 3D + WebGL: 39
- **Triples:**
  - Design tools + Hover effect + Scroll animation: 31
  - Footer + Hover effect + Scroll animation: 28
  - Art culture + Hover effect + Image gallery: 28
  - 3D render + Interactive 3D + WebGL: 24
  - Image gallery + Page transition + Scroll animation: 20

### 2.6 What portfolios avoid

The SaaS and AI-marketing vocabulary is almost absent from portfolios:

| Tag           | Portfolio set | All designs | Note                                      |
| ------------- | ------------: | ----------: | ----------------------------------------- |
| Glow effect   |             6 |         397 | Dark-skewed overall: 224 dark vs 83 light |
| Glassmorphism |             3 |         172 |                                           |
| Gradient      |             6 |         206 |                                           |
| Bento grid    |             7 |          74 |                                           |
| Dithering     |            10 |         116 | 41 Sites, concentrated in AI/SaaS heroes  |
| Ascii         |             7 |          40 |                                           |

### 2.7 Gaps that are opportunities

- **Engineers are under-represented.** `Design tools` appears on 31% of the portfolio set, so most
  catalogued portfolios belong to product designers. Only 47 portfolio items (8%) carry
  `Developer tools`, and the developer-flavoured subset is 169 (28%).
- **The engineer's own vocabulary is rare in portfolios.** The catalogue has plenty of it elsewhere:
  - 134 developer-tool and docs sites;
  - 76 designs tagged `Docs page`;
  - 61 tagged `Command menu`;
  - 116 tagged `Timeline`;
  - 16 tagged `Changelog`;
  - 56 tagged `Data viz motion`;
  - 20 tagged `Wireframe`;
  - architecture-diagram motion pieces.

  Bringing those patterns into a personal portfolio is where the differentiation lies.

- **Saturated portfolio-specific tropes** (counts within the portfolio set):
  - 18 portfolios with an AI chat or assistant;
  - 18 with a 3D avatar or mascot;
  - 13 postage-stamp or stamp motifs;
  - lanyard/ID-badge heroes.

  Across Sites and UI Elements, titles and descriptions also mention:
  - floating pill or dock navigation: 88;
  - bento: 98;
  - "liquid glass": 33.

## 3. Design languages observed

These are the 13 recurring languages from the qualitative pass. Example ids are in the appendix.

1. **Quiet single column.** A narrow column of prose, a list of work with dates, small type and
   lots of air. This is the most common language among design engineers, for example Paul
   Stamatiou, Hamza Alabou, Saeed, Jakub Krehel and Paul Wong. It is elegant but generic by default.
2. **App shell / OS metaphor.** A persistent sidebar with sections and counts, or Finder-style
   Miller columns, or a desktop with a dock. Examples: Brian Lovin, Onur Şuyalçınkaya, Christian
   Reber, Ethan Chng, Che Wei Lee and Long OS.
3. **Statement sentence plus metadata.** One large grotesk sentence, often two-tone grey and black,
   above small mono metadata such as coordinates, "previously at" lists and timestamps. Examples:
   Ryo Lu, Rauno Freiberg, Studio Herrström and Bakken & Bæck.
4. **Editorial grid / Swiss index.** Visible column structure, label/value tables, `/01` numbering
   and an index-as-table. Examples: Georgi's grid studies, Studio Lathe, Dries Bos, ena.supply, Gil
   Huybrecht, Anton Drukarov and Mike I Creative Mints.
5. **Serif docs / book.** Italic serif headings, roman-numeral navigation, "On this page" rails,
   catalogue tables and runnable examples. Examples: cz's SF Interface docs, floguo, Kit Langton,
   David Aerne's RYBitten and Interfaces.
6. **Terminal / monospace.** Everything in mono, box-drawing frames and fake prompts. Examples:
   Joshua Guo, Jimmy Lee, Ghostty, Oxide and the Daytona docs. The dark variants drift toward the
   excluded HUD look.
7. **Generative / programmatic studio.** The output is the hero and the type stays quiet in the
   corners. Examples: Ezekiel Aquino, Glauber's SOIS, Zach Lieberman, Okazz, A. L. Crego and James
   Long's Paper Peel.
8. **Specimen / instrument sheet.** Hairline tables with field labels (SUBJECT / POSITION /
   INSTRUCTION) and parameter sliders that drive the artwork. Examples: Kushnir's Observatory, Jim
   Raptis's GT Mechanik specimen, Stripe Dot Dev's engraving boxes and the Office of Overview
   construction grid.
9. **Systems diagram / observability.** Isometric or orthogonal node diagrams with animated request
   paths and state tabs, trace waterfalls, fan-out graphs and service monitors. Examples: Elia,
   Harsh Singh, Yuri Gokoryan, Bruce Cao and Maxim Kuznetsov.
10. **Physical-object skeuomorphism.** Stamps, lanyards, cartridges, thermal printers, bookshelves
    and paper sheets. These are charming and very 2025.
11. **Immersive WebGL agency.** Full-bleed 3D, glass and refraction. Examples: Lusion, Claudio
    Guglieri and vgpu. This makes WebGL load-bearing, which this brief rules out.
12. **Poster-brutal wordmark.** A gigantic wordmark, one flat colour field and tiny mono link lists.
    Examples: Darkroom Engineering, Datalands, Area Technology and Duties.xyz.
13. **Micrographics, telemetry, dither and ASCII.** "FUEL / CERTIFIED FOR FLIGHT OPERATIONS",
    `NODE_05`, dithered planets and ASCII particle hands. These are either excluded by the brief
    (HUD) or saturated (the AI-SaaS hero look).

How the directions draw on these: **A** comes from 5 and 1, **B** from 4 and 3, **C** from 2,
**D** from 9, and **E** from 7 and 8. Languages 10 to 13 inform §6.

---

## 4. The five directions

The five differ on layout system, type strategy, motion philosophy and density, not just colour.
Each section ends with references and risks.

Contrast ratios quoted for colour tokens are WCAG 2.x ratios computed from the OKLCH values. The
`border` tokens are decorative hairlines. Interactive control outlines must use `border-strong`,
which is at least 3:1 under WCAG 1.4.11.

### A. Field Manual

**Thesis.** The portfolio is written as a technical manual, one where someone has cared about the
typesetting. Backend systems, MCP servers and pipelines are understood by reading: protocols,
failure modes, trade-offs. This direction makes reading the primary experience:

- every project is a numbered chapter;
- every claim can carry a sidenote;
- code and CLI examples can be **run inline**, for example a replayed MCP session transcript or a
  pipeline invocation;
- the site gets a changelog instead of a hero animation.

It suits an engineer whose evidence is prose and artefacts more than screenshots. It is the
lowest-motion and most durable of the five.

**Type pairing.** All OFL and self-hostable via Fontsource.

- **Newsreader** (variable, optical size 6–72, weights 200–800, with italics) for body and display.
  Use display optical sizes for headings and italic for chapter titles, in the manner of cz's
  "_AreaChart_".
- **Inter** (variable) at 500/600 for small labels, navigation and table headers: uppercase, +0.06em
  tracking, 12–13 px.
- **JetBrains Mono** (variable) at 400/600 for code, CLI transcripts and inline identifiers.
- Fallback serif if Newsreader feels too newsy: **Source Serif 4**, also with an optical-size axis.

**Colour tokens (OKLCH).** Light, warm paper, is the default. Dark is "reading lamp".

| Token           | Light                   | Dark                    | Contrast on bg |
| --------------- | ----------------------- | ----------------------- | -------------- |
| `bg`            | `oklch(0.975 0.008 85)` | `oklch(0.195 0.010 70)` | —              |
| `surface`       | `oklch(0.952 0.012 85)` | `oklch(0.235 0.012 70)` | —              |
| `text`          | `oklch(0.24 0.015 60)`  | `oklch(0.925 0.010 85)` | 15.3 / 14.7    |
| `muted`         | `oklch(0.50 0.015 70)`  | `oklch(0.72 0.012 80)`  | 5.6 / 7.4      |
| `accent`        | `oklch(0.46 0.13 262)`  | `oklch(0.78 0.10 255)`  | 6.8 / 9.2      |
| `border`        | `oklch(0.87 0.012 80)`  | `oklch(0.33 0.010 70)`  | decorative     |
| `border-strong` | `oklch(0.62 0.012 80)`  | `oklch(0.50 0.010 70)`  | 3.4 / 3.1      |

The accent is a blue-black "fountain-pen ink", used only for links, the active TOC item and
sidenote markers.

**Grid and spacing.**

- 4 px base unit. Vertical rhythm comes from the body line: 19 px / 1.6 ≈ 30 px, so spacing uses
  multiples of 0.5 line (15 px).
- Desktop uses three zones: `[nav 13rem] [text 36–38rem, about 66ch] [margin 15rem]`. The margin
  column holds sidenotes, figure captions and the chapter's metadata block.
- Below about 1100 px, sidenotes collapse to inline `<details>` disclosures after the paragraph that
  references them. Below 720 px the TOC becomes a top "Contents" disclosure.

**Layouts.**

- **Home: a title page.**
  - Name, a one-paragraph abstract and a "Contents" list in which chapters are projects with roman
    numerals and one-line summaries.
  - Below it, a "Revision history": a dated changelog of the site and of projects, generated from
    content front matter.
- **Work index: the table of contents.**
  - Chapter number, title, domain (backend · MCP · render · homelab), year and reading time.
  - Grouped by Part (I. Systems, II. Tools, III. Images, IV. Infrastructure).
- **Case study: a chapter.**
  - Chapter opener: number, italic title and a dictionary-style definition line, as in cz's docs.
  - Body text with numbered figures ("Fig. 3.2") and sidenotes.
  - A runnable "Example" block, either a terminal emulator replaying a real session or an embedded
    output from the pipeline.
  - A sticky "On this page" rail with a scrollspy.
  - Footnotes and a "Revision" stamp.

**Signature interactions and motion.**

- **Marginalia link.** Hovering or focusing a superscript reference highlights its sidenote and
  draws a 1 px hairline connector, as SVG, between the two. The connector appears in 120 ms with no
  movement.
- **Run the example.** A CLI or MCP transcript block plays back line by line at a human-readable
  pace, with Pause/Step controls. This comes from Kit Langton's interactive CLI docs.
- **Scrollspy rail.** The active section indicator snaps, rather than sliding, as sections pass. This
  comes from Jerry's case-study scrollspy and victor's floating TOC.
- **Page transitions.** A cross-document View Transition crossfades the text column only, in 160 ms,
  while the rail and nav persist.
- **Motion budget.** No scroll-triggered entrance animations at all. In this direction stillness is
  the signal of quality.
- **Reduced motion.** Transcript playback renders all lines immediately with a "Replay" option. View
  transitions are disabled. Connectors and highlights still appear, because they are state, not
  motion.

**References.**

| Id                           | Title                                               | Creator        | Source                                                  | What to take                                                                                                                                      |
| ---------------------------- | --------------------------------------------------- | -------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01M4WWEGEPWCH3D9X4GX0F7NEF` | Editorial Documentation for Chart Component System  | cz             | <https://x.com/wherescz/status/2098933026101096640>     | Roman-numeral left nav, italic serif entry titles with a dictionary-definition line, "On this page" rail: documentation as editorial              |
| `01M50Q6D3YWS26RRFQNQV2T9Z4` | Open Book Personal Notes Reader                     | floguo         | <https://x.com/floguo/status/1993203708042395900>       | Notes index presented as a book spread with dated entries and a bookmark ribbon. Take the index/spread logic, not the paper-object skeuomorphism. |
| `01M47YK0VCF74EF9P3EAB52RTJ` | OpenCode Reloaded                                   | Kit Langton    | <https://x.com/kitlangton/status/2102282180122841438>   | A technical essay set in serif at a narrow measure, with mono only for identifiers and key caps. Skip the scrambled title.                        |
| `01M50P8YTGP837NJ2766V0N4G6` | Interactive CLI Documentation and Terminal Emulator | Kit Langton    | <https://x.com/kitlangton/status/1993400694351790346>   | Runnable terminal blocks embedded in docs: the model for "Run the example" on MCP and CLI projects                                                |
| `01M4X5DDRH63GQCHJBRTYPP97V` | Case Study Scrollspy Navigation Indicator           | Jerry          | <https://x.com/JerryDizs/status/2092359439793705232>    | A case study as a document with a sticky section list and active marker                                                                           |
| `01M4RTRHEVKZ699B83BEMC59HE` | Paul Stamatiou                                      | Paul Stamatiou | <https://paulstamatiou.com/>                            | A warm off-white page, serif voice and post list with counts: proof that "quiet" can carry a personal site                                        |
| `01M50VABPWHED9PERRNVB7Q1ZK` | RYBitten Gamut Presets Color Library                | David Aerne    | <https://x.com/meodai/status/1985264109613351065>       | A two-column catalogue table (item · year — author) in hairline cells: a model for the Contents and bibliography tables                           |
| `01M4ZMDP3MNPS40Z1FTGG1VCVG` | Floating Table of Contents Blog Interaction         | victor         | <https://x.com/victorwill__/status/2004876257457295558> | On narrow screens, a TOC that collapses into a small floating progress pill                                                                       |

**Risks and what would make it generic.**

- It is close to language 1, "quiet single column", the genre's default. Without real sidenotes, a
  changelog and runnable examples it becomes yet another minimal blog.
- It demands writing. Thin case studies look worse in this direction than in any other.
- Overused serifs would date it immediately: Instrument Serif, Fraunces with heavy "wonk", or
  Playfair. Avoid them.
- Warm paper tones can slide toward the old print-texture look if any grain is added. Keep the
  background flat.

---

### B. Swiss Index

**Thesis.** The portfolio is an **index**: a typeset, sortable table of everything built, on a
12-column grid that is visible and treated as part of the identity. Systems people think in schemas.
This direction turns the body of work into a schema (No. / Year / Project / Domain / Stack / Status)
and lets the grid show through like the overlays in a print designer's working file. It has a
confident international-style voice with **one** signal colour, oversized numerals and hairline
rules, and almost no imagery until you open a project.

**Type pairing.**

- **Archivo** (variable, width 62–125, weights 100–900) for everything set large:
  - headlines at about 105 width, weight 500–600;
  - giant numerals at width 62–75, weight 700, to get condensed figures without a second family;
  - body at width 100, weight 400.
- **Martian Mono** (variable, width 75–112.5, weights 100–800) for metadata, table cells and
  labels. Use width 87.5 and weight 400 for density.
- Alternatives if Archivo feels too grotesque: Inter Tight for a neutral Helvetica feel, or
  Schibsted Grotesk.

**Colour tokens (OKLCH).** Light is the default, with full-bleed **inverse sections** rather than a
separate dark theme.

| Token           | Light                  | Inverse section       | Contrast on bg           |
| --------------- | ---------------------- | --------------------- | ------------------------ |
| `bg`            | `oklch(0.985 0 0)`     | `oklch(0.17 0 0)`     | —                        |
| `surface`       | `oklch(0.955 0 0)`     | `oklch(0.22 0 0)`     | —                        |
| `text`          | `oklch(0.17 0 0)`      | `oklch(0.97 0 0)`     | 18.3 / 17.5              |
| `muted`         | `oklch(0.47 0 0)`      | `oklch(0.72 0 0)`     | 6.5 / 7.7                |
| `accent`        | `oklch(0.56 0.215 29)` | `oklch(0.68 0.20 29)` | 5.0 / 6.1                |
| `rule`          | `oklch(0.17 0 0)`      | `oklch(0.97 0 0)`     | full-contrast 1 px rules |
| `border`        | `oklch(0.88 0 0)`      | `oklch(0.30 0 0)`     | decorative               |
| `border-strong` | `oklch(0.62 0 0)`      | `oklch(0.50 0 0)`     | 3.5 / ≥3                 |

The accent is a signal red. A Klein-blue alternative is `oklch(0.48 0.25 265)`. It is used for
exactly four things: the current or hovered row, focus rings, status "live" and the grid overlay
lines. The palette is otherwise strictly achromatic.

**Grid and spacing.**

- 8 px base. A 12-column grid with 24 px gutters and 40 px outer margins on desktop, 6 columns on
  tablet and 4 columns with 16 px gutters on mobile.
- Type scale is a major third (1.25) for text, then a jump to fluid display numerals of
  `clamp(6rem, 18vw, 16rem)`.
- The grid is drawn by an overlay of 12 red hairline columns at 8% opacity. Press `G` to toggle it,
  and a small `[grid]` button does the same. This comes from Georgi's grid-breakdown studies.

**Layouts.**

- **Home.**
  - A statement sentence across columns 1–9 in Archivo at about 4 rem, two-tone text with the muted
    clauses in grey, in the manner of Ryo Lu and Studio Herrström.
  - A metadata block in columns 10–12 in Martian Mono: location, "currently", "previously",
    "uptime of this site".
  - Below that, the **Index**: a full-width table of every project, sortable by year or domain, with
    the row number set as a large numeral in the left margin.
- **Work index.**
  - The same table at full length, filterable by domain chips.
  - Hovering a row shows a single thumbnail in a **fixed slot**, columns 10–12, instead of a
    cursor-following image.
  - An inverse section closes the page with counts by domain set as giant numerals.
- **Case study.**
  - Opens with a label/value header table (Role · Year · Stack · Scale · Status · Repo), as in Anton
    Drukarov's and Georgi's case-study openers.
  - Numbered sections `/01`–`/06` (Problem / Constraints / Architecture / Build / Result / Next).
  - Figures span exact column ranges, captions sit in mono in the outer columns, and one inverse
    "numbers" band carries the key metrics.

**Signature interactions and motion.**

- **Snap, don't float.** All motion is 120–200 ms with `steps()` or a sharp ease-out, such as
  `cubic-bezier(0.2, 0, 0, 1)`. There are no springs.
- **Row wipe.** On a hovered or focused row, the accent background wipes left to right with
  `clip-path` over 140 ms.
- **Sorting as motion.** When the table is re-sorted, rows reorder with a View Transition per row
  (`view-transition-name: row-<slug>`). This is the one "show-off" moment and it is honest, because
  it visualises a data operation.
- **Numerals.** The counts in the inverse band tick in on first view with `steps(12)`, using tabular
  figures so the layout does not shift.
- **Reduced motion.** Wipes become an instant fill, re-sorting is instant and numerals render final.
  The grid overlay toggle is unaffected because it is a user-invoked state.

**References.**

| Id                           | Title                                          | Creator                          | Source                                                   | What to take                                                                                                                     |
| ---------------------------- | ---------------------------------------------- | -------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `01M4WSZ1A7QHT70XKVZ5E4VVPX` | Agency Website Layout with Grid Breakdown      | Georgi                           | <https://x.com/GotinGeorgiG/status/2101271584791269859>  | Visible column overlays as a presentational layer: the grid as identity, toggled rather than permanent                           |
| `01M4GHVJS5CJ27YX5XR62G6VHG` | Studio Lathe                                   | Studio Lathe (no creator listed) | <https://studiolathe.com/>                               | A three-column index-as-table (client · discipline chips · information) on warm white, with contact details as a table row       |
| `01M4GH6EAT48JWKYRTHGMC6GYR` | Dries Bros                                     | Dries Bos (no creator listed)    | <https://www.driesbos.com/>                              | Year / client / studio / type rows with arrow affordances: a work list as data. Use the table logic, not the dark wireframe box. |
| `01M50ZNJXVQZJ34XXFY0T0JQQ5` | Minimalist Studio Case Study with Grid Overlay | Anton Drukarov                   | <https://x.com/AntonDrukarov/status/1989055473472114902> | A case-study opener: one big title and a label/value block (Services, Overview) on the grid                                      |
| `01M4ZZG3C63228SCCZ7YDZBRBX` | Street Style Fashion Editorial Case Study      | Georgi                           | <https://x.com/GotinGeorgiG/status/1995915628562051112>  | `/01` index numbering plus a right-hand project-info table (Services / Client / Category / Duration)                             |
| `01M4ZVWD6A70CDXXKP4J9PKFQF` | Data Frame Research Framework Mobile Web       | Mike I Creative Mints            | <https://x.com/creativemints/status/2000973882950303975> | Condensed caps titles with isometric line drawings in panels: Swiss applied to technical/research content                        |
| `01M4RRNQGNWAH2GXB6WG7351YM` | Ryo Lu                                         | Ryo Lu                           | <https://ryo.lu/>                                        | A huge two-tone statement sentence over small mono metadata (coordinates, "last seen", "previously at")                          |
| `01M4S2024N0J1N9NT4D7K62Q0Y` | Yihui Hu                                       | Yihui Hu                         | <https://www.yihui.work/>                                | Dense mono index columns with years: high information density as a feature                                                       |

**Risks and what would make it generic.**

- Swiss minimalism is the default of the agency world. Without the **data** (a real, sortable index
  with honest status and stack columns) it becomes a template.
- A permanently visible grid is a gimmick. Keep it toggleable and default-off after the first visit.
- Oversized cropped names at the bottom of the page are a dated 2024 move. Don't do it here.
- Tables on mobile need a deliberate card fallback. Do not rely on horizontal scrolling.

---

### C. Workbench

**Thesis.** The site **is a tool**: a small, keyboard-first workspace with panes, a command palette,
a file tree and a log. For someone who builds MCP servers and developer tooling, the strongest proof
is a site that behaves like well-made software:

- it opens fast;
- it navigates by keyboard;
- every view is a URL;
- the "about" section reads like a `uses` page.

This is the dense, app-like option and the only one that defaults to dark, but it is a **neutral
graphite** workspace: no phosphor green, no scanlines and no telemetry chrome.

**Type pairing.**

- **Recursive** (variable, with MONO 0–1, CASL 0–1, weights 300–1000 and slant axes) is used as a
  single family:
  - Sans Linear (MONO 0, CASL 0) for UI and prose;
  - Mono Linear (MONO 1) for paths, keys, metadata and code;
  - a touch of CASL (0.3–0.5) for the name and section titles only.

  One family keeps the app feel coherent and is a single variable file.

- Alternative: **Geist + Geist Mono** (OFL). It is safe but now strongly associated with Vercel-style
  dev marketing.

**Colour tokens (OKLCH).** Dark graphite is the default. Light is a true peer, toggled with `t` or
the palette.

| Token           | Dark                     | Light                    | Contrast on bg |
| --------------- | ------------------------ | ------------------------ | -------------- |
| `bg`            | `oklch(0.205 0.006 255)` | `oklch(0.985 0.002 255)` | —              |
| `surface`       | `oklch(0.245 0.007 255)` | `oklch(0.962 0.003 255)` | —              |
| `surface-2`     | `oklch(0.285 0.008 255)` | `oklch(0.935 0.004 255)` | —              |
| `text`          | `oklch(0.93 0.004 255)`  | `oklch(0.22 0.006 255)`  | 14.6 / 16.6    |
| `muted`         | `oklch(0.70 0.010 255)`  | `oklch(0.51 0.010 255)`  | 6.7 / 5.5      |
| `accent`        | `oklch(0.74 0.12 245)`   | `oklch(0.52 0.17 255)`   | 7.9 / 5.4      |
| `border`        | `oklch(0.33 0.008 255)`  | `oklch(0.89 0.004 255)`  | decorative     |
| `border-strong` | `oklch(0.52 0.010 255)`  | `oklch(0.64 0.008 255)`  | 3.3 / 3.2      |

The accent is "selection blue", used for the selection, focused pane and palette highlight. Status
dots use the same hues as direction D, at small sizes only.

**Grid and spacing.**

- 4 px base. UI type is 13–14 px with 20 px line height. Rows are 32 px, and pane headers 40 px.
- Desktop uses three resizable panes, in the manner of Miller columns:
  `[sections 15rem] [items 20–24rem] [detail flex]`. Pane widths persist in `localStorage`.
- Tablet has two panes. Mobile has one pane per route with a back affordance and a bottom
  palette button.
- Every pane state is a real, prerendered route (`/work/render-pipeline`), so the "app" degrades to
  plain linked pages without JS.

**Layouts.**

- **Home: the workspace.**
  - "Pinned" projects.
  - "Recent", a git-log-style activity list built at build time from content dates or real commits.
  - "Status", the homelab services' last-known state: static at build time, optionally refreshed at
    the edge.
  - A one-line hint: `⌘K to jump anywhere`.
- **Work index.**
  - The items pane, with a list/grid toggle (dense rows ↔ thumbnail grid) that morphs via View
    Transitions.
  - Filters for domain and year.
- **Case study.**
  - The detail pane becomes a document with tabs: _Overview_ · _Architecture_ · _Log_ · _Files_.
  - _Files_ is a browsable file tree of the project's structure. _Log_ is a dated decision history
    with a "rewind" interaction.
- **About.** A `uses`-style page grouped as Tooling / Languages / Homelab / Currently, in the manner
  of Noah's developer uses page.

**Signature interactions and motion.**

- **Command palette.**
  - `⌘K` or `/` opens it, with fuzzy search across projects, posts, headings and actions (toggle
    theme, copy email, view source).
  - It scales from 0.98 to 1 and fades in over 120 ms.
  - Results are grouped, with keyboard hints on the right.
- **Keyboard grammar.** `j`/`k` move, `enter` opens, `esc` goes up a pane and `g h` goes home. A `?`
  overlay lists the shortcuts.
- **Pane motion.** The opening pane slides 12 px and fades over 180 ms with
  `cubic-bezier(0.2, 0, 0, 1)`. There is no parallax and no spring overshoot.
- **List/grid morph** uses shared-element View Transitions, as in Osmo Supply's list/grid toggle.
- **Reduced motion.** Pane changes and palette open are instant, and View Transitions are disabled.
  Focus management is unchanged, because keyboard flow is the interaction rather than the animation.

**References.**

| Id                           | Title                                          | Creator             | Source                                                   | What to take                                                                                             |
| ---------------------------- | ---------------------------------------------- | ------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `01M4WYW0GG3ASZYNPA6F3F2BPF` | Multi-Column Personal Portfolio Website        | Che Wei (Jacky) Lee | <https://x.com/cheweileee/status/2098276399723221354>    | Miller-column portfolio (bio/nav · projects · workbench notes) with resizable columns                    |
| `01M4QVEQCKS46TM41MPAD7S29E` | Brian Lovin                                    | Brian Lovin         | <https://brianlovin.com/>                                | A persistent app-shell sidebar with sections, bookmarks and projects: a personal site as an app          |
| `01M4RH7C36XPRZRE1CT7Q3Q33K` | Onur Şuyalçınkaya                              | Onur Şuyalçınkaya   | <https://onur.dev/>                                      | Sidebar with section counts, and writing as a year/date/title/views table                                |
| `01M50M5BGDDW4ECMQW071TNY3H` | Command Palette and Universal Search Modal     | Oğuz Yağız Kara     | <https://x.com/oguzyagizkara/status/1994319182775673085> | Grouped results, preview pane and footer key hints: the palette anatomy                                  |
| `01M50A7H35114KQX3GZPZHBWWY` | Animated File Tree Sidebar Component           | Joel                | <https://x.com/joelbqz/status/1998801355675455842>       | A quiet expanding file tree: the _Files_ tab of a case study                                             |
| `01M63ZY7E7N44PD514Z1T8P0RJ` | Interactive List and Grid View Toggle          | Osmo Supply         | <https://www.instagram.com/p/DfCYZrpgY3_/>               | A list ↔ grid morph that keeps the metadata columns                                                      |
| `01M4YV87NB07HCJMRYJTXQPWGD` | Minimal Developer Uses Page with Link Previews | Noah                | <https://x.com/itsnoahd/status/2025951246696231407>      | A grouped `uses` list (Tooling / Languages / AI of choice) with a live counter: the About page as config |
| `01M4Z0ZAGZWCP8F5TB8XMC3RVK` | Timeline Version History Rewind Interaction    | erik                | <https://x.com/flowstated/status/2019882228512354729>    | A dated task/decision list with a rewind affordance: the _Log_ tab                                       |

**Risks and what would make it generic.**

- It can read as a Notion, Linear or Raycast clone, or as a "my portfolio is an OS" gimmick. Long OS
  and iOS-home-screen portfolios are already in the catalogue. Keep it a **workbench**, not a fake
  desktop: no windows, no dock, no wallpaper.
- Hidden navigation hurts first-time visitors. The palette must be an accelerator; visible links
  must still exist.
- Dense 13 px UI type can be fatiguing for long case studies. Switch the detail pane to 16–17 px
  reading type.
- If the dark theme ever picks up green mono, scanlines or bracketed labels, it has drifted into the
  excluded HUD look.

---

### D. Live Systems

**Thesis.** Every project is told through **an interactive diagram of the system itself**:

- request paths animate along edges;
- state tabs switch between _Healthy · Degraded · Failover · Recover_;
- a trace waterfall shows where the time went;
- numbers come from real runs.

The home page is a map of the whole practice, with services, MCP servers, the render pipeline and
the homelab as nodes, and clicking a node opens its case study. This is the most specific to the
work: it shows systems thinking rather than describing it. The visual language is light
"engineering drawing on cool paper", with isometric or orthogonal line work, not a dark operations
centre.

**Type pairing.**

- **IBM Plex Sans** at 400/500/600 for UI, prose and node labels. It has engineering-documentation
  heritage and a well-drawn italic.
- **IBM Plex Mono** at 400/500 for metrics, hostnames, latencies and code, with tabular figures
  (`font-variant-numeric: tabular-nums`) everywhere numbers update.
- Alternative: **Atkinson Hyperlegible Next + Atkinson Hyperlegible Mono** if legibility at small
  diagram sizes matters more than character.

**Colour tokens (OKLCH).** Light, cool paper, is the default. Dark is an optional "night drafting"
mode in navy ink, deliberately not black with green.

| Token                        | Light                    | Dark                     | Contrast on bg      |
| ---------------------------- | ------------------------ | ------------------------ | ------------------- |
| `bg`                         | `oklch(0.972 0.006 230)` | `oklch(0.215 0.018 252)` | —                   |
| `surface` (cards, nodes)     | `oklch(1 0 0)`           | `oklch(0.255 0.020 252)` | —                   |
| `text`                       | `oklch(0.25 0.020 250)`  | `oklch(0.93 0.008 240)`  | 14.8 / 14.3         |
| `muted`                      | `oklch(0.51 0.020 245)`  | `oklch(0.72 0.015 240)`  | 5.3 / 7.1           |
| `accent` (links, selected)   | `oklch(0.50 0.15 255)`   | `oklch(0.76 0.11 245)`   | 5.6 / 8.2           |
| `packet` (request in flight) | `oklch(0.66 0.17 50)`    | `oklch(0.76 0.15 55)`    | 3.1 / 7.8 (graphic) |
| `ok`                         | `oklch(0.58 0.14 155)`   | lighten +0.12 L          | 3.7 (graphic)       |
| `warn`                       | `oklch(0.63 0.13 70)`    | lighten +0.12 L          | 3.3 (graphic)       |
| `fail`                       | `oklch(0.57 0.20 25)`    | lighten +0.12 L          | 4.6                 |
| `border` / grid              | `oklch(0.88 0.010 240)`  | `oklch(0.35 0.020 250)`  | decorative          |
| `border-strong`              | `oklch(0.64 0.015 240)`  | `oklch(0.52 0.020 250)`  | 3.1 / 3.2           |

Status is **never colour-only**. Every state carries a text label and a glyph (●, ▲, ✕).

**Grid and spacing.**

- 8 px base. The page background carries a faint 24 px line grid, the "drafting canvas", like the
  quiet grid behind Zed's hero. Diagrams snap to it.
- Content column of 72 rem. Diagrams break out to 96 rem.
- Case-study prose sits at 40 rem, alternating with full-width diagram "plates".

**Layouts.**

- **Home: the system map.**
  - One SVG diagram of the whole practice, with nodes grouped by layer (Edge · Services · Tools/MCP
    · Render · Homelab).
  - A thin status strip above it: last deploy, build hash and the homelab's last-known state. These
    are generated at build time, with an optional Worker-side refresh.
  - Below the map, the same nodes as an accessible list. This is the no-JS and mobile rendering.
- **Work index: a topology list.** Projects are grouped by layer, each with a small "sparkline" of
  its own: a tiny diagram glyph or a latency/throughput micro-chart from real data.
- **Case study: a scenario player.**
  - A diagram with **state tabs** and a play/pause/step control, as in Elia's load-balancer flow.
  - A **trace waterfall** of one representative request, as in Harsh Singh's trace widget.
  - A "what happened" stats strip, as in Yuri Gokoryan's fan-out card: _190 calls · 14 never
    returned · 62 s held open_.
  - Then prose. Each architectural decision anchors to a highlighted region of the diagram.

**Signature interactions and motion.**

- **Packets.** Small dots travel along SVG paths, using `offset-path`, or `stroke-dashoffset` on
  dashed paths, at about one packet per 1.2 s per edge. They are the only perpetual motion, and only
  while the diagram is in view, via IntersectionObserver.
- **Scenario tabs.** Switching state retargets edge weights, node badges and the stats strip over
  300 ms. Labels update text, not just colour.
- **Hover a node.** Upstream and downstream edges highlight and the rest dims to 40%. This is the
  "blast radius" view.
- **Everything is pausable.** A global pause control persists in `localStorage`, which also meets
  WCAG 2.2.2 for auto-updating content.
- **Reduced motion.** No packets move. Edges show static arrowheads with numbered step badges, and a
  "Step" button advances the scenario manually. The trace waterfall renders complete.

**References.**

| Id                           | Title                                                     | Creator          | Source                                                  | What to take                                                                                                                                                                  |
| ---------------------------- | --------------------------------------------------------- | ---------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01M4WR8D4EJA87JY5GCQ2HQ8XX` | Isometric Load Balancer Architecture Flow                 | Elia             | <https://x.com/eliakuratli/status/2103255936500748496>  | **The anchor reference.** Light isometric nodes, dotted request paths, region health labels and scenario tabs (Balanced / Degrade / Fail over / Recover) with a pause control |
| `01M5NYYDTZK2YZXV3FSTBE3X7A` | AI Agent Trace Waterfall Timeline Widget                  | Harsh Singh      | <https://x.com/haaarshsingh/status/2113295780450587049> | A stats header (duration · cost · tokens · calls · errors) over nested steps with Gantt bars: how to show a request or agent run                                              |
| `01M4WTP4FW5QP6YM5CK2CMD38V` | AI Agent Fan Out Observability Card                       | Yuri Gokoryan    | <https://x.com/yurygok/status/2097246659461677484>      | A radial call-graph and a plain-language headline ("One request became a hundred and ninety calls") with three numbers                                                        |
| `01M4QQAZYEXCVENJXQDQR8D6MZ` | Andrew Trousdale                                          | Andrew Trousdale | <https://andrewtrousdale.com/>                          | A personal site navigated as a sparse node graph of interests on off-white: the home-map idea in its gentlest form                                                            |
| `01M4S21JAVSF8JXQ1KMPFB39EX` | Zed                                                       | Zed              | <https://zed.dev/>                                      | A faint drafting grid behind a light hero with hairline section rules: technical without darkness                                                                             |
| `01M4Y8SYPHZNZ4AYQPH85NMVJE` | Interactive Expandable Timeline Component                 | Josh Pensky      | <https://x.com/joshpensky/status/2049827756842611067>   | A nested event timeline with status icons and "N more events" folding: an incident or deploy log in a case study                                                              |
| `01M4ZJ34PMA1RV8WDNXW71EVPC` | Software Engineer Minimal Portfolio with 3D Visitor Globe | Alok Gupta       | <https://x.com/ai_alok/status/2006031538555691454>      | A backend engineer's portfolio with a live contribution grid and ticking counter: real data in the hero. Skip the globe.                                                      |
| `01M4Z571D78VB5TA655445F1DN` | Self-Correcting AI Agent Architecture Diagram             | Bruce Cao        | <https://x.com/bruce_CQT/status/2017702095437369707>    | Box-and-connector architecture with dotted links to tools. Take the diagram grammar and re-key it light; the source's dark green look is the HUD-adjacent version to avoid.   |

**Risks and what would make it generic.**

- It can look like a SaaS observability landing page. Avoid glow, gradients, logo strips and "AI
  agent" visual clichés. Keep the drawing-on-paper restraint.
- **Fake data kills it.** Every number must come from a real run, with its date stated.
- The diagrams are the most build effort of any direction. Plan a small SVG diagram DSL, such as
  nodes and edges in front matter laid out on the grid, rather than hand-drawing each one.
- Complex diagrams on mobile need the list rendering. Never pinch-zoom an SVG.
- In dark mode, navy ink keeps it out of HUD territory. Never use green-on-black.

---

### E. Plotter Studio

**Thesis.** The generative render pipelines become the **visual system of the whole site**.

- Each project gets a deterministic, seeded line drawing, generated at build time from the project's
  slug or commit hash. The output is crisp, single-weight, vector "pen plotter" work on white, with
  one or two pens.
- The home page is a sheet with one large plot and a caption block in the corners, in the manner of
  Ezekiel Aquino's "a generative impromptu, Op. 1 No. 1".
- Case studies are **specimen sheets**: a hairline table of parameters (SEED · PENS · PATHS · RENDER
  TIME) and live sliders that re-render the drawing in the browser.

It is the most distinctive and most "made by this person" option, because the site is visibly an
output of the owner's own tooling.

The look is plotter-clean, not print-textured. There is no grain, halftone, misregistration or
spot-colour overprint, so it stays clear of the previous risograph style.

**Type pairing.**

- **Hanken Grotesk** (variable, weights 100–900) for UI and prose at 400/500, and for captions at 600.
- **Fragment Mono** at 400 for parameter tables, seeds and slider values.
- **Hershey Simplex**, the public-domain single-stroke vector font from the 1960s NBS Hershey set,
  for text drawn **inside** the plots: titles and edition numbers rendered as SVG strokes, so the
  type is literally plotted. Use it only in the art, never for UI text.

**Colour tokens (OKLCH).** Light, paper white with ink, is the default. Dark is "white gel pen on
black card".

| Token                      | Light                   | Dark                     | Contrast on bg |
| -------------------------- | ----------------------- | ------------------------ | -------------- |
| `bg` (paper)               | `oklch(0.99 0.003 95)`  | `oklch(0.175 0.005 260)` | —              |
| `surface`                  | `oklch(0.965 0.004 95)` | `oklch(0.215 0.006 260)` | —              |
| `ink` / `text`             | `oklch(0.19 0.010 260)` | `oklch(0.94 0.005 95)`   | 18.0 / 15.9    |
| `muted`                    | `oklch(0.50 0.010 260)` | `oklch(0.70 0.008 260)`  | 5.8 / 7.1      |
| `pen-2` (art accent)       | `oklch(0.60 0.19 35)`   | `oklch(0.72 0.16 40)`    | 4.2 / 7.2      |
| `accent-ink` (text accent) | `oklch(0.53 0.18 35)`   | = `pen-2`                | 5.6 / 7.2      |
| `border`                   | `oklch(0.90 0.004 95)`  | `oklch(0.32 0.006 260)`  | decorative     |
| `border-strong`            | `oklch(0.62 0.006 95)`  | `oklch(0.50 0.006 260)`  | 3.5 / 3.2      |

`pen-2` is a vermilion "second pen" for the art and large type only. Use `accent-ink` for text-sized
links.

**Grid and spacing.**

- 8 px base. The page uses **sheet proportions**: the main canvas is a fixed-ratio artboard (A-series
  √2, or 4:5) centred with generous margins, and the caption blocks sit in the four corners of the
  sheet, outside the art.
- The work index is a contact sheet: a 3–4 column grid of square plots on mobile 2-up, with captions
  in Fragment Mono below each.

**Layouts.**

- **Home.**
  - One large plot generated for this build. Its seed is shown, and a "re-plot" button draws a new
    seed client-side.
  - Corner captions: name and one-line practice statement (top left), "Studio for programmatic
    systems"-style descriptor (top right), index link (bottom left), about/contact (bottom right).
- **Work index.**
  - The contact sheet. Each project's plot is its thumbnail and identity.
  - Hovering or focusing reveals the parameter line (`seed 0x3f2a · 2 pens · 4,812 paths`).
- **Case study.**
  - A specimen-sheet header: the hairline table of SUBJECT · ROLE · YEAR · SEED · PENS, in the manner
    of Kushnir's Observatory specimen.
  - The plot, with **parameter sliders** for density, noise and phase, as in Jim Raptis's GT
    Mechanik specimen. These re-render the SVG in a Web Worker.
  - Then the write-up, set plainly, with process figures (intermediate plots and pipeline stages)
    drawn in the same pen style.
  - For non-generative projects such as backend work and homelab, the "plot" is a generative
    rendering of the system's structure, a deterministic drawing of its topology. That keeps every
    page in the language.

**Signature interactions and motion.**

- **Pen-draw reveal.** On first view, a plot draws itself by animating `stroke-dashoffset` along its
  paths in plot order. The total is capped at about 1.2 s, and then the plot is still forever. Long
  path sets reveal in batches so frame time stays flat.
- **Re-plot.** A new seed re-draws with the same pen animation. Sliders re-render instantly without
  animation, because the change is the feedback.
- **Ambient option.** A single slow-morphing dot/X grid (Okazz) or clock-hand field (A. L. Crego),
  done in SVG or CSS, only in the footer or 404 page and paused when off-screen.
- **Reduced motion.** Plots render complete with no pen reveal. Re-plot swaps instantly. The ambient
  grid is static. Sliders still work, because they are user-driven state changes.

**References.**

| Id                           | Title                                 | Creator                            | Source                                                   | What to take                                                                                                                                                                     |
| ---------------------------- | ------------------------------------- | ---------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01M4GH7VQMYGEB5K0BQ6GWAPXC` | Ezekiel Aquino                        | Ezekiel Aquino (no creator listed) | <https://ezekielaquino.com/>                             | **The anchor reference.** A white sheet with one generative drawing, mixed serif-italic and grotesk caption block top-left and Play / Information in the corners                 |
| `01M4AQTYVPRNCNFGDBBQV5Q6BB` | Wireframe Ink                         | Zach Lieberman                     | <https://x.com/zachlieberman/status/2107714291894042938> | Ink-on-white generative line work with brush pressure. Take the stroke quality and restraint.                                                                                    |
| `01M4FKQN656C5EZ6A42E3C90SZ` | Animated X Grid Study                 | おかず / Okazz                     | <https://x.com/okazz_/status/2084308286191567351>        | A pure black-on-white dot/X grid that morphs: an ambient pattern doable in SVG/CSS                                                                                               |
| `01M4FMPHBY8Z6XHBFHEBYWN174` | Time                                  | A. L. Crego                        | <https://x.com/ALCrego_/status/2070728384582152537>      | A field of clock dials whose hands form patterns: a systematic generative grid, cheap to render                                                                                  |
| `01M4FB245DSPNHEBKXXRSBDSBN` | Paper Peel                            | James Long                         | <https://x.com/jlongster/status/2108161421120872705>     | Generative prints as sheets in a pile, with tiny top-right links ("start an artwork / connect an agent / tool registry"): a generative tool presented as a site                  |
| `01M4FPMXEWN1R6A7K8NVWKBXTH` | Observatory Thought Specimen          | Kushnir                            | <https://x.com/KushnirUI/status/2081272391817134332>     | A specimen-sheet anatomy: hairline cells (SUBJECT / POSITION / INSTRUCTION), a big numeric readout and slider row (SPEED / PHASE / RESPONSE). Use the structure, not the mascot. |
| `01M4FPKQJH5PDF75F2REAWEMNR` | SOIS 2026                             | Glauber                            | <https://x.com/glauberxyz/status/2081413619821277279>    | Generative artwork framed as the hero object on a white card with minimal corner labels                                                                                          |
| `01M4Y9SXDSTB2B2SGGM0RKYG81` | GT Mechanik Interactive Type Specimen | Jim Raptis                         | <https://x.com/d__raptis/status/2047590939305336997>     | Specimen panels in hairline boxes with axis sliders and values: parameter UI as part of the layout                                                                               |

**Risks and what would make it generic.**

- The generative-art-gallery cliché: flow fields, Perlin-noise blobs, dot grids for their own sake.
  The plots must come from **the owner's actual pipeline**, and the parameters shown must be real.
- It can read as an artist's portfolio rather than an engineer's. The topology-plot idea for backend
  and homelab projects, together with honest write-ups, carries the engineering weight.
- Heavy SVG costs performance. Cap paths per plot at about 5–10k, simplify at build time and serve
  pre-rendered SVG, with hydration only for sliders.
- Any grain, halftone or colour misregistration would pull it back toward the old risograph house
  style. Stay vector-crisp.

---

## 5. Side-by-side comparison

| Dimension         | A. Field Manual                   | B. Swiss Index                                | C. Workbench                     | D. Live Systems                     | E. Plotter Studio                           |
| ----------------- | --------------------------------- | --------------------------------------------- | -------------------------------- | ----------------------------------- | ------------------------------------------- |
| Default theme     | Light, warm paper                 | Light, white plus inverse bands               | Dark graphite (light peer)       | Light, cool paper                   | Light, paper white                          |
| Layout system     | 3-zone text, sidenote margin      | Visible 12-column grid, tables                | Resizable panes, Miller columns  | Drafting grid plus diagram plates   | Sheet / artboard plus contact sheet         |
| Type strategy     | Serif-led, mono for code          | One variable grotesk across widths, plus mono | One family across MONO axis      | Plex Sans plus Plex Mono, tabular   | Quiet grotesk plus mono; Hershey in art     |
| Density           | Low (reading)                     | Medium-high (index)                           | High (app)                       | Medium                              | Low (gallery)                               |
| Motion philosophy | Near-still; state not motion      | Snap, steps, data re-sorting                  | Short, functional, keyboard      | Data motion (packets, states)       | One-time pen reveal                         |
| JS weight         | Lowest (TOC, transcript player)   | Low (sort/filter)                             | Medium (palette, panes)          | Medium-high (diagram player)        | Medium (Worker re-render)                   |
| Content demand    | High: writing                     | Medium: structured metadata                   | Medium: structure plus logs      | High: real data and diagrams        | High: real generator outputs                |
| Signature moment  | Marginalia plus runnable examples | Sortable index with row transitions           | ⌘K palette plus Files/Log tabs   | Scenario player on the system map   | Seeded plots with live parameters           |
| Main risk         | Generic minimal blog              | Template Swiss                                | App clone or fake OS             | SaaS-observability look; fake data  | Art-gallery cliché                          |
| Best if…          | Writing is the main output        | There are many varied projects                | The site should prove tool-craft | Case studies are architecture-heavy | Generative pipelines are the differentiator |

**Compatible hybrids.** These are not part of the brief, but they are worth noting:

- **A + D**: chapters with live diagrams as figures.
- **B + E**: the index table with each row's plot glyph.
- **C + D**: the workbench's _Architecture_ tab as a scenario player.

Avoid combining **C and E**, because two strong metaphors compete.

## 6. Patterns to avoid and patterns that last

### 6.1 Likely to date fast (2024–26 tropes)

Counts are from catalogue titles, descriptions and tags.

- **Bento-grid "about me" cards.** "bento" appears in 98 Sites/UI items, plus 74 `Bento grid` tags.
- **Glass in all its forms.**
  - `Glassmorphism`: 172 tags.
  - "liquid glass": 33 Sites/UI titles and descriptions.
  - `Liquid effect`: 103 tags.
- **Glow-on-dark AI gradients and orbs.** `Glow effect` has 397 tags, 224 of them dark. Abstract
  glowing spheres sit behind hero text.
- **Dithered or ASCII planets, spheres and hands as heroes.** `Dithering` has 116 tags and `Ascii`
  40, concentrated in AI and SaaS. This is the 2025–26 "AI-native" look.
- **Floating pill or dock navigation.** About 88 Sites/UI titles and descriptions mention it.
- **Text-scramble hovers** (29 tags) and **custom cursor followers** or image trails. "cursor" appears
  in 194 Sites/UI titles and descriptions.
- **Physical-object gimmicks.** Lanyard ID badges, postage stamps (13 in the portfolio set),
  cartridges and thermal-printer feeds. They are charming once and are now a genre.
- **"Ask my portfolio" AI chat widgets** (18 in the portfolio set) and **3D avatars or mascots** (18).
- **Preloader counters** (0–100%) and enter-with-sound splash gates.
- **A giant cropped name** bleeding off the bottom of the viewport. **Marquee strips** of skills.
- **Smooth-scroll hijacking** with heavy parallax.
- **Instrument Serif italic paired with a grotesk.** This was everywhere in 2024–25 and is the
  fastest way to look templated.
- **Micrographics and telemetry chrome** (`NODE_05`, "CERTIFIED FOR FLIGHT OPERATIONS", barcodes,
  crosshair corners). This is also excluded by the brief as HUD.

### 6.2 Durable into 2027 and beyond

- **Typography first.** Variable fonts with optical sizes and widths, real tabular figures and
  measured line lengths.
- **Tables, indexes and changelogs.** Information structures age far better than effects.
- **Real data with dates.** A diagram from an actual run, a status that is really checked, a log
  that is really kept.
- **Platform-native motion.**
  - The **View Transitions API**: same-document now, cross-document where supported.
  - **CSS scroll-driven animations** (`animation-timeline: view()`) as progressive enhancement.
  - `prefers-reduced-motion` honoured as a design state, not as an afterthought.
- **OKLCH tokens** with `light-dark()`, and contrast verified rather than eyeballed.
- **Keyboard affordances**, if they are additive: palette, `/` to search, `?` for help.
- **Sidenotes, footnotes, figures with numbers and print stylesheets.** These are the conventions of
  long-lived documents.
- **SVG diagrams and generative vector art rendered at build time.** They are fast, accessible with
  text alternatives and resolution-independent.

## 7. Implementation notes for this stack

These apply to every direction.

- **Tokens in Tailwind v4.**
  - Put raw scales in `@theme` (fonts, spacing, radii, `--ease-*`, `--duration-*`).
  - Define semantic colours as CSS variables switched by `[data-theme]` and `prefers-color-scheme`,
    then expose them to Tailwind with `@theme inline { --color-bg: var(--bg); … }`.
  - Use `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));` for a manual
    toggle with system default.
- **Motion tokens and the reduced-motion switch.** One place controls every animation:

  ```css
  @theme {
  	--duration-quick: 140ms;
  	--duration-base: 180ms;
  	--ease-snap: cubic-bezier(0.2, 0, 0, 1);
  }
  @media (prefers-reduced-motion: reduce) {
  	:root {
  		--duration-quick: 0ms;
  		--duration-base: 0ms;
  	}
  	::view-transition-group(*),
  	::view-transition-old(*),
  	::view-transition-new(*) {
  		animation: none !important;
  	}
  }
  ```

- **Page transitions.** Use SvelteKit `onNavigate` with `document.startViewTransition`, feature-detected
  and skipped under reduced motion. Name shared elements (`view-transition-name`) for rows, plots and
  diagram nodes.
- **Scroll effects.** Use `@supports (animation-timeline: view())` only. The no-support path is simply
  static.
- **Fonts.** Self-host from Fontsource (`@fontsource-variable/*` where a variable build exists),
  subset to Latin and preload at most two files. All families named above are SIL OFL, apart from
  the public-domain Hershey stroke data.
- **Prerendering.** Generate diagrams (D) and plots (E) to static SVG at build time in a Node step.
  Hydrate only the interactive islands: palette, sorter, scenario player and sliders. The Worker
  serves prerendered HTML. Optional live data, such as status and build hash, can be fetched at the
  edge and cached, but it must never block first paint.
- **WebGL.** No direction needs it. If added, it is an enhancement layer: for example, an optional
  GPU-rendered preview of a plot in E, behind a user action and absent under reduced motion or with
  `navigator.connection.saveData`.
- **Accessibility checks already in the toolchain** (axe in Playwright) should cover:
  - diagram text alternatives (D);
  - keyboard reachability of panes and palette (C);
  - sidenote and disclosure semantics (A);
  - table semantics and sort announcements via `aria-sort` (B);
  - slider labels and values (E).

## 8. Limits of this research

- **Motion was not watched.** 4,480 of 5,627 designs are videos, and only their poster stills were
  examined. Motion characteristics were inferred from titles, descriptions, tags and still
  composition. Each direction's motion rules are design proposals, not observations of the
  references' timing.
- **No time trends from the data.** Every design's `published` date falls in Oct–Nov 2026, the
  catalogue's ingest window. Statements about what is "dated" or "durable" are qualitative judgments,
  backed by frequency counts, not time series.
- **Tag reliability.** Tags are applied by the catalogue, not by the creators, and are uneven. For
  example, `Design tools` sits on many designer portfolios rather than on design-tool products. Theme
  tags (`Light mode`/`Dark mode`) are sometimes both or neither. Counts are best treated as relative
  signals.
- **Trope counts by keyword are approximate.** They use regular expressions over titles and
  descriptions, so they over- and under-match at the margins.
- **Coverage.** About 225 of 5,627 posters were examined, chosen by the relevant tags and categories
  listed in §1. The 66,846 app screens (`screens.jsonl`) were not surveyed, because they are mostly
  mobile and SaaS product UI rather than web portfolios.
- **Attribution gaps.** Three references have no creator in the catalogue data: Studio Lathe, Dries
  Bros (the Dries Bos site) and Ezekiel Aquino. They are credited to the site itself.
- **Not verified here.** Live availability of every source URL, and exact current font-axis ranges on
  Google Fonts and Fontsource. Check both before relying on them.

## 9. Appendix: reference index

All 40 references used in §4, by direction. Catalogue listing pages follow the pattern
`https://pixlpin.com/d/<slug>`.

| Direction        | Id                           | Title                                                     | Creator               | Theme tag    |
| ---------------- | ---------------------------- | --------------------------------------------------------- | --------------------- | ------------ |
| A Field Manual   | `01M4WWEGEPWCH3D9X4GX0F7NEF` | Editorial Documentation for Chart Component System        | cz                    | Light        |
| A Field Manual   | `01M50Q6D3YWS26RRFQNQV2T9Z4` | Open Book Personal Notes Reader                           | floguo                | Light        |
| A Field Manual   | `01M47YK0VCF74EF9P3EAB52RTJ` | OpenCode Reloaded                                         | Kit Langton           | Dark / Light |
| A Field Manual   | `01M50P8YTGP837NJ2766V0N4G6` | Interactive CLI Documentation and Terminal Emulator       | Kit Langton           | Dark         |
| A Field Manual   | `01M4X5DDRH63GQCHJBRTYPP97V` | Case Study Scrollspy Navigation Indicator                 | Jerry                 | Light        |
| A Field Manual   | `01M4RTRHEVKZ699B83BEMC59HE` | Paul Stamatiou                                            | Paul Stamatiou        | Light        |
| A Field Manual   | `01M50VABPWHED9PERRNVB7Q1ZK` | RYBitten Gamut Presets Color Library                      | David Aerne           | Light        |
| A Field Manual   | `01M4ZMDP3MNPS40Z1FTGG1VCVG` | Floating Table of Contents Blog Interaction               | victor                | Light        |
| B Swiss Index    | `01M4WSZ1A7QHT70XKVZ5E4VVPX` | Agency Website Layout with Grid Breakdown                 | Georgi                | Light        |
| B Swiss Index    | `01M4GHVJS5CJ27YX5XR62G6VHG` | Studio Lathe                                              | (site)                | Light        |
| B Swiss Index    | `01M4GH6EAT48JWKYRTHGMC6GYR` | Dries Bros                                                | (site)                | Dark         |
| B Swiss Index    | `01M50ZNJXVQZJ34XXFY0T0JQQ5` | Minimalist Studio Case Study with Grid Overlay            | Anton Drukarov        | Light        |
| B Swiss Index    | `01M4ZZG3C63228SCCZ7YDZBRBX` | Street Style Fashion Editorial Case Study                 | Georgi                | Light        |
| B Swiss Index    | `01M4ZVWD6A70CDXXKP4J9PKFQF` | Data Frame Research Framework Mobile Web                  | Mike I Creative Mints | Light        |
| B Swiss Index    | `01M4RRNQGNWAH2GXB6WG7351YM` | Ryo Lu                                                    | Ryo Lu                | Light        |
| B Swiss Index    | `01M4S2024N0J1N9NT4D7K62Q0Y` | Yihui Hu                                                  | Yihui Hu              | Light        |
| C Workbench      | `01M4WYW0GG3ASZYNPA6F3F2BPF` | Multi-Column Personal Portfolio Website                   | Che Wei (Jacky) Lee   | Light        |
| C Workbench      | `01M4QVEQCKS46TM41MPAD7S29E` | Brian Lovin                                               | Brian Lovin           | Light        |
| C Workbench      | `01M4RH7C36XPRZRE1CT7Q3Q33K` | Onur Şuyalçınkaya                                         | Onur Şuyalçınkaya     | Light        |
| C Workbench      | `01M50M5BGDDW4ECMQW071TNY3H` | Command Palette and Universal Search Modal                | Oğuz Yağız Kara       | Light        |
| C Workbench      | `01M50A7H35114KQX3GZPZHBWWY` | Animated File Tree Sidebar Component                      | Joel                  | Dark         |
| C Workbench      | `01M63ZY7E7N44PD514Z1T8P0RJ` | Interactive List and Grid View Toggle                     | Osmo Supply           | Dark         |
| C Workbench      | `01M4YV87NB07HCJMRYJTXQPWGD` | Minimal Developer Uses Page with Link Previews            | Noah                  | Dark         |
| C Workbench      | `01M4Z0ZAGZWCP8F5TB8XMC3RVK` | Timeline Version History Rewind Interaction               | erik                  | Dark         |
| D Live Systems   | `01M4WR8D4EJA87JY5GCQ2HQ8XX` | Isometric Load Balancer Architecture Flow                 | Elia                  | Light        |
| D Live Systems   | `01M5NYYDTZK2YZXV3FSTBE3X7A` | AI Agent Trace Waterfall Timeline Widget                  | Harsh Singh           | Dark         |
| D Live Systems   | `01M4WTP4FW5QP6YM5CK2CMD38V` | AI Agent Fan Out Observability Card                       | Yuri Gokoryan         | Dark         |
| D Live Systems   | `01M4QQAZYEXCVENJXQDQR8D6MZ` | Andrew Trousdale                                          | Andrew Trousdale      | Light        |
| D Live Systems   | `01M4S21JAVSF8JXQ1KMPFB39EX` | Zed                                                       | Zed                   | Light        |
| D Live Systems   | `01M4Y8SYPHZNZ4AYQPH85NMVJE` | Interactive Expandable Timeline Component                 | Josh Pensky           | Light        |
| D Live Systems   | `01M4ZJ34PMA1RV8WDNXW71EVPC` | Software Engineer Minimal Portfolio with 3D Visitor Globe | Alok Gupta            | Light        |
| D Live Systems   | `01M4Z571D78VB5TA655445F1DN` | Self-Correcting AI Agent Architecture Diagram             | Bruce Cao             | Dark         |
| E Plotter Studio | `01M4GH7VQMYGEB5K0BQ6GWAPXC` | Ezekiel Aquino                                            | (site)                | Light        |
| E Plotter Studio | `01M4AQTYVPRNCNFGDBBQV5Q6BB` | Wireframe Ink                                             | Zach Lieberman        | —            |
| E Plotter Studio | `01M4FKQN656C5EZ6A42E3C90SZ` | Animated X Grid Study                                     | おかず / Okazz        | —            |
| E Plotter Studio | `01M4FMPHBY8Z6XHBFHEBYWN174` | Time                                                      | A. L. Crego           | —            |
| E Plotter Studio | `01M4FB245DSPNHEBKXXRSBDSBN` | Paper Peel                                                | James Long            | Light        |
| E Plotter Studio | `01M4FPMXEWN1R6A7K8NVWKBXTH` | Observatory Thought Specimen                              | Kushnir               | Dark / Light |
| E Plotter Studio | `01M4FPKQJH5PDF75F2REAWEMNR` | SOIS 2026                                                 | Glauber               | Light        |
| E Plotter Studio | `01M4Y9SXDSTB2B2SGGM0RKYG81` | GT Mechanik Interactive Type Specimen                     | Jim Raptis            | Light        |

Other designs that informed §3 and §6 but are not direction references:

- `01M4QZM2VQ799ESFFTCRQM6SZ3` Darkroom Engineering: <https://darkroom.engineering/>
- `01M4QZMFQ4N2HX042HGBZESWYQ` Datalands: <https://datalands.co/>
- `01M4QRAREYTJ45ACQNJB65FH8Y` Area Technology: <https://www.area.tech/>
- `01M4RG9P73SHMJTZ3XMR1PFGWP` Office of Overview: <https://www.officeofoverview.com/>
- `01M4RVQRC2PW93APQMQM8KHPSF` Stripe Dot Dev: <https://stripe.dev/>
- `01M4WZR74ERJKK6M0DFHYFS4V3` Technical Feature Cards Interaction, by Rachit Thakur: <https://x.com/RachitThakur146/status/2096551196832248195>
- `01M50A709900TSHN2X31G5BTP3` Interactive Crosshair Grid Navigation, by rauno: <https://x.com/raunofreiberg/status/1998882446671228961>
- `01M4ASP4A4016NN5BDNPCVXMH9` Rauno Freiberg Portfolio, by Rauno Freiberg: <https://x.com/raunofreiberg/status/2090148007199072456>
- `01M50WACFF11E7S55PKEPG5PJW` Monospace Terminal Design System and Blog Reader, by Jimmy Lee: <https://x.com/wwwjim/status/1984669815718756752>
- `01M4R4F9DD06NZA169CYG25C56` Ghostty: <https://ghostty.org/>
- `01M4RJR77QXNARZZRZ1B1KE3V0` Oxide Computer Company: <https://oxide.computer/>
- `01M4QWRFHBMRBJ38JC58BFZY12` Christian Reber: <https://christianreber.com/>
- `01M4R2AC8VNXQKC1FKC61QT4MX` Ethan Chng: <https://www.ethanchng.com/>
- `01M4RB8R4V3TWTPGGWRXR1ZKXY` Long OS: <https://os.rocorgi.wang/>
- `01M4XE2XD39VHMX1S9726WH9XZ` Kinetic Swiss Grid Posters, by Sha: <https://x.com/its_sslvr/status/2089230747869802978>
- `01M4G3TPQHZX11KZ2B7W9S72CH` Topographic Lines, by Martin Strba: <https://x.com/m_strba/status/2069323571353063564>
