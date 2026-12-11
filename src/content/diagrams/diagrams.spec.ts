import { describe, expect, it } from 'vitest';
import { layoutDiagram, validateDiagram, type Diagram } from '#lib/domain/diagram.ts';

// Importing a module runs defineDiagram, which throws on structural errors; this also
// catches diagrams that were never exported or that collide on id.
const modules = import.meta.glob<Record<string, Diagram>>('./*.ts', { eager: true });
const diagrams = Object.entries(modules)
	.filter(([path]) => !path.endsWith('.spec.ts'))
	.flatMap(([path, module]) => Object.values(module).map((diagram) => ({ path, diagram })));

describe('content diagrams', () => {
	it('exist', () => {
		expect(diagrams.length).toBeGreaterThan(0);
	});

	it.each(diagrams)('$path ($diagram.id) is valid and lays out', ({ diagram }) => {
		expect(validateDiagram(diagram)).toEqual([]);
		const layout = layoutDiagram(diagram);
		expect(layout.nodes).toHaveLength(diagram.nodes.length);
		expect(layout.edges.every((edge) => edge.path.startsWith('M'))).toBe(true);
	});

	it('have unique ids', () => {
		const ids = diagrams.map(({ diagram }) => diagram.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('keep node details short enough for a node', () => {
		const long = diagrams.flatMap(({ diagram }) =>
			diagram.nodes.filter((node) => (node.detail?.length ?? 0) > 26).map((node) => node.id)
		);
		expect(long).toEqual([]);
	});
});
