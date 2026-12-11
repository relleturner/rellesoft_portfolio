---
title: LRT visualizer
summary: A live 3D view of the LRT, coming soon. Trains placed from Metro Transit's real-time data on a 3D model of Minneapolis, built with Next.js and Three.js.
status: coming-soon
year: 2027
stack: [Next.js, Three.js]
order: 50
plate:
  motif: transit
---

<!--
	Sources: Relle, 2026-12-10, listing her work: "Classic programming (Itch.io games, TC4C (on
	github), old Vercel portfolio, coming soon visualizer for the LRT)". The plan below is from her
	"LRT Visualizer" post on the Portfolio v2 blog (21 June 2025, marked a work in progress). No LRT
	or transit code exists yet.
-->

A visualizer for the LRT is in the works. It belongs with the classic work on this site, the
projects written by hand rather than with coding agents: the game jams, Trading Cards For Change
and the first portfolio.

## The plan

A June 2025 post on the [Portfolio v2](/work/portfolio-v2) blog set out what it will be:

- **Live trains in 3D.** The active LRT lines, modelled in real time from Metro Transit's GTFS
  data, with each train's position interpolated between updates.
- **A city to move through.** A 3D map of Minneapolis, exported from OpenStreetMap, refined in
  Blender and exported again in a form Three.js can load, along with recreations of the trains.
- **Stations on demand.** Hover over or click a station for its information.
- **Data through a server.** Clients will not talk to Metro Transit directly: the data will arrive
  through the server of [mpls-dashboard](/work/mpls-dashboard), the civic dashboard.

The stack is Next.js and Three.js. Nothing is built yet, so there is nothing to show here. The
write-up will follow once it ships.
