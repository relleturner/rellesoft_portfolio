import { defineDiagram } from '#lib/domain/diagram.ts';

/**
 * RepO₂, as its public README describes it. Only what the README states: no hostnames, ports or
 * deployment details belong in this repository.
 */
export const repo2 = defineDiagram({
	id: 'repo2',
	title: 'RepO₂: from an agent session to the signal field',
	description:
		'Coding agents on the host report sessions through a passive hook to the observer, which records them without launching a model. The Garden reads a read-only copy of that record, salts, delays and obfuscates it, and serves the public signal to the front door, the desktop wallpaper and link-preview cards.',
	layers: [
		{ id: 'host', label: 'On the host' },
		{ id: 'capture', label: 'Capture' },
		{ id: 'record', label: 'Record' },
		{ id: 'signal', label: 'Signal' },
		{ id: 'surfaces', label: 'Surfaces' }
	],
	nodes: [
		{ id: 'claude-code', label: 'Claude Code', detail: 'coding agent', layer: 'host' },
		{ id: 'codex', label: 'Codex', detail: 'coding agent', layer: 'host' },
		{ id: 'antigravity', label: 'Antigravity', detail: 'coding agent', layer: 'host' },
		{ id: 'hook', label: 'Passive hook', detail: 'session events', layer: 'capture' },
		{ id: 'observer', label: 'Observer', detail: 'never launches models', layer: 'capture' },
		{ id: 'record', label: 'Observer record', detail: 'all workspaces', layer: 'record' },
		{ id: 'copy', label: 'Read-only copy', detail: 'kept current', layer: 'record' },
		{ id: 'garden', label: 'Garden', detail: 'salt · delay · obfuscate', layer: 'signal' },
		{ id: 'front-door', label: 'Front door', detail: 'the signal field', layer: 'surfaces' },
		{ id: 'wallpaper', label: 'Desktop wallpaper', detail: 'Wallpaper Engine', layer: 'surfaces' },
		{ id: 'cards', label: 'Link cards', detail: 'PNG drawn from a seed', layer: 'surfaces' }
	],
	edges: [
		{ from: 'claude-code', to: 'hook', kind: 'event', label: 'session events' },
		{ from: 'codex', to: 'hook', kind: 'event', label: 'session events' },
		{ from: 'antigravity', to: 'hook', kind: 'event', label: 'session events' },
		{ from: 'hook', to: 'observer', kind: 'event', label: 'captured passively' },
		{ from: 'observer', to: 'record', kind: 'call', label: 'records' },
		{ from: 'record', to: 'copy', kind: 'read', label: 'copied, read-only' },
		{ from: 'copy', to: 'garden', kind: 'read', label: 'read by the signal engine' },
		{ from: 'garden', to: 'front-door', kind: 'call', label: '/api/signal' },
		{ from: 'garden', to: 'wallpaper', kind: 'call', label: 'through a token door' },
		{ from: 'garden', to: 'cards', kind: 'call', label: 'link-preview PNG' }
	],
	facts: [
		{ value: '3', label: 'coding agents report through one hook' },
		{ value: '0', label: 'models launched by the observer' },
		{ value: '1', label: 'package where all SQL lives' }
	]
});
