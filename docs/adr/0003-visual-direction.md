# ADR 0003 — Swiss Index, with Live Systems diagrams

- Status: accepted; colour amended by ADR 0004 (Acid Aero)
- Date: 2026-12-10

## Context

Five directions were researched from the ui-catalogue (`docs/research/ui-catalogue.md`). Two of
them answer different questions:

- **B. Swiss Index** makes the body of work a typeset, sortable index on a visible 12-column grid.
  Its columns are, almost one for one, the project schema (number, year, stack, status), so the
  index renders the domain model rather than decorating it. Its risk is reading as a template.
- **D. Live Systems** tells each project through a diagram of the system itself. The research found
  that engineering patterns (system diagrams, docs pages, command menus) are almost absent from
  portfolios, and RepO₂, Doorhunter and Gatehouse are systems whose interest is their architecture.

## Decision

Swiss Index is the frame; Live Systems supplies the figures.

- **Type.** Archivo (variable, width 62–125) for everything set large, condensed for numerals and
  wide for headlines; Martian Mono (width 87.5) for metadata, tables and diagram labels. Plex from D
  is not used: one grotesk across widths plus one mono covers both directions. Both are self-hosted
  through Fontsource, so `font-src 'self'` holds.
- **Colour.** Achromatic, light by default, with full-bleed dark bands (`band` utility). One accent,
  Klein blue (`--color-accent`). The Swiss write-up proposed signal red; blue was chosen because the
  diagrams' failure state is red, and an accent that means "selected" must not look like "broken".
  It is one token to change. Status colours (`ok`, `warn`, `fail`) and `packet` exist for diagrams
  and status marks only, and every status carries a glyph and a word, never colour alone.
- **Grid.** 4 / 6 / 12 columns (`shell` + `cols` utilities). The overlay is a stored preference,
  off by default, toggled with **G** or the `[grid]` button. It is drawn with the same utilities as
  the page, so it cannot disagree with the layout.
- **Index.** A real `<table>` with `aria-sort`, sortable by number, title, year and status. Catalogue
  numbers are assigned once from the canonical order and never change on re-sort. Rows re-order
  with View Transitions (`view-transition-name: match-element`, so no inline styles and no CSP
  exception). Narrow screens get an ordered list instead of a scrolling table.
- **Diagrams.** Authored as TypeScript data (`src/content/diagrams/*.ts`) through `defineDiagram`,
  which types edge ends against declared nodes and throws on structural errors at build time.
  Layout is a pure function (`layoutDiagram`), tested without a browser. The plate shows the SVG on
  a drafting grid, a strip of checkable facts, a line-style legend and the same system as a
  numbered list of steps, which is also the screen-reader and narrow-screen reading.
- **Motion.** Snap, don't float: 140–180 ms, `cubic-bezier(0.2, 0, 0, 1)`. Packets (SMIL
  `animateMotion`) are the only perpetual motion; they run only while the plate is on screen and
  stop under the OS reduced-motion setting or the site's own pause, which is stored and applies
  site-wide (WCAG 2.2.2).
- **Tagging.** Work built with coding agents (Claude Code, Codex, Antigravity) is tagged `agentic`,
  shown as an "Agentic" badge. It is not named after one agent.

## Consequences

- Case studies need structured facts and, where it helps, a diagram. A diagram is code review-able
  data, not an image, so it cannot drift silently from the schema it is checked against.
- No thumbnails yet: the Swiss "fixed slot" hover image waits for real project imagery.
- The grid and motion preferences join theme in the persisted preferences store; stored values
  from before a field existed are filled from defaults, not discarded.
