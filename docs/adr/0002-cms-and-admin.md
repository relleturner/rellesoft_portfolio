# ADR 0002 — A CMS with a dedicated `/admin` page

- Status: **proposed — awaiting a decision**
- Date: 2026-12-10

## Context

Relle wants to post through a dedicated `/admin` page. Today all content is markdown in
`src/content/`, validated by Zod at build time and served as prerendered HTML from a Cloudflare
Worker. The repository is **public** on GitHub, so anything committed (including drafts) is public.

Two kinds of content have different needs:

|         | Projects (case studies) | Posts (notes, updates)  |
| ------- | ----------------------- | ----------------------- |
| Cadence | rare, considered        | frequent, quick         |
| Review  | benefits from a diff    | friction hurts          |
| Drafts  | fine in public          | often should be private |

## Options

### A. Git-based CMS at `/admin` (Sveltia CMS, Decap-compatible)

A static admin app served at `/admin` edits the markdown files through the GitHub API; GitHub
OAuth goes through a tiny Worker. Publishing is a commit, then CI deploys.

- Effort: about half a day. No database, no new runtime code.
- Keeps the build-time schema validation and PR previews.
- Publishing waits for CI (minutes). Drafts are public in the repository.
- The editor UI is the CMS's, not ours. Verify the project's current status before committing.

### B. Bespoke `/admin` on Workers + D1 + R2, behind Cloudflare Access

A SvelteKit `/admin` route group, protected by a Cloudflare Access policy (identity checked at the
edge, plus a JWT check in `hooks.server.ts`). Posts live in D1, images in R2. A
`D1PostRepository` implements a new `PostRepository` port; post pages are worker-rendered and
cached.

- Instant publishing and genuinely private drafts.
- The editor is ours: it can match the site's design and the strictness of the rest of the codebase.
- Markdown must be rendered and **sanitized at runtime**, and validation moves to write time
  (the same Zod schemas, run in the form action).
- Effort: roughly 3–5 days for a solid editor, image upload, preview and tests.

### C. Hybrid: bespoke `/admin` that commits to GitHub

Option B's editor and Access protection, but writing markdown through the GitHub API instead of D1.

- Git stays the single source of truth and the build keeps validating.
- Still waits on CI, drafts are still public, and we own both an editor and a GitHub App.

### D. Hosted headless CMS (e.g. Sanity, which the previous Next.js portfolio used)

- A mature editor with no editor code of our own.
- A vendor dependency, a second schema to keep in sync, and the studio lives off-domain unless embedded.

## Recommendation (revised 2026-12-10: no deadline)

Without time pressure the choice of option stays the same, but option A stops being a fallback,
and the bar for B goes up.

**Posts: option B, built as its own bounded context.**

- `PostRepository` port; a `D1PostRepository` adapter. Revisions are append-only (edits never
  overwrite), and publishing is a pointer to a revision, so rollback is a single update.
- Scheduled publishing via a Cron Trigger; signed, expiring preview links for drafts.
- Images in R2, resized at the edge; Atom feed generated from the same repository.
- `/admin` behind Cloudflare Access, with the Access JWT verified again in `hooks.server.ts`
  through a `RequestAuthenticator` port (a fake in tests and local dev).
- Integration tests run inside workerd against a real local D1
  (`@cloudflare/vitest-pool-workers`), not mocks.

**One rendering pipeline for everything.** Replace mdsvex with a single remark/rehype pipeline
(with sanitisation) that renders projects at build time and posts at runtime, producing a
branded `SafeHtml` type. Projects and posts then look identical, the sanitiser is tested once,
and per-project Svelte components leave the client bundle. The cost: no Svelte components
inside markdown. If a case study needs an interactive piece, it becomes a named embed that the
pipeline maps to a component.

**Projects stay in git for now.** Their public history is itself evidence of how the site is
built. Because they sit behind `ProjectRepository`, editing them from `/admin` later is a new
adapter that commits through the GitHub API (option C), not a rewrite.

## Prerequisites for B

- A Cloudflare API token with D1, R2, Workers, Workers Routes, DNS (rellesoft.com) and Access
  permissions, usable from the build machine and from CI (separate tokens recommended).
- An Access application for `rellesoft.com/admin*` with a one-person allow policy.
