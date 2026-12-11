---
title: mpls-dashboard
summary: The past week in Minneapolis, read straight from the city's open data. Crimes, police incidents, 311 calls, confirmed fires and the value of construction permits, on a React front end over a small Express and TypeScript server.
status: experiment
year: 2025
stack: [React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Express, Node.js, ArcGIS REST API]
links:
  - label: Source
    href: https://github.com/relleturner/mpls-dashboard
  - label: Server source
    href: https://github.com/relleturner/mpls-dashboard-server
order: 45
---

<script>
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';
	import Figure from '#lib/ui/case/Figure.svelte';
	import { mplsDashboard } from '../diagrams/mpls-dashboard.ts';
	import cards from '#lib/assets/projects/mpls-dashboard-cards.webp';
</script>

<!--
	Sources: the two public repositories (relleturner/mpls-dashboard and
	relleturner/mpls-dashboard-server: source and commit history), the Bruno collection kept beside
	them, and the "Minneapolis Civic Dashboard" and "LRT Visualizer" posts (21 June 2025) on the
	Portfolio v2 blog. The figure was captured from a local run of the source on 2026-12-11.
-->

A dashboard for one city, built to tell stories about Minneapolis "both the good and the bad" with
data from the city itself. A June 2025 post on the [Portfolio v2](/work/portfolio-v2) blog set out
the aim: pull directly from the city's official APIs, and show data that highlights both inequality
and positive change. The work ran from 1 to 24 July 2025, ten commits on the server and five on the
front end. The server's second commit is titled "My first adventure with Express + TS!".

## What it shows

Each card covers the past seven days: crimes reported, 311 calls, police incidents, confirmed fires
and the total value of the construction permits issued, written as compact currency. A first card
greets the city with the day and the date. The cards sit on a frosted panel over a blurred
photograph of Minneapolis, set in lowercase, with the subtitle "a live snapshot of vital
minneapolis stats from the past 7 days, pulled from opendatampls".

## From a card to the city's data

Every stat card has its own React hook. When the page mounts, the hook fetches the card's route and
keeps the data, a loading flag and an error. The routes belong to an Express server written in
TypeScript, laid out as a router, a controller and one service per stat, and exercised during
development from a Bruno collection with one request per route. Each service queries one of the
City of Minneapolis's public ArcGIS feature services with a `where` clause over the last seven
days. Four of them ask only for the count, so the city answers with a single number rather than
the records; the permit service fetches the week's permits and adds up their values itself. No
API key is needed anywhere.

<SystemDiagram diagram={mplsDashboard} />

Police incidents, 311 calls and confirmed fires are published as one layer per year, with the year
in the layer's name, so those services build the name from the current year. Crimes and permits
each live in a single standing layer.

## Running it again

<Figure
	figure={2}
	caption="The dashboard, run from its source on 11 December 2026"
	credit="Live counts from the city's ArcGIS services at the time of capture. Two cards come up empty."
	src={cards}
	alt="The mpls-dashboard page: a frosted panel over a blurred photograph of Minneapolis, titled mpls-dashboard, with a greeting card for Friday and five stat cards. Crimes reported reads 454, 311 calls 0, police incidents 221, confirmed fires is blank and construction permit value reads $0."
	width={1440}
	height={900}
/>

Nearly a year and a half after the last commit, the dashboard still starts with no keys and no setup beyond
installing its dependencies, and three of its five cards still fill. The other two show the cost
of depending on someone else's names. There is no confirmed-fires layer under the name the server
builds for 2026, and the error passes through as the response, so the card is blank. The permit
layer rejects the field the query asks for; the server catches the failure and returns
nothing, which the card prints as $0.

## Where it was headed

The same post called the dashboard a work in progress, with an MVP about to be deployed and
Prisma and PostgreSQL under study for storing history, so that trends could be tracked over time.
It was also meant to feed the [LRT visualizer](/work/lrt-visualizer): that project's post has its
data arriving through the civic dashboard's server. The source shows the next steps already
started. A service counts the week's PurpleAir sensor readings with an air quality index under 50,
written but not yet routed. A Recharts chart component is in the tree, its use commented out, and a
react-three-fiber canvas holds a placeholder cube where a map would go.

<!-- TODO(relle): why the work stopped after 24 July 2025, if worth saying. -->
