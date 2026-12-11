---
title: Portfolio v1
summary: The first portfolio, a one-page site written from scratch in plain JavaScript, HTML and Tailwind CSS, built with Vite and hosted on Vercel.
status: archived
year: 2023
stack: [HTML, Tailwind CSS, JavaScript, Vite, Vercel]
links:
  - label: Live
    href: https://terrell-turner-portfolio.vercel.app
  - label: Source
    href: https://github.com/relleturner/terrell-turner-portfolio-v1
order: 70
plate:
  motif: browser
---

A single page in four sections (home, about, projects and skills, contact), written in vanilla
JavaScript as a demonstration of the foundations, with no framework. Its footer says it plainly:
built from scratch. The repository opened on 26 December 2023 and its last commit landed on 8 May
2024, 57 commits in all.

## How it is built

- **Markup and Tailwind.** Semantic HTML styled with Tailwind CSS through PostCSS, built and
  served in development by Vite. Icons come from Font Awesome, and the skill icons are SVGs.
- **A little JavaScript.** One script runs the navigation: links scroll smoothly to their section,
  the header becomes sticky once the page scrolls past it, and a separate menu opens on small
  screens.
- **The details.** The about section is a deck of cards to flip through. An accessibility pass, a
  dark mode, optimised placeholder images, a favicon and social meta tags all arrived in February
  2024, around the 1.0.

## Then and now

[This site](/work/rellesoft-portfolio) is the same job done again: SvelteKit instead of one
script, a schema that every project must pass before the build succeeds, and automated
accessibility checks in CI.
In between came [Portfolio v2](/work/portfolio-v2), a Next.js site with a blog written in Sanity.
