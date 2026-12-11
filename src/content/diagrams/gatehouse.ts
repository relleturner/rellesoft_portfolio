import { defineDiagram } from '#lib/domain/diagram.ts';

/**
 * Gatehouse at the product level, from Castle's README, the web-door design record and the
 * mirror's own source and hand-back. Castle is private: nodes are product concepts only. No
 * hostnames, ports, processes, modules or deployment details belong in this repository.
 */
export const gatehouse = defineDiagram({
	id: 'gatehouse',
	title: 'Gatehouse: from a line in #gatehouse to a page anyone can read',
	description:
		"Visitors from Matrix servers, web visitors who have accepted a consent card, and Gnosis777, Castle's greeter, all talk in #gatehouse, a public Matrix room. A reader follows the room without joining it and keeps thirty days of it in memory, never on disk. Every line passes the view rules before it is shown: the moderation hold, the naming rules and the checks that close the mirror when anything is wrong. What passes is served as a small snapshot that the live page polls, and as plain HTML that reads without script.",
	layers: [
		{ id: 'people', label: 'Who talks' },
		{ id: 'room', label: 'The room' },
		{ id: 'mirror', label: 'The mirror' },
		{ id: 'web', label: 'On the web' }
	],
	nodes: [
		{ id: 'matrix', label: 'Matrix visitors', detail: 'from other servers', layer: 'people' },
		{ id: 'web-visitors', label: 'Web visitors', detail: 'after a consent card', layer: 'people' },
		{ id: 'greeter', label: 'Gnosis777', detail: 'the house greeter', layer: 'people' },
		{ id: 'room', label: '#gatehouse', detail: 'public · world-readable', layer: 'room' },
		{ id: 'reader', label: 'Room reader', detail: 'reads as a non-member', layer: 'mirror' },
		{ id: 'window', label: 'Window', detail: '30 days, memory only', layer: 'mirror' },
		{ id: 'view', label: 'View rules', detail: 'hold · names · fail closed', layer: 'mirror' },
		{ id: 'live', label: 'Live page', detail: 'polls a small snapshot', layer: 'web' },
		{ id: 'plain', label: 'No-script page', detail: 'same room, a reload link', layer: 'web' }
	],
	edges: [
		{ from: 'matrix', to: 'room', kind: 'event', label: 'chat' },
		{ from: 'web-visitors', to: 'room', kind: 'event', label: 'lines under a name for the day' },
		{ from: 'greeter', to: 'room', kind: 'event', label: 'answers visitors' },
		{ from: 'room', to: 'reader', kind: 'read', label: 'timeline and room state' },
		{ from: 'reader', to: 'window', kind: 'call', label: 'kept in memory' },
		{ from: 'window', to: 'view', kind: 'call', label: 'every line checked' },
		{ from: 'view', to: 'live', kind: 'read', label: 'what may be shown' },
		{ from: 'view', to: 'plain', kind: 'read', label: 'the same, as HTML' }
	],
	facts: [
		{ value: '30', label: 'days of the room, kept in memory only' },
		{ value: '0', label: 'cookies for someone who only reads' },
		{ value: '60 s', label: 'default hold before other readers see a line' }
	]
});
