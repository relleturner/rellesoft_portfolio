import { describe, expect, it } from 'vitest';
import {
	MARK_BITMAP,
	boundsOf,
	flatMark,
	isoMark,
	num,
	parseBitmap,
	toPath,
	type Polygon
} from './mark.ts';

const cells = parseBitmap(MARK_BITMAP);

describe('parseBitmap', () => {
	it('reads the owner’s RS as 33 cells on an 11 × 7 grid', () => {
		expect(cells).toHaveLength(33);
		expect(Math.max(...cells.map((cell) => cell.col))).toBe(10);
		expect(Math.max(...cells.map((cell) => cell.row))).toBe(6);
	});

	it('rejects ragged rows and stray characters', () => {
		expect(() => parseBitmap(['##', '#'])).toThrow(/row 1 is 1 wide/);
		expect(() => parseBitmap(['#x'])).toThrow(/Unexpected "x"/);
		expect(() => parseBitmap([])).toThrow(/at least one/);
	});
});

describe('isoMark', () => {
	const unit = 6;
	const cos30 = Math.cos(Math.PI / 6);

	it('sets each front face on the isometric plane: a column steps right and down, a row straight down', () => {
		const { face } = isoMark([{ row: 1, col: 2 }], { unit });
		const [corner] = face[0] ?? [];
		expect(corner?.[0]).toBeCloseTo(2 * unit * cos30);
		expect(corner?.[1]).toBeCloseTo(2 * (unit / 2) + unit);
	});

	it('recedes along the left-hand axis by the requested depth', () => {
		const { layers } = isoMark([{ row: 0, col: 0 }], { unit, depth: 2 });
		const top = layers[0]?.tops[0];
		// The far edge of the top face is the near edge pushed back two cells, up and to the right.
		expect(top?.[3]?.[0]).toBeCloseTo(2 * unit * cos30);
		expect(top?.[3]?.[1]).toBeCloseTo(-unit);
	});

	it('drops faces that press against a neighbour', () => {
		const lone = isoMark([{ row: 0, col: 0 }]);
		const pair = isoMark([
			{ row: 0, col: 0 },
			{ row: 0, col: 1 }
		]);
		const stack = isoMark([
			{ row: 0, col: 0 },
			{ row: 1, col: 0 }
		]);
		const count = (geometry: typeof lone, key: 'tops' | 'sides'): number =>
			geometry.layers.reduce((sum, layer) => sum + layer[key].length, 0);
		expect([count(lone, 'tops'), count(lone, 'sides')]).toEqual([1, 1]);
		// Side by side, the left cell's side face is hidden; stacked, the lower cell's top is.
		expect(count(pair, 'sides')).toBe(1);
		expect(count(stack, 'tops')).toBe(1);
	});

	it('paints far prisms before near ones', () => {
		// Nearness is col − row. These three touch only at corners, so none hides a face of another.
		const far = { row: 2, col: 0 };
		const middle = { row: 1, col: 1 };
		const near = { row: 0, col: 2 };
		const alone = (cell: typeof far): unknown => isoMark([cell]).layers[0];
		expect(isoMark([near, far, middle]).layers).toEqual([alone(far), alone(middle), alone(near)]);
	});

	it('bounds every face it draws', () => {
		const geometry = isoMark(cells);
		const all = [
			...geometry.face,
			...geometry.layers.flatMap((layer) => [...layer.tops, ...layer.sides])
		];
		expect(boundsOf(all)).toEqual(geometry.bounds);
	});

	it('refuses a mark with no depth', () => {
		expect(() => isoMark(cells, { depth: 0 })).toThrow(/positive/);
	});
});

describe('flatMark', () => {
	it('lays the bitmap out square, for sizes too small for isometric cells', () => {
		const { bounds } = flatMark(cells, 2);
		expect(bounds).toEqual({ x: 0, y: 0, width: 22, height: 14 });
	});
});

describe('toPath', () => {
	it('writes each polygon as one closed subpath, rounded to two decimals', () => {
		const square: Polygon = [
			[0, 0],
			[1.005, 0],
			[1.005, 1],
			[0, 1]
		];
		expect(toPath([square], [0.5, -0.004])).toBe('M0.5 0L1.5 0L1.5 1L0.5 1Z');
	});

	it('keeps more digits when asked, for scale factors', () => {
		expect(num(0.123456, 4)).toBe('0.1235');
	});

	it('never prints negative zero', () => {
		expect(num(-0.001)).toBe('0');
	});
});
