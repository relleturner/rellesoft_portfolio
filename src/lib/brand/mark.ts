/**
 * The RelleSoft mark as geometry. The letterforms are the owner's bitmap RS (2026-10-24): an
 * 11 × 7 grid set on the right-hand plane of an isometric cube and extruded back into it. Every
 * rendering (the site's inline mark, the favicon, the lockups in static/brand) is drawn from
 * these functions, so they cannot drift apart.
 *
 * Coordinates: a column steps along the right-hand isometric axis, a row steps straight down,
 * and depth recedes along the left-hand axis. The three axes are 120° apart in projection, so
 * this is true isometric, and unit prisms on the grid can be painted back to front by one key.
 */

/** The owner's bitmap. `#` is ink, `.` is paper. R, a one-column gap, S. */
export const MARK_BITMAP = [
	'####...####',
	'#...#.#....',
	'#...#.#....',
	'####...###.',
	'#.#.......#',
	'#..#......#',
	'#...#.####.'
] as const;

export type Point = readonly [x: number, y: number];
export type Polygon = readonly Point[];

export interface Cell {
	readonly row: number;
	readonly col: number;
}

export interface Box {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

/** One painting pass: prisms whose faces cannot overlap each other, so their order is free. */
interface Layer {
	readonly tops: readonly Polygon[];
	readonly sides: readonly Polygon[];
}

export interface MarkGeometry {
	/** Back to front. */
	readonly layers: readonly Layer[];
	/** The front faces: always nearest, so painted last. */
	readonly face: readonly Polygon[];
	readonly bounds: Box;
}

export interface MarkOptions {
	/** How far the letters are extruded, in cells. */
	readonly depth?: number;
	/** Edge length of one cell. */
	readonly unit?: number;
}

export function parseBitmap(rows: readonly string[]): readonly Cell[] {
	const width = rows[0]?.length ?? 0;
	if (width === 0) throw new Error('A mark bitmap needs at least one non-empty row.');
	const cells: Cell[] = [];
	rows.forEach((line, row) => {
		if (line.length !== width) {
			throw new Error(
				`Bitmap row ${String(row)} is ${String(line.length)} wide, not ${String(width)}.`
			);
		}
		// Only `#` and `.` are legal, so indexing by UTF-16 unit is exact: anything wider is
		// rejected as an unexpected character.
		for (let col = 0; col < line.length; col++) {
			const char = line.charAt(col);
			if (char === '#') cells.push({ row, col });
			else if (char !== '.') throw new Error(`Unexpected "${char}" in bitmap row ${String(row)}.`);
		}
	});
	return cells;
}

const COS30 = Math.cos(Math.PI / 6);

/** Project a grid point (column, row, depth) to the page. */
function project(unit: number, col: number, row: number, depth: number): Point {
	return [(col + depth) * unit * COS30, ((col - depth) / 2 + row) * unit];
}

export function isoMark(
	cells: readonly Cell[],
	{ depth = 1, unit = 6 }: MarkOptions = {}
): MarkGeometry {
	if (!(depth > 0)) throw new Error('Extrusion depth must be positive.');
	const at = (col: number, row: number, z: number): Point => project(unit, col, row, z);
	const filled = new Set(cells.map(({ row, col }) => `${String(row)},${String(col)}`));
	const has = (row: number, col: number): boolean => filled.has(`${String(row)},${String(col)}`);

	// The viewer looks along (−col, +row, +depth), so a prism's nearness is col − row. Prisms
	// with equal keys touch at most along an edge in projection, so each key is one pass.
	const passes = new Map<number, { tops: Polygon[]; sides: Polygon[] }>();
	for (const { row, col } of cells) {
		const key = col - row;
		const pass = passes.get(key) ?? { tops: [], sides: [] };
		passes.set(key, pass);
		// A face against a neighbouring prism is never seen.
		if (!has(row - 1, col)) {
			pass.tops.push([
				at(col, row, 0),
				at(col + 1, row, 0),
				at(col + 1, row, depth),
				at(col, row, depth)
			]);
		}
		if (!has(row, col + 1)) {
			pass.sides.push([
				at(col + 1, row, 0),
				at(col + 1, row + 1, 0),
				at(col + 1, row + 1, depth),
				at(col + 1, row, depth)
			]);
		}
	}
	const layers = [...passes.entries()]
		.sort(([a], [b]) => a - b)
		.map(([, pass]) => pass)
		.filter((pass) => pass.tops.length + pass.sides.length > 0);
	const face = cells.map(({ row, col }) => [
		at(col, row, 0),
		at(col + 1, row, 0),
		at(col + 1, row + 1, 0),
		at(col, row + 1, 0)
	]);

	return {
		layers,
		face,
		bounds: boundsOf([...face, ...layers.flatMap((layer) => [...layer.tops, ...layer.sides])])
	};
}

/** The same bitmap, flat and square, for sizes where isometric cells fall below a pixel. */
export function flatMark(
	cells: readonly Cell[],
	unit = 1
): { readonly face: readonly Polygon[]; readonly bounds: Box } {
	const face = cells.map(({ row, col }): Polygon => {
		const x = col * unit;
		const y = row * unit;
		return [
			[x, y],
			[x + unit, y],
			[x + unit, y + unit],
			[x, y + unit]
		];
	});
	return { face, bounds: boundsOf(face) };
}

export function boundsOf(polygons: readonly Polygon[]): Box {
	const points = polygons.flat();
	if (points.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
	const xs = points.map(([x]) => x);
	const ys = points.map(([, y]) => y);
	const x = Math.min(...xs);
	const y = Math.min(...ys);
	return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/**
 * A coordinate for SVG output. Two decimals is far below a device pixel at any size the mark is
 * drawn; scale factors, which multiply everything after them, take more.
 */
export function num(value: number, digits = 2): string {
	const factor = 10 ** digits;
	const rounded = Math.round(value * factor) / factor;
	return String(Object.is(rounded, -0) ? 0 : rounded);
}

/** Polygons as one path. They share a winding, so the nonzero rule fills their union seamlessly. */
export function toPath(polygons: readonly Polygon[], [dx, dy]: Point = [0, 0]): string {
	return polygons
		.map((polygon) => `M${polygon.map(([x, y]) => `${num(x + dx)} ${num(y + dy)}`).join('L')}Z`)
		.join('');
}
