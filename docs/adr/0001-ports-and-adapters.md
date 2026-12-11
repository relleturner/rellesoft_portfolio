# ADR 0001 — Ports and adapters, one composition root

- Status: accepted
- Date: 2026-12-10

## Context

A portfolio is small, but this one will grow a CMS, analytics, and possibly a runtime data source.
Each of those is a place where a vendor choice can leak into every route.

## Decision

- `src/lib/domain/` — pure types and Zod schemas. No framework imports (enforced by ESLint).
- `src/lib/ports/` — interfaces only (`ProjectRepository`, `ReadableStore`, `KeyValueStorage`).
  May import domain types, nothing concrete (enforced by ESLint).
- `src/lib/adapters/` — implementations of ports (markdown content, Zustand bridge, storage).
- `src/lib/di/container.ts` — the only place that chooses implementations. Tests call
  `createAppContainer({ ...overrides })`; routes call `appContainer()`.
- Client-side dependencies are provided through typed Svelte context (`createContext`).
- Shared client state uses `zustand/vanilla` behind `WritableStore<T>`, which satisfies the Svelte
  store contract so components use `$store` directly. Component-local state stays in runes.

## Consequences

- Swapping markdown for a database is a new adapter and a one-line container change.
- Content errors surface at build time with every failing file listed.
- Explicit `.ts` import extensions are required (`#lib/*` is a Node subpath import; SvelteKit 3
  enables `allowImportingTsExtensions`).
