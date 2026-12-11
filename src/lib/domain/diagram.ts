/**
 * System diagrams as data. A diagram is authored in TypeScript next to the content that uses it
 * (`src/content/diagrams/*.ts`), checked twice: statically by `defineDiagram` (an edge can only name
 * a declared node, a node only a declared layer) and at build time by `validateDiagram` (ids are
 * unique, edges never point backwards across layers). Layout is a pure function of the data, so the
 * rendered SVG is deterministic and testable without a browser.
 */

/** How something crosses an edge. Rendered as line style, never colour alone. */
export type EdgeKind = 'call' | 'event' | 'read';

interface DiagramLayer {
	readonly id: string;
	readonly label: string;
}

interface DiagramNode {
	readonly id: string;
	readonly label: string;
	/** One short line in mono under the label. Keep it under ~26 characters. */
	readonly detail?: string;
	readonly layer: string;
}

interface DiagramEdge {
	readonly from: string;
	readonly to: string;
	readonly kind: EdgeKind;
	readonly label?: string;
}

/** A plain, checkable statement for the stats strip. No invented metrics. */
interface DiagramFact {
	readonly value: string;
	readonly label: string;
}

export interface Diagram {
	readonly id: string;
	readonly title: string;
	/** Read by screen readers as the figure's description; say what flows where. */
	readonly description: string;
	readonly layers: readonly DiagramLayer[];
	readonly nodes: readonly DiagramNode[];
	readonly edges: readonly DiagramEdge[];
	readonly facts: readonly DiagramFact[];
}

interface DiagramSpec<L extends string, N extends string> {
	readonly id: string;
	readonly title: string;
	readonly description: string;
	readonly layers: readonly { readonly id: L; readonly label: string }[];
	readonly nodes: readonly {
		readonly id: N;
		readonly label: string;
		readonly detail?: string;
		readonly layer: NoInfer<L>;
	}[];
	readonly edges: readonly {
		readonly from: NoInfer<N>;
		readonly to: NoInfer<N>;
		readonly kind: EdgeKind;
		readonly label?: string;
	}[];
	readonly facts?: readonly DiagramFact[];
}

export class DiagramError extends Error {
	override readonly name = 'DiagramError';

	constructor(
		readonly diagramId: string,
		readonly issues: readonly string[]
	) {
		super(
			`Diagram "${diagramId}" is invalid:\n${issues.map((issue) => `  - ${issue}`).join('\n')}`
		);
	}
}

/** Every structural problem in a diagram, in a stable order. Empty means valid. */
export function validateDiagram(diagram: Diagram): string[] {
	const issues: string[] = [];
	const layerIndex = new Map<string, number>();
	const nodeLayer = new Map<string, number>();
	const nodeOrder = new Map<string, number>();

	diagram.layers.forEach((layer, index) => {
		if (layerIndex.has(layer.id)) issues.push(`duplicate layer "${layer.id}"`);
		layerIndex.set(layer.id, index);
	});

	diagram.nodes.forEach((node, index) => {
		if (nodeLayer.has(node.id)) issues.push(`duplicate node "${node.id}"`);
		const layer = layerIndex.get(node.layer);
		if (layer === undefined) {
			issues.push(`node "${node.id}" is in unknown layer "${node.layer}"`);
			return;
		}
		nodeLayer.set(node.id, layer);
		nodeOrder.set(node.id, index);
	});

	for (const layer of diagram.layers) {
		if (!diagram.nodes.some((node) => node.layer === layer.id)) {
			issues.push(`layer "${layer.id}" has no nodes`);
		}
	}

	const seenEdges = new Set<string>();
	for (const edge of diagram.edges) {
		const id = edgeId(edge);
		if (seenEdges.has(id)) issues.push(`duplicate edge ${id}`);
		seenEdges.add(id);

		const from = nodeLayer.get(edge.from);
		const to = nodeLayer.get(edge.to);
		if (from === undefined) issues.push(`edge ${id} starts at unknown node "${edge.from}"`);
		if (to === undefined) issues.push(`edge ${id} ends at unknown node "${edge.to}"`);
		if (from === undefined || to === undefined) continue;

		if (edge.from === edge.to) issues.push(`edge ${id} is a self-loop`);
		else if (to < from) issues.push(`edge ${id} points backwards across layers`);
		else if (to === from && (nodeOrder.get(edge.to) ?? 0) < (nodeOrder.get(edge.from) ?? 0)) {
			issues.push(`edge ${id} points upwards within layer "${diagram.layers[from]?.id ?? ''}"`);
		}
	}

	return issues;
}

/**
 * Author a diagram. Node and layer ids are inferred as literal unions, so a misspelt edge end is a
 * compile error; structural rules the type system cannot express throw `DiagramError`, which fails
 * the build that imports the diagram.
 */
export function defineDiagram<const L extends string, const N extends string>(
	spec: DiagramSpec<L, N>
): Diagram {
	const diagram: Diagram = { ...spec, facts: spec.facts ?? [] };
	const issues = validateDiagram(diagram);
	if (issues.length > 0) throw new DiagramError(spec.id, issues);
	return diagram;
}

function edgeId(edge: Pick<DiagramEdge, 'from' | 'to'>): string {
	return `${edge.from}->${edge.to}`;
}

export interface LayoutMetrics {
	readonly nodeWidth: number;
	readonly nodeHeight: number;
	readonly columnGap: number;
	readonly rowGap: number;
	/** Room above the first row for the layer labels. */
	readonly header: number;
	readonly padding: number;
}

