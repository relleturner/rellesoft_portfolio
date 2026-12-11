---
title: Doorhunter
summary: A private command center for the whole job hunt. Find opportunities, see the evidence behind each fit, prepare cited application drafts and track outcomes, with a connected AI analyst working from the same record.
status: active
year: 2026
stack: [Kotlin, Ktor, PostgreSQL, MCP, React Three Fiber]
tags: [agentic]
order: 20
plate:
  motif: world
---

<script>
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';
	import { doorhunter } from '../diagrams/doorhunter.ts';
</script>

<!--
	Doorhunter is a private product. Everything here is product-level, from its README, DH3 (§1,
	§10, §12) and the 4.0 architecture notes: no hosts, services, deployment or hunter data.
	TODO(relle): confirm this can be public, in particular the Kotlin port and privacy sections,
	and say whether to mention how hunters get in (invites, sign-up) and to link the product.
	TODO(relle): drafting status is from the 2026-11-17 handoff (Draft hidden until drafting is
	ported). Update the drafting sentence and the diagram's "Cited drafts" node when it returns.
-->

Doorhunter keeps a job hunt in one record: the jobs on public boards, the hunter's own documents,
the reasons a job is or is not a fit, the drafts, and what happened after each application. The
hunter works it in the browser, and an AI analyst works the same record through MCP tools. The
hunter keeps the decisions, the claims about their experience and the final send.

The unusual part is the World: a 3D landscape that plays itself from the hunt's real events.
Employers become islands, jobs become doors, and applications leave landmarks. When the hunter is
worn out from explaining themselves to one more form, the search has somewhere to live that they
can simply sit and watch.

## What a hunt looks like

- **A Search, set in the browser.** Employers' careers links, titles, places and a pay floor.
  Favour or hide employers, block exact titles, undo anything. An analyst can propose a change to
  the Search; it takes effect only once the hunter approves it.
- **The market comes to the hunt.** Public applicant-tracking interfaces and permitted feeds fill
  one shared market, read in the background. Each hunt's Search draws its feed from it and shows
  what was checked, what changed and where coverage is missing.
- **A few choices at a time.** A round deals five jobs: save, pass or set one aside. A job the
  hunter applies to moves into Track and out of discovery.
- **Why a job is on the table.** Fits, stretches, hard gates and unknowns are kept apart, each
  with the posting and résumé evidence behind it. A missing fact stays a visible gap.
- **A draft the hunter can stand behind.** Drafts are built from the hunter's own documents and
  the posting. Every claim about the hunter has support, and a missing qualification is named as a
  gap. The hunter reviews the draft and submits it themselves. Drafting was built on the Python
  server and is switched off until it is ported to the Kotlin one (below).
- **The story after applying.** Applications, interviews, offers and outcomes live in one ledger
  that the browser and the analyst share.

## From a public posting to the analyst

Postings are public documents, so they are read into one shared market that names no hunter.
Everything a hunter brings is private to their hunt: the Search, the résumé, the notes and the
decisions. The analyst reaches the hunt only through MCP tools, which hold it to the same rules as
the browser. A call that records a decision (a watch, a goal, a triage call, an outcome) returns a
preview first and commits only when it is made again with the same arguments, and a number the
server does not have comes back as missing, never as zero.

<SystemDiagram diagram={doorhunter} />

## The World

Every board in the hunt's view is an island, and the jobs in the hunter's feed stand on it as
doors, which is where the product's name comes from. New jobs, changed postings and the hunter's
own progress animate a landscape unique to their hunt. The World is drawn from a tape of the hunt's
real events, and every event that asks for attention leads back to the record that caused it.
Between events there is ambient life, so there is somewhere to rest, but progress is never invented
to make the World look busy.

## What it refuses to do

These hold in every version. A build that cannot keep one does not ship the feature that breaks it.

- **Never invent a claim about a hunter.** Every sentence in a prepared draft cites a span of the
  hunter's own documents.
- **Never send.** No applications, emails, messages or calendar replies. Everything outward is a
  draft the hunter commits themselves, and a test holds that line.
- **Collect only what is public and permitted.** Official interfaces, inside a budget, with
  `robots.txt` and terms respected. A board that could not be read reports `null`, never `0`.
- **Keep the private corpus private.** Résumé documents and free-text notes are encrypted at rest.
- **No protected-attribute inference, and no proxies for it.**

## From Python to Kotlin, one surface at a time

Doorhunter 3 served from Python. Version 4 moved the server to Kotlin on Ktor as a strangler port:
one feature at a time, behind a seam that already existed, each step proven equal to a golden
recorded from Python before Python's side stopped. The build now enforces the boundaries that
matter most: only one module can open a socket to the internet, and only one can touch a hunt's
rows. Every hunt's private rows share one schema behind PostgreSQL row-level security and per-hunt
encryption, two walls that hold even when the application code is wrong.
