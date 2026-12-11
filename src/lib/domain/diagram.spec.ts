import { describe, expect, it } from 'vitest';
import {
	DiagramError,
	defineDiagram,
	layoutDiagram,
	neighbourhood,
	validateDiagram,
	type Diagram,
	type LayoutMetrics
} from './diagram.ts';

const metrics: LayoutMetrics = {
	nodeWidth: 100,
	nodeHeight: 40,
	columnGap: 60,
	rowGap: 20,
	header: 30,
	padding: 10
};

const pipeline = defineDiagram({
	id: 'pipeline',
	title: 'Pipeline',
	description: 'Two sources feed a sink through a queue.',
	layers: [
		{ id: 'in', label: 'In' },
		{ id: 'out', label: 'Out' }
	],
	nodes: [
		{ id: 'a', label: 'A', layer: 'in' },
		{ id: 'b', label: 'B', layer: 'in' },
		{ id: 'sink', label: 'Sink', layer: 'out' }
	],
	edges: [
		{ from: 'a', to: 'b', kind: 'event' },
		{ from: 'b', to: 'sink', kind: 'call', label: 'flush' }
	]
});

function broken(overrides: Partial<Diagram>): Diagram {
	return { ...pipeline, ...overrides };
}

describe('validateDiagram', () => {
	it('accepts a well-formed diagram', () => {
		expect(validateDiagram(pipeline)).toEqual([]);
	});

	it('reports duplicate ids, unknown references and empty layers together', () => {
		const issues = validateDiagram(
			broken({
				layers: [...pipeline.layers, { id: 'empty', label: 'Empty' }],
				nodes: [...pipeline.nodes, { id: 'a', label: 'Again', layer: 'nowhere' }],
				edges: [...pipeline.edges, { from: 'a', to: 'ghost', kind: 'read' }]
			})
		);
		expect(issues).toEqual([
			'duplicate node "a"',
			'node "a" is in unknown layer "nowhere"',
			'layer "empty" has no nodes',
			'edge a->ghost ends at unknown node "ghost"'
		]);
	});

	it('rejects edges that flow backwards, upwards or into themselves', () => {
		const issues = validateDiagram(
			broken({
				edges: [
					{ from: 'sink', to: 'a', kind: 'call' },
					{ from: 'b', to: 'a', kind: 'call' },
					{ from: 'a', to: 'a', kind: 'call' },
					{ from: 'b', to: 'sink', kind: 'call' },
					{ from: 'b', to: 'sink', kind: 'read' }
				]
			})
		);
		expect(issues).toEqual([
			'edge sink->a points backwards across layers',
			'edge b->a points upwards within layer "in"',
			'edge a->a is a self-loop',
			'duplicate edge b->sink'
		]);
	});

	it('defineDiagram throws every issue at once', () => {
		expect(() =>
			defineDiagram({
				id: 'bad',
				title: 'Bad',
				description: 'Bad.',
				layers: [{ id: 'l', label: 'L' }],
				nodes: [
					{ id: 'x', label: 'X', layer: 'l' },
					{ id: 'y', label: 'Y', layer: 'l' }
				],
				edges: [{ from: 'y', to: 'x', kind: 'call' }]
			})
		).toThrow(new DiagramError('bad', ['edge y->x points upwards within layer "l"']));
	});
});

describe('layoutDiagram', () => {
	const layout = layoutDiagram(pipeline, metrics);
	const node = (id: string) => layout.nodes.find((n) => n.id === id);

	it('sizes the canvas from columns, rows and padding', () => {
		expect(layout.width).toBe(10 + 100 + 60 + 100 + 10);
		expect(layout.height).toBe(10 + 30 + (40 + 20 + 40) + 10);
	});

	it('places layers as columns and centres shorter columns', () => {
		expect(node('a')).toMatchObject({ x: 10, y: 40 });
		expect(node('b')).toMatchObject({ x: 10, y: 100 });
		expect(node('sink')).toMatchObject({ x: 170, y: 70 });
		expect(layout.layers.map((l) => l.x)).toEqual([60, 220]);
	});

	it('drops within a column and bends once between columns', () => {
		const [inner, across] = layout.edges;
		expect(inner?.path).toBe('M60 80 L60 100');
		expect(across?.points).toEqual([
			{ x: 110, y: 120 },
			{ x: 140, y: 120 },
			{ x: 140, y: 90 },
			{ x: 170, y: 90 }
		]);
		expect(across?.labelAt).toEqual({ x: 125, y: 120 });
		expect(inner?.labelAt).toEqual({ x: 60, y: 90 });
		expect([inner?.step, across?.step]).toEqual([1, 2]);
	});

	it('moves badges to the entry run when a node fans out, so they never stack', () => {
		const fan = layoutDiagram(
			defineDiagram({
				id: 'fan',
				title: 'Fan',
				description: 'One source, two sinks.',
				layers: [
					{ id: 'l', label: 'L' },
					{ id: 'r', label: 'R' }
				],
				nodes: [
					{ id: 'src', label: 'Source', layer: 'l' },
					{ id: 'one', label: 'One', layer: 'r' },
					{ id: 'two', label: 'Two', layer: 'r' }
				],
				edges: [
					{ from: 'src', to: 'one', kind: 'call' },
					{ from: 'src', to: 'two', kind: 'call' }
				]
			}),
			metrics
		);
		const badges = fan.edges.map((edge) => edge.labelAt);
		expect(badges).toEqual([
			{ x: 155, y: 60 },
			{ x: 155, y: 120 }
		]);
	});

	it('draws a straight line when rows line up', () => {
		const flat = layoutDiagram(
			defineDiagram({
				id: 'flat',
				title: 'Flat',
				description: 'Flat.',
				layers: [
					{ id: 'l', label: 'L' },
					{ id: 'r', label: 'R' }
				],
				nodes: [
					{ id: 'p', label: 'P', layer: 'l' },
					{ id: 'q', label: 'Q', layer: 'r' }
				],
				edges: [{ from: 'p', to: 'q', kind: 'call' }]
			}),
			metrics
		);
		expect(flat.edges[0]?.points).toHaveLength(2);
	});
});

describe('neighbourhood', () => {
	it('collects the edges and nodes one hop from a node', () => {
		const around = neighbourhood(pipeline, 'b');
		expect([...around.nodes].sort()).toEqual(['a', 'b', 'sink']);
		expect([...around.edges].sort()).toEqual(['a->b', 'b->sink']);
	});
});
