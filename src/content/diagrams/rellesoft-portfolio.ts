import { defineDiagram } from '#lib/domain/diagram.ts';

/**
 * This site, from its own source: vite.config.ts, src/lib/di/container.ts, the Markdown repository
 * adapter, src/routes, src/hooks.server.ts, _headers, wrangler.jsonc and .github/workflows/ci.yml.
 */
export const rellesoftPortfolio = defineDiagram({
	id: 'rellesoft-portfolio',
	title: 'rellesoft.com: from a Markdown file to a served page',
	description:
		'Case studies are Markdown files, and any diagram they embed is a typed module that validates itself on import. The composition root globs the Markdown into a repository adapter that checks every frontmatter block against a Zod schema, then hands routes the ProjectRepository port. Every route is prerendered to static HTML; CI ships the build to a Cloudflare Worker only after the verify job passes, and static assets and Worker-rendered responses carry the same security headers.',
	layers: [
		{ id: 'authored', label: 'Authored' },
		{ id: 'validated', label: 'Validated' },
		{ id: 'prerendered', label: 'Prerendered' },
		{ id: 'shipped', label: 'Shipped by CI' },
		{ id: 'served', label: 'Served' }
	],
	nodes: [
		{
			id: 'diagrams',
			label: 'Diagram modules',
			detail: 'defineDiagram, checked',
			layer: 'authored'
		},
		{ id: 'markdown', label: 'Case studies', detail: 'Markdown + frontmatter', layer: 'authored' },
		{ id: 'repo', label: 'Markdown repo', detail: 'Zod; bad content throws', layer: 'validated' },
		{
			id: 'container',
			label: 'Composition root',
			detail: 'one place picks adapters',
			layer: 'validated'
		},
		{ id: 'index', label: 'Index pages', detail: '/ and /work', layer: 'prerendered' },
		{ id: 'case', label: 'Case study pages', detail: '/work/[slug]', layer: 'prerendered' },
		{ id: 'verify', label: 'Verify job', detail: 'types · lint · tests · e2e', layer: 'shipped' },
		{ id: 'deploy', label: 'Deploy job', detail: 'main → prod · PR preview', layer: 'shipped' },
		{ id: 'assets', label: 'Static assets', detail: '_headers on every file', layer: 'served' },
		{ id: 'worker', label: 'Worker', detail: 'same headers via hook', layer: 'served' }
	],
	edges: [
		{ from: 'diagrams', to: 'markdown', kind: 'read', label: 'imported by a case study' },
		{ from: 'markdown', to: 'repo', kind: 'read', label: 'import.meta.glob' },
		{ from: 'repo', to: 'container', kind: 'call', label: 'bound as ProjectRepository' },
		{ from: 'container', to: 'index', kind: 'call', label: 'list()' },
		{ from: 'container', to: 'case', kind: 'call', label: 'slugs() and get()' },
		{ from: 'index', to: 'deploy', kind: 'read', label: 'static HTML' },
		{ from: 'case', to: 'deploy', kind: 'read', label: 'static HTML' },
		{ from: 'verify', to: 'deploy', kind: 'event', label: 'needs: verify' },
		{ from: 'deploy', to: 'assets', kind: 'call', label: 'wrangler deploy' },
		{ from: 'deploy', to: 'worker', kind: 'call', label: 'wrangler deploy' }
	],
	facts: [
		{ value: '3', label: 'ports behind one composition root' },
		{ value: '3', label: 'page routes, all prerendered' },
		{ value: '6', label: 'security headers on every response' }
	]
});