const DEFAULT_METRICS: LayoutMetrics = Object.freeze({
	nodeWidth: 176,
	nodeHeight: 56,
	columnGap: 64,
	rowGap: 24,
	header: 40,
	padding: 24
});

interface Point {
	readonly x: number;
	readonly y: number;
}

interface PlacedNode extends DiagramNode {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

interface RoutedEdge extends DiagramEdge {
	readonly id: string;
	/** Orthogonal polyline from the source's exit to the target's entry. */
	readonly points: readonly Point[];
	/** SVG path data for `points`; also the track packets travel along. */
	readonly path: string;
	/**
	 * Where the edge's step badge sits: the middle of a segment no other edge shares. That is the
	 * exit run, unless the source fans out to several columns-away targets, then the entry run.
	 */
	readonly labelAt: Point;
	/** 1-based position in `diagram.edges`; the badge number and the list's step number. */
	readonly step: number;
}

interface PlacedLayer extends DiagramLayer {
	/** Horizontal centre of the layer's column. */
	readonly x: number;
}

export interface DiagramLayout {
	readonly width: number;
	readonly height: number;
	readonly layers: readonly PlacedLayer[];
	readonly nodes: readonly PlacedNode[];
	readonly edges: readonly RoutedEdge[];
}

/**
 * Columns are layers, rows are declaration order, and every column is centred on the tallest one.
 * Edges between columns leave the right side and enter the left side with one vertical run halfway
 * through the first gap; edges inside a column drop from bottom to top.
 */
export function layoutDiagram(
	diagram: Diagram,
	metrics: LayoutMetrics = DEFAULT_METRICS
): DiagramLayout {
	const { nodeWidth, nodeHeight, columnGap, rowGap, header, padding } = metrics;
	const columns = diagram.layers.map((layer) =>
		diagram.nodes.filter((node) => node.layer === layer.id)
	);
	const tallest = Math.max(0, ...columns.map((column) => column.length));
	const columnHeight = (count: number): number =>
		count === 0 ? 0 : count * nodeHeight + (count - 1) * rowGap;
	const bodyHeight = columnHeight(tallest);

	const columnX = (index: number): number => padding + index * (nodeWidth + columnGap);

	const placed = new Map<string, PlacedNode>();
	columns.forEach((column, columnIndex) => {
		const top = padding + header + (bodyHeight - columnHeight(column.length)) / 2;
		column.forEach((node, row) => {
			placed.set(node.id, {
				...node,
				x: columnX(columnIndex),
				y: top + row * (nodeHeight + rowGap),
				width: nodeWidth,
				height: nodeHeight
			});
		});
	});

	const fansOut = new Set(
		diagram.edges
			.filter((edge) => placed.get(edge.from)?.x !== placed.get(edge.to)?.x)
			.map((edge) => edge.from)
			.filter((from, index, all) => all.indexOf(from) !== index)
	);

	const edges = diagram.edges.map((edge, index): RoutedEdge => {
		const from = placed.get(edge.from);
		const to = placed.get(edge.to);
		if (from === undefined || to === undefined) {
			throw new DiagramError(diagram.id, [`edge ${edgeId(edge)} references a missing node`]);
		}
		const points = route(from, to, columnGap);
		return {
			...edge,
			id: edgeId(edge),
			step: index + 1,
			points,
			path: toPath(points),
			labelAt: badgePoint(points, fansOut.has(edge.from))
		};
	});

	const columnCount = diagram.layers.length;
	return {
		width:
			columnCount === 0
				? padding * 2
				: padding * 2 + columnCount * nodeWidth + (columnCount - 1) * columnGap,
		height: padding * 2 + header + bodyHeight,
		layers: diagram.layers.map((layer, index) => ({
			...layer,
			x: columnX(index) + nodeWidth / 2
		})),
		nodes: [...placed.values()],
		edges
	};
}

function route(from: PlacedNode, to: PlacedNode, columnGap: number): Point[] {
	if (from.x === to.x) {
		const x = from.x + from.width / 2;
		return [
			{ x, y: from.y + from.height },
			{ x, y: to.y }
		];
	}
	const start = { x: from.x + from.width, y: from.y + from.height / 2 };
	const end = { x: to.x, y: to.y + to.height / 2 };
	if (start.y === end.y) return [start, end];
	const bend = start.x + columnGap / 2;
	return [start, { x: bend, y: start.y }, { x: bend, y: end.y }, end];
}

function toPath(points: readonly Point[]): string {
	return points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`).join(' ');
}

function badgePoint(points: readonly Point[], atEntry: boolean): Point {
	const [a, b] = atEntry ? points.slice(-2) : points.slice(0, 2);
	if (a === undefined || b === undefined) return points[0] ?? { x: 0, y: 0 };
	return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** Ids of the edges touching a node and of the nodes at their other ends: the hover "blast radius". */
export function neighbourhood(
	diagram: Pick<Diagram, 'edges'>,
	nodeId: string
): { readonly nodes: ReadonlySet<string>; readonly edges: ReadonlySet<string> } {
	const nodes = new Set([nodeId]);
	const edges = new Set<string>();
	for (const edge of diagram.edges) {
		if (edge.from === nodeId || edge.to === nodeId) {
			edges.add(edgeId(edge));
			nodes.add(edge.from);
			nodes.add(edge.to);
		}
	}
	return { nodes, edges };
}
