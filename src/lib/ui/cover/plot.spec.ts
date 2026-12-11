import { describe, expect, it } from 'vitest';
import { MARK_BITMAP, isoMark, parseBitmap, type Polygon } from '#lib/brand/mark.ts';
import { hatch, plotMark } from './plot.ts';

const UNIT = 6;
const COS30 = Math.cos(Math.PI / 6);

/** The subpaths of an `M…L…` path as point lists. */
function subpaths(d: string): Polygon[] {
	return d
		.split('M')
		.filter(Boolean)
		.map((part) =>
			part.split('L').map((pair): readonly [number, number] => {
				const [x = NaN, y = NaN] = pair.replace('Z', '').trim().split(' ').map(Number);
				return [x, y];
			})
		);
}

describe('hatch', () => {
	const face: Polygon = [
		[0, 0],
		[6, 0],
		[6, 6],
		[0, 6]
	];

	it('joins matching points on the front and back edges', () => {
		expect(hatch(face, 2)).toEqual([
			[
				[1.5, 0],
				[1.5, 6]
			],
			[
				[4.5, 0],
				[4.5, 6]
			]
		]);
	});

	it('rejects anything but a four-cornered face', () => {
		expect(() => hatch(face.slice(0, 3), 2)).toThrow(/four corners/);
	});
});

describe('plotMark', () => {
	const plot = plotMark(MARK_BITMAP, UNIT);
	const cells = parseBitmap(MARK_BITMAP);

	it('stamps the face one bitmap column at a time, left to right', () => {
		const inked = new Set(cells.map((cell) => cell.col));
		expect(plot.columns).toHaveLength(inked.size);
		// The R's stem is the first column: all seven of its cells, so seven squares.
		expect(subpaths(plot.columns[0] ?? '')).toHaveLength(7);
	});

	it('keeps the brand geometry: same passes, same bounds', () => {
		const geometry = isoMark(cells, { unit: UNIT });
		expect(plot.passes).toHaveLength(geometry.layers.length);
		expect(plot.bounds).toEqual(geometry.bounds);
		expect(subpaths(plot.face)).toHaveLength(cells.length);
	});

	it('draws every hatch line exactly one extrusion long, along the depth axis', () => {
		const lines = plot.passes.flatMap((pass) => [...subpaths(pass.tops), ...subpaths(pass.sides)]);
		expect(lines.length).toBeGreaterThan(0);
		for (const [[x0, y0] = [0, 0], [x1, y1] = [0, 0]] of lines) {
			// One step back in depth is (cos 30°, −½) units: the receding axis.
			expect(x1 - x0).toBeCloseTo(UNIT * COS30, 1);
			expect(y1 - y0).toBeCloseTo(-UNIT / 2, 1);
		}
	});

	it('leaves hatch lines open, so a stroke is never doubled back', () => {
		expect(plot.passes.some((pass) => pass.tops.includes('Z') || pass.sides.includes('Z'))).toBe(
			false
		);
	});

	it('clips to the extrusion faces only', () => {
		const geometry = isoMark(cells, { unit: UNIT });
		const faces = geometry.layers.reduce(
			(total, layer) => total + layer.tops.length + layer.sides.length,
			0
		);
		expect(subpaths(plot.extrusion)).toHaveLength(faces);
	});
});
