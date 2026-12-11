---
title: rellesoft.com
summary: This site. A mostly prerendered SvelteKit app on Cloudflare Workers, built around typed ports and adapters with content validated at build time.
status: active
year: 2026
stack: [SvelteKit, Svelte 5, TypeScript, Tailwind CSS, Zod, Zustand, Cloudflare Workers]
tags: [agentic]
links:
  - label: Source
    href: https://github.com/relleturner/rellesoft_portfolio
order: 900
---

<script>
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';
	import { rellesoftPortfolio } from '../diagrams/rellesoft-portfolio.ts';
</script>

## Why rebuild

The previous apex was an art piece. This one is a portfolio: fast, legible, and boring in the
places where boring is a feature.

## How it is put together

- **Content is code-reviewed data.** Each project is a markdown file whose frontmatter is checked
  against a Zod schema; a malformed file fails the build rather than the page.
- **Ports and adapters.** Routes depend on interfaces (`ProjectRepository`, `KeyValueStorage`,
  `ReadableStore`), and a single composition root decides which implementations to use.
- **Prerendered at the edge.** Every page is static HTML served by a Cloudflare Worker, with a
  strict Content Security Policy.

## From a Markdown file to a served page

Nothing on this site is fetched at request time. The composition root globs every case study into
the Markdown repository, which checks each frontmatter block against a Zod schema and throws with
every problem listed, and a diagram like this one is a typed module that validates itself on import.
Routes only see the `ProjectRepository` port, and every page but the front is prerendered to static
HTML. The front page is rendered by the Worker, so that the old share links of RepO₂, which used to
live at this address, can be sent on to its new one. CI ships it to a Cloudflare Worker only after the verify job passes, with the same security headers on static
files and on the Worker's own responses.

<SystemDiagram diagram={rellesoftPortfolio} />
