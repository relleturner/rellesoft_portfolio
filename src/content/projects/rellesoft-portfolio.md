---
title: rellesoft.com
summary: This site. A mostly prerendered SvelteKit app on Cloudflare Workers, built around typed ports and adapters with content validated at build time.
status: active
year: 2026
stack: [SvelteKit, Svelte 5, TypeScript, Tailwind CSS, mdsvex, Zod, Zustand, Cloudflare Workers]
tags: [agentic]
links:
  - label: Source
    href: https://github.com/relleturner/rellesoft_portfolio
order: 900
plate:
  motif: mark
---

<script>
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';
	import { rellesoftPortfolio } from '../diagrams/rellesoft-portfolio.ts';
</script>

## Why rebuild

The previous apex was an art piece: [RepO₂](/work/repo2)'s Garden, which now lives at
signal.rellesoft.com. This one is a portfolio: fast, legible, and boring in the places where boring
is a feature. It is the third, after [Portfolio v1](/work/portfolio-v1) and
[Portfolio v2](/work/portfolio-v2).

## How it is put together

- **Content is code-reviewed data.** Each project is a Markdown file whose frontmatter is checked
  against a Zod schema; a malformed file fails the build rather than the page.
- **Ports and adapters.** Code depends on three ports: `ProjectRepository`, `KeyValueStorage` and
  `ReadableStore`. Routes get the project repository from one composition root, and the root layout
  builds the preferences store over browser storage once and hands it down through typed Svelte
  context.
- **Static where it can be.** Every page but the front is static HTML. All of it is served by a
  Cloudflare Worker with a strict Content Security Policy.

## From a Markdown file to a served page

Nothing on this site is fetched at request time. The composition root globs every case study into
the Markdown repository, which checks each frontmatter block against a Zod schema and throws with
every problem listed, and a diagram like this one is a typed module that validates itself on
import. Routes only see the `ProjectRepository` port, and every page but the front is prerendered
to static HTML. CI ships the build to Cloudflare only after the verify job passes, with the same
security headers on static files and on the Worker's own responses.

<SystemDiagram diagram={rellesoftPortfolio} />

## Taking the apex

Until 2026-12-11, rellesoft.com served RepO₂, and its addresses were already out in the world:
share links, link-card images, signal reads polled by open tabs and pages for agents. RepO₂ moved
first, to signal.rellesoft.com, and wrote the redirect map that a page in its old place should
keep. This site plays that page.

A prerendered page is served before any code runs, so a prerendered front page could never see a
share link's query. The front page is therefore the one page the Worker renders, and its hook
applies RepO₂'s map on the apex only. The front page with no query, or with nothing but tracking
keys, is this site. Anything this site serves wins. Everything else, including any path this site
would answer with a 404, gets a `308` to the same path and query on signal.rellesoft.com, cached
for an hour so that a rollback stays cheap. Rolling back is removing one route and deploying.
