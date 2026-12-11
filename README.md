# rellesoft.com

Portfolio for rellesoft.com. A prerendered SvelteKit 3 app on Cloudflare Workers.

## Stack

SvelteKit 3 · Svelte 5 (runes) · TypeScript (strict, `exactOptionalPropertyTypes`,
`noUncheckedIndexedAccess`) · Tailwind CSS v4 · Zod · Zustand (vanilla) · mdsvex ·
Vitest (node + real-browser) · Playwright + axe · Cloudflare Workers.

## Commands

| Command          | What it does                                                                      |
| ---------------- | --------------------------------------------------------------------------------- |
| `pnpm dev`       | Vite dev server (drafts visible)                                                  |
| `pnpm check`     | `svelte-check`, warnings fail                                                     |
| `pnpm lint`      | Prettier + ESLint (`strictTypeChecked`, layer boundaries)                         |
| `pnpm knip`      | Unused files, exports and dependencies                                            |
| `pnpm test:unit` | Vitest: domain/adapters in node, components in Chromium, `*.test-d.ts` type tests |
| `pnpm test:e2e`  | Production build served by `wrangler dev` (workerd), then Playwright + axe        |
| `pnpm verify`    | All of the above, in CI order                                                     |
| `pnpm deploy`    | Build and `wrangler deploy` (needs Cloudflare credentials)                        |

Git hooks: `pnpm exec lefthook install` once.

## Cloudflare credentials

`scripts/store-cloudflare-token.sh` stores a token at `~/.config/rellesoft-portfolio/cloudflare.env`
(mode 600, outside any git work tree) after verifying it with Cloudflare. Run commands that need it
through `scripts/with-cloudflare.sh`, e.g. `scripts/with-cloudflare.sh pnpm exec wrangler whoami`.

| Token             | Where                                                     | Can do                                                                                 |
| ----------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| project (default) | `~/.config/rellesoft-portfolio/cloudflare.env`, IP-locked | Workers scripts/tail, D1, Access apps; Workers routes, DNS, zone read on rellesoft.com |
| CI                | GitHub secret `CLOUDFLARE_API_TOKEN`                      | Workers scripts; Workers routes + zone read on rellesoft.com                           |
| setup             | `cloudflare-setup.env`, `CF_PROFILE=setup`                | broad account access — tunnels, zone settings; use sparingly                           |

## Layout

```text
src/lib/domain/     pure types + Zod schemas (no framework imports, lint-enforced)
src/lib/ports/      interfaces only
src/lib/adapters/   implementations: markdown content, Zustand bridge, storage
src/lib/features/   feature modules (preferences)
src/lib/di/         composition root + typed Svelte context
src/lib/security/   response headers (parity with ./_headers is tested)
src/lib/ui/         components
src/content/        projects as markdown; frontmatter validated at build
e2e/                Playwright suites
docs/adr/           architecture decisions
docs/research/      design research (ui-catalogue)
```

## Adding a project

Create `src/content/projects/<slug>.md`. The frontmatter schema is in
`src/lib/domain/project.ts`; the build fails with every problem listed if a file is invalid.
`draft: true` shows the project in dev only. Tag work built with coding agents (Claude Code, Codex, Antigravity) with `tags: [agentic]`.
