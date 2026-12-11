/**
 * Mark Mono as a plotter would draw it, for the cover. The brand files fill the extrusion with a
 * hatch pattern; here every hatch line is a real stroke running from the face back along the
 * depth axis, so the extrusion can be drawn in, line by line, as if the letters were being pushed
 * back into the cube. The geometry is the brand's own (`isoMark`), so the cover cannot drift
 * from the mark set.
 */
import {
	MARK_BITMAP,
	isoMark,
	parseBitmap,
	toPath,
	type Box,
	type Point,
	type Polygon
} from '#lib/brand/mark.ts';

/** One painting pass of the extrusion, back to front. */
interface PlottedPass {
	/** Hatch on the upward faces: sparse, the lit side. */
	readonly tops: string;
	/** Hatch on the right-hand faces: dense, the shaded side. */
	readonly sides: string;
}

interface PlottedMark {
	readonly passes: readonly PlottedPass[];
	/** The face, one path per bitmap column, left to right: a print head stamping the letters. */
	readonly columns: readonly string[];
	/** The whole face as one path, for the spot-ink pass. */
	readonly face: string;
	/** Every visible extrusion face, to clip the hatch to: line ends are cut on the solid's edges. */
	readonly extrusion: string;
	readonly bounds: Box;
}

/**
 * Hatch lines per face edge: the lit tops sparser than the shaded sides, as in the brand
 * patterns, and a little finer than them, because the cover draws the mark large.
 */
const TOP_LINES = 3;
const SIDE_LINES = 4;

const lerp = ([ax, ay]: Point, [bx, by]: Point, t: number): Point => [
	ax + (bx - ax) * t,
	ay + (by - ay) * t
];

/**
 * Hatch one extrusion face. `isoMark` lists each face front edge first (points 0 → 1) and back edge
 * last (3 → 2), so line `i` joins matching points on the two and runs exactly along the depth axis.
 */
export function hatch(polygon: Polygon, count: number): Polygon[] {
	const [p0, p1, p2, p3] = polygon;
	if (p0 === undefined || p1 === undefined || p2 === undefined || p3 === undefined) {
		throw new Error('An extrusion face has four corners.');
	}
	return Array.from({ length: count }, (_, i) => {
		const t = (i + 0.5) / count;
		return [lerp(p0, p1, t), lerp(p3, p2, t)];
	});
}

/** Open polylines as one path (no closing `Z`, which would double each stroke back on itself). */
function linesPath(lines: readonly Polygon[]): string {
	return toPath(lines).replaceAll('Z', '');
}

export function plotMark(rows: readonly string[] = MARK_BITMAP, unit = 6): PlottedMark {
	const cells = parseBitmap(rows);
	const geometry = isoMark(cells, { unit });

	// Every hatch line is exactly one extrusion (`unit`) long, and a dash pattern restarts at each
	// subpath, so one `stroke-dasharray` of `unit` draws every line in at once.
	const passes = geometry.layers.map(({ tops, sides }) => ({
		tops: linesPath(tops.flatMap((polygon) => hatch(polygon, TOP_LINES))),
		sides: linesPath(sides.flatMap((polygon) => hatch(polygon, SIDE_LINES)))
	}));

	// `isoMark` returns one face per cell, in the order the cells were given.
	const byColumn = new Map<number, Polygon[]>();
	cells.forEach(({ col }, index) => {
		const face = geometry.face[index];
		if (face === undefined) return;
		byColumn.set(col, [...(byColumn.get(col) ?? []), face]);
	});
	const columns = [...byColumn.entries()]
		.sort(([a], [b]) => a - b)
		.map(([, faces]) => toPath(faces));

	return {
		passes,
		columns,
		face: toPath(geometry.face),
		extrusion: toPath(geometry.layers.flatMap(({ tops, sides }) => [...tops, ...sides])),
		bounds: geometry.bounds
	};
}
