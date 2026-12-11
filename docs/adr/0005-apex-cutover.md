# ADR 0005 — Taking the apex from RepO₂

- Status: accepted
- Date: 2026-12-11

## Context

Until 2026-12-11, `rellesoft.com` served RepO₂'s Garden. The owner ruled that this site takes the
apex and RepO₂ moves to `signal.rellesoft.com`. RepO₂'s addresses are already out in the world
under the apex:

- share links such as `/?gilt&at=…`;
- link-card images under `/og/*`;
- signal reads at `/api/signal`, polled by open tabs and a desktop wallpaper;
- agent pages at `/llms.txt` and `/registry`.

RepO₂ prepared for exactly this move (its `docs/SUBDOMAIN.md`, lane C-498). It wrote the redirect
map a landing page in the apex's place should keep for six months, and it gave the Garden an
alias setting, so the apex keeps answering until the flip and after it, should a rollback be
needed. That map was written for a different landing page. This site now plays that part.

## Decision

- **RepO₂ first.** RepO₂ goes live at `signal.rellesoft.com`, and its link cards name it, while
  the apex still serves it as an alias. Only then does this site take the apex.
- **One route.** The Worker is routed `rellesoft.com/*` (`wrangler.jsonc`). The Matrix delegation
  Worker keeps `rellesoft.com/.well-known/matrix/*`, because the more specific route wins. No DNS
  record changes.
- **RepO₂'s map, kept here** (`src/lib/edge/apex.ts`, applied in `hooks.server.ts`, on the apex
  host only):
  1. `/.well-known/*`, `/cdn-cgi/*` and SvelteKit's `/_app/*` are never redirected.
  2. Anything this site serves wins.
  3. `/` with no query, or only tracker keys (RepO₂'s own expression), is the front page.
  4. Everything else gets a `308` to the same raw path and query on `signal.rellesoft.com`,
     with `Cache-Control: public, max-age=3600`. That covers `/` with a real query and every path
     this site would answer `404`.
- **The front page is rendered by the Worker.** Prerendered pages are served before any hook
  runs, so a prerendered `/` could never see a share link's query. Every other page stays a
  static file.
- **The apex's own files**, per RepO₂'s rulings: `robots.txt` adds the `Sitemap:` line for RepO₂'s
  registry, and the site publishes its own `/favicon.ico`. `/apple-touch-icon.png` collides with
  RepO₂'s; the apex's is now this site's.
- **`www`** has no DNS record and is left alone. If one is added, it should redirect to the apex
  (RepO₂'s ruling 3).

## Consequences

- **Rollback** is removing the route and deploying. The apex falls back to the Garden at once,
  which still answers it as an alias.
- **Six months from the flip** (2027-06-11), the catch-all can narrow to explicit rules for
  RepO₂'s prefixes, as its plan suggests.
- A visitor's saved RepO₂ settings live in `localStorage` per origin, so they start fresh on
  `signal`. Tabs left open on the apex stop polling the signal until they reload.
- One page now costs a Worker invocation per visit. It is the front page, and the cost is small.
