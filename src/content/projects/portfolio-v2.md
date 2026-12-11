---
title: Portfolio v2
summary: The second portfolio, a Next.js site whose blog was written in a Sanity Studio. A home page, a blog with category filters that doubled as the projects page, and light and dark modes, built from May to July 2025.
status: archived
year: 2025
stack: [Next.js, React, TypeScript, Tailwind CSS, Motion, Sanity, GROQ, Vercel]
links:
  - label: Source
    href: https://github.com/relleturner/rellsoft-portfolio
order: 75
---

<script>
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';
	import Figure from '#lib/ui/case/Figure.svelte';
	import { portfolioV2 } from '../diagrams/portfolio-v2.ts';
	import blog from '#lib/assets/projects/portfolio-v2-blog.webp';
</script>

<!--
	Sources: the public repository relleturner/rellsoft-portfolio (its two folders, rellsoft-blog
	and rellsoft-blog-site, the commit history and the deployment history), and the blog itself, run
	from source on 2026-12-11.

	TODO(relle): no Live link yet. The homepage the repository lists does not resolve. Another
	domain still serves the 14 July 2025 build, because the 31 October 2026 production deploy
	failed. Add a Live link if the site is redeployed and should be shown.
-->

The second of three portfolios. [The first](/work/portfolio-v1) was one page of plain JavaScript,
written without a framework to show the foundations. This one added a framework and somewhere to
write: Next.js 15 with the App Router for the site, and a Sanity Studio for the posts. The
repository opened on 27 May 2025 and its last change to the site landed on 14 July 2025, 57 commits
in all.

## How it is built

Two apps share one repository: `rellsoft-blog` is the Sanity Studio, and `rellsoft-blog-site` is the
Next.js site. Vercel deploys each one as its own project. The blog's pages are server components
that read the content with GROQ through `next-sanity` and hand it to client components, which
animate it in with Motion. The home page needs no content and is a client component throughout.

<SystemDiagram diagram={portfolioV2} />

- **Content with a schema.** A post has a title, a slug, an author, a main image, categories, a
  required publish date and a body. The body is rich text that allows headings, quotes, bullet
  lists, inline code, images and links, which may be `http`, `https`, `mailto` or `tel`.
- **Categories as navigation.** There is no separate projects page. The Projects link opens the
  blog filtered to the `projects` category: the page looks the category up by its title, then asks
  for the posts that reference it.
- **Posts as Portable Text.** A post renders its body with custom heading components that give
  each heading an id from its text, and serves its images through Sanity's image URL builder, at
  800 pixels wide in the format the browser prefers. Each post also writes its own Open Graph and
  Twitter card, with its main image cropped to 1200 by 630.

## Built in the open

The commit history reads as a list of the details that make a site feel finished. A new header
with a mobile navigation and a route indicator arrived in early June 2025, then a light mode on
6 June, following the system's colour scheme, and Open Graph images the next day. A Firefox flicker
on the home page was fixed on 9 June, a 404 page came on 25 June, and on 28 June the hero logo was
given a height in rem to address concerns about its Largest Contentful Paint. A skills section, with tabs
for front end, back end and tools, was the last feature, in July.

<Figure
	figure={2}
	caption="The blog index in dark mode, run from source on 11 December 2026"
	credit="Cropped to the page's content. The four posts are from June 2025."
	src={blog}
	alt="A dark panel labelled blog.md with the heading @/brain/archive and four posts in bright green: How Vibe Coding Broke My Brain (And How Fixing It Made Me A Better Dev), LRT Visualizer, Minneapolis Civic Dashboard, and Trading Cards For Change: My Take On A Fullstack Rite of Passage, each with its date and category tags."
	width={960}
	height={880}
/>

The blog held four posts. Three were project write-ups: [Trading Cards For Change](/work/tc4c), the
civic dashboard that became [mpls-dashboard](/work/mpls-dashboard), and the
[LRT visualizer](/work/lrt-visualizer). The fourth is an essay on leaning too hard on chat
assistants while building TC4C, throwing that code out, and rebuilding it by asking a model to act
as a Socratic tutor that offers hints and documentation instead of code.

## Then and now

[This site](/work/rellesoft-portfolio) replaced it. The content moved out of a hosted CMS and into
Markdown files that must pass a schema before the build succeeds, and the projects moved out of
blog posts and into case studies of their own.
