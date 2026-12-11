---
title: RepO₂
summary: A visualizer for your agents and local repositories. Every coding agent on the host reports its sessions through a passive hook, and the Garden turns that record into an obfuscated, salted, delayed signal field where nothing identifying reaches the page.
status: active
year: 2026
stack: [TypeScript, Zod, Drizzle, SQL]
tags: [agentic]
links:
  - label: Source
    href: https://github.com/relleturner/RepOxygen
order: 10
---

<script>
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';
	import { repo2 } from '../diagrams/repo2.ts';
</script>

<!-- TODO(relle): expand into a case study. Facts below are from the RepO₂ README. -->

Say it "reep-oh-two". Coding agents on the machine (Claude Code, Codex, Antigravity) report their
sessions through a passive hook; an observer records them without ever launching a model, and the
Garden renders that record as a public signal.

## From a session to the signal

Nothing in RepO₂ asks an agent to do anything. Each coding agent's hook fires on its own session
events, and the observer only writes down what it is told. The Garden never sees that record
directly: it reads a read-only copy, then salts, delays and obfuscates it before anything is drawn.
Hover a box to see what it touches, or a step to see where it runs.

<SystemDiagram diagram={repo2} />

## Shape

- **Contracts first.** A Zod package defines commands, events, refusals, receipts and the public
  signal contract, and imports no app.
- **A pure core.** The reducer, decision and claim-planning logic import only the contracts, so
  behaviour can be replayed from fixtures.
- **One home for SQL.** Drizzle schema, reviewed migrations and the ledger writer live in a single
  package; cross-package architecture rules are enforced by tests.
