import { defineDiagram } from '#lib/domain/diagram.ts';

/**
 * This site, from its own source: vite.config.ts, src/lib/di/container.ts, the Markdown repository
 * adapter, src/routes, src/hooks.server.ts, src/lib/edge/apex.ts, _headers, wrangler.jsonc and
 * .github/workflows/ci.yml.
 */
export const rellesoftPortfolio = defineDiagram({
	id: 'rellesoft-portfolio',
	title: 'rellesoft.com: from a Markdown file to a served page',
	description:
		"Case studies are Markdown files, and any diagram they embed is a typed module that validates itself on import. The composition root globs the Markdown into a repository adapter that checks every frontmatter block against a Zod schema, then hands routes the ProjectRepository port. The work index and every case study are prerendered to static HTML; the front page is rendered by the Worker, so that its hook can send RepO₂'s old addresses on to signal.rellesoft.com with a 308. CI ships the build to Cloudflare only after the verify job passes, and static assets and Worker-rendered responses carry the same security headers.",
	layers: [
		{ id: 'authored', label: 'Authored' },
		{ id: 'validated', label: 'Validated' },
		{ id: 'built', label: 'Built' },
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
			detail: 'routes ask it for projects',
			layer: 'validated'
		},
		{ id: 'front', label: 'Front page', detail: '/ · rendered per request', layer: 'built' },
		{ id: 'work', label: 'Work index', detail: '/work · static HTML', layer: 'built' },
		{ id: 'case', label: 'Case study pages', detail: '/work/[slug] · static', layer: 'built' },
		{ id: 'verify', label: 'Verify job', detail: 'types · lint · tests · e2e', layer: 'shipped' },
		{ id: 'deploy', label: 'Deploy job', detail: 'main → prod · PR preview', layer: 'shipped' },
		{ id: 'assets', label: 'Static assets', detail: '_headers on every file', layer: 'served' },
		{ id: 'worker', label: 'Worker', detail: 'apex map · same headers', layer: 'served' },
		{
			id: 'signal',
			label: "RepO₂'s old links",
			detail: '308 → signal.rellesoft.com',
			layer: 'served'
		}
	],
	edges: [
		{ from: 'diagrams', to: 'markdown', kind: 'read', label: 'imported by a case study' },
		{ from: 'markdown', to: 'repo', kind: 'read', label: 'import.meta.glob' },
		{ from: 'repo', to: 'container', kind: 'call', label: 'bound as ProjectRepository' },
		{ from: 'container', to: 'front', kind: 'call', label: 'list()' },
		{ from: 'container', to: 'work', kind: 'call', label: 'list()' },
		{ from: 'container', to: 'case', kind: 'call', label: 'slugs() and get()' },
		{ from: 'front', to: 'deploy', kind: 'read', label: 'server code' },
		{ from: 'work', to: 'deploy', kind: 'read', label: 'static HTML' },
		{ from: 'case', to: 'deploy', kind: 'read', label: 'static HTML' },
		{ from: 'verify', to: 'deploy', kind: 'event', label: 'needs: verify' },
		{ from: 'deploy', to: 'assets', kind: 'call', label: 'wrangler deploy' },
		{ from: 'deploy', to: 'worker', kind: 'call', label: 'wrangler deploy' },
		{ from: 'worker', to: 'signal', kind: 'call', label: 'hooks.server.ts' }
	],
	facts: [
		{ value: '3', label: 'ports, each behind its adapters' },
		{ value: '1', label: 'page rendered per request: the front' },
		{ value: '6', label: 'security headers on every response' },
		{ value: '308', label: "for RepO₂'s old addresses on the apex" }
	]
});
