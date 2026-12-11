import { defineDiagram } from '#lib/domain/diagram.ts';

/**
 * mpls-dashboard, as its two public repositories' source describes it (frontend: src/App.tsx,
 * hooks/, vite.config.ts; server: app.ts, routes/, controllers/, services/). The dashboard never
 * ran anywhere public, so the Vite dev proxy is how the page reaches the server. No hostnames,
 * ports or ArcGIS organisation ids.
 */
export const mplsDashboard = defineDiagram({
	id: 'mpls-dashboard',
	title: 'mpls-dashboard: from a stat card to the city’s open data',
	description:
		'The dashboard page calls one React hook per stat. Each hook fetches its own route under /api/stats, which the Vite dev server proxies to the Express server. The router hands each route to a stats controller, which awaits a service and returns its result as JSON. Four services ask the City of Minneapolis ArcGIS feature services for a count of records from the last seven days; the fifth fetches the week’s construction permits and adds up their values. Police incidents, 311 calls and confirmed fires are published as one layer per year, so those services build the layer name from the current year.',
	layers: [
		{ id: 'browser', label: 'Browser' },
		{ id: 'dev', label: 'Dev server' },
		{ id: 'server', label: 'Express server' },
		{ id: 'services', label: 'Services' },
		{ id: 'city', label: 'City open data' }
	],
	nodes: [
		{ id: 'page', label: 'Dashboard page', detail: 'React 19 · shadcn cards', layer: 'browser' },
		{ id: 'hooks', label: 'Stat hooks', detail: 'one per card, on mount', layer: 'browser' },
		{ id: 'proxy', label: 'Vite dev proxy', detail: 'forwards /api', layer: 'dev' },
		{ id: 'router', label: 'Express router', detail: '5 GETs at /api/stats', layer: 'server' },
		{ id: 'controller', label: 'Stats controller', detail: 'JSON from a service', layer: 'server' },
		{ id: 'counts', label: 'Count services', detail: 'returnCountOnly queries', layer: 'services' },
		{ id: 'permits', label: 'Permit service', detail: 'sums permit values', layer: 'services' },
		{ id: 'yearly', label: 'Yearly layers', detail: 'police · 311 · fires', layer: 'city' },
		{ id: 'standing', label: 'Standing layers', detail: 'crime data · permits', layer: 'city' }
	],
	edges: [
		{ from: 'page', to: 'hooks', kind: 'call', label: 'one hook per stat' },
		{ from: 'hooks', to: 'proxy', kind: 'call', label: 'GET /api/stats/…' },
		{ from: 'proxy', to: 'router', kind: 'call', label: 'proxied' },
		{ from: 'router', to: 'controller', kind: 'call', label: 'route handler' },
		{ from: 'controller', to: 'counts', kind: 'call', label: 'four stats' },
		{ from: 'controller', to: 'permits', kind: 'call', label: 'permit value' },
		{ from: 'counts', to: 'yearly', kind: 'read', label: 'layer named by year' },
		{ from: 'counts', to: 'standing', kind: 'read', label: 'crimes, last 7 days' },
		{ from: 'permits', to: 'standing', kind: 'read', label: 'permits issued in 7 days' }
	],
	facts: [
		{ value: '5', label: 'stat routes under /api/stats' },
		{ value: '7', label: 'days in every query window' },
		{ value: '0', label: 'API keys needed' }
	]
});
