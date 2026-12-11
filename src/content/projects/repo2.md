---
title: RepO₂
summary: A visualizer for your agents and local repositories. Every coding agent on the host reports its sessions through a passive hook, and the Garden turns that record into an obfuscated, salted, delayed signal field where nothing identifying reaches the page.
status: active
year: 2026
stack: [TypeScript, React Three Fiber, Fastify, Zod, Drizzle, PostgreSQL]
tags: [agentic]
links:
  - label: Live
    href: https://signal.rellesoft.com/
  - label: Source
    href: https://github.com/relleturner/RepOxygen
order: 10
plate:
  motif: signal
---

<script>
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';
	import { repo2 } from '../diagrams/repo2.ts';
</script>

<!-- Facts below are from the RepO₂ README (public release and current tree) and ADR 0005. -->

Say it "reep-oh-two". Coding agents on the machine (Claude Code, Codex, Antigravity) report their
sessions through a passive hook; an observer records them without ever launching a model, and the
Garden renders that record as a public signal, live at
[signal.rellesoft.com](https://signal.rellesoft.com/). Until 2026-10-31 the project was called
Uplink.

Until 2026-12-11 the Garden held the rellesoft.com apex. When [this site](/work/rellesoft-portfolio)
took the apex, RepO₂ moved to its own subdomain, and the apex keeps RepO₂'s redirect map: old
share links, link cards and signal reads are sent on to the same path on the new address.

## From a session to the signal

Nothing in RepO₂ asks an agent to do anything. Each coding agent's hook fires on its own session
events, and the observer only writes down what it is told. The Garden never sees that record
directly: it reads a read-only copy, then salts, delays and obfuscates it before anything is drawn.
Hover a box to see what it touches, or a step to see where it runs.

<SystemDiagram diagram={repo2} />

## The front door

The page is the signal field itself, drawn in the browser with React Three Fiber, in DARK and
LIGHT looks with riso paper and arts and crafts. A 48-hour history sits behind it, as a drawer and a
replay of the field, along with a camera tour. Shared links unfurl as a link-preview card: a PNG
drawn in layers from a seed.

## Shape

- **Contracts first.** A Zod package defines commands, events, refusals, receipts and the public
  signal contract, and imports no app.
- **A pure core.** The reducer, decision and claim-planning logic import only the contracts, so
  behaviour can be replayed from fixtures.
- **One home for SQL.** Drizzle schema, reviewed migrations and the ledger writer live in a single
  package; cross-package architecture rules are enforced by tests.
- **Ornament is optional.** A types-only plugin seam lets a separate plugins checkout decorate the
  page and the server. With none present, RepO₂ builds, tests and runs as it is.
- **An agent farm, not yet running.** A control plane and gateway are being built beside the
  observer. Their reducer is pure and fails loudly on any event it cannot apply; nothing in the
  application has run a model yet.

The source is public under the RelleSoft Software License 1.0, the MIT License with the Commons
Clause.
