import { defineDiagram } from '#lib/domain/diagram.ts';

/**
 * Doorhunter at the product level, from its README, DH3 (§1, §10, §12) and its architecture notes.
 * Doorhunter is private: nodes are product concepts only. No hosts, ports, services, deployment
 * details or hunter data belong in this repository.
 */
export const doorhunter = defineDiagram({
	id: 'doorhunter',
	title: 'Doorhunter: from a public posting to the hunter and the analyst',
	description:
		"A board-read worker reads public job boards through their official interfaces, inside a budget, and writes each read into one shared market of public postings. A hunt's Search draws its feed from that market. Appraisals weigh each job in the feed against the hunter's own documents and are kept with the hunt record; cited drafts, switched off until they are ported to the Kotlin server, quote spans of those documents. The browser board deals the jobs five at a time with the evidence behind each fit, MCP tools give an AI analyst the same record, and the World plays the hunt's real events, each of which leads back to the record behind it.",
	layers: [
		{ id: 'market', label: 'Public market' },
		{ id: 'hunter', label: "The hunter's" },
		{ id: 'weighed', label: 'Weighed' },
		{ id: 'ways', label: 'Ways in' },
		{ id: 'people', label: 'Who sees it' }
	],
	nodes: [
		{ id: 'boards', label: 'Public job boards', detail: 'ATS interfaces · feeds', layer: 'market' },
		{
			id: 'worker',
			label: 'Board-read worker',
			detail: 'in a budget · robots.txt',
			layer: 'market'
		},
		{ id: 'market', label: 'Shared market', detail: 'public postings only', layer: 'market' },
		{ id: 'search', label: 'Search', detail: 'titles · places · pay', layer: 'hunter' },
		{ id: 'documents', label: 'Your documents', detail: 'résumé · encrypted', layer: 'hunter' },
		{ id: 'appraisal', label: 'Appraisals', detail: 'fit · stretch · gate', layer: 'weighed' },
		{ id: 'record', label: 'Hunt record', detail: 'decisions · applications', layer: 'weighed' },
		{ id: 'drafts', label: 'Cited drafts', detail: 'off until ported to Kotlin', layer: 'weighed' },
		{ id: 'board', label: 'Browser board', detail: 'save · pass · set aside', layer: 'ways' },
		{ id: 'mcp', label: 'MCP tools', detail: 'preview, then commit', layer: 'ways' },
		{ id: 'tape', label: 'World tape', detail: 'real events only', layer: 'ways' },
		{ id: 'hunter', label: 'Hunter', detail: 'decides · submits', layer: 'people' },
		{ id: 'analyst', label: 'AI analyst', detail: 'any MCP client', layer: 'people' },
		{ id: 'world', label: 'The World', detail: 'islands · doors', layer: 'people' }
	],
	edges: [
		{ from: 'boards', to: 'worker', kind: 'read', label: 'official interfaces only' },
		{ from: 'worker', to: 'market', kind: 'call', label: 'writes each read' },
		{ from: 'market', to: 'search', kind: 'read', label: 'the feed, drawn by the Search' },
		{ from: 'search', to: 'appraisal', kind: 'call', label: 'jobs in the feed' },
		{ from: 'documents', to: 'appraisal', kind: 'read', label: 'résumé evidence' },
		{ from: 'documents', to: 'drafts', kind: 'read', label: 'spans to cite' },
		{ from: 'appraisal', to: 'record', kind: 'call', label: 'kept, append-only' },
		{ from: 'appraisal', to: 'board', kind: 'read', label: 'the evidence behind a fit' },
		{ from: 'drafts', to: 'board', kind: 'read', label: 'reviewed by the hunter' },
		{ from: 'record', to: 'mcp', kind: 'read', label: 'the same record' },
		{ from: 'record', to: 'tape', kind: 'event', label: 'decisions and applications' },
		{ from: 'board', to: 'hunter', kind: 'read', label: 'five jobs a round' },
		{ from: 'mcp', to: 'analyst', kind: 'read', label: 'answers with their evidence' },
		{ from: 'tape', to: 'world', kind: 'event', label: 'each event has a receipt' }
	],
	facts: [
		{ value: '5', label: 'jobs dealt in a round' },
		{ value: '0', label: 'applications or messages Doorhunter sends' },
		{ value: 'null', label: 'for a board that could not be read, never 0' }
	]
});
