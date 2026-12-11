/**
 * `cartridges`: the game jams, as two cartridges side by side, each with a sprite drawn for this
 * plate on a 16 × 16 pixel grid. One is a snowman in a scarf in falling snow, for the winter jam;
 * the other is a candy pipe filling a crate, for the candy factory. Original pixel art and a
 * generic cartridge: nothing from any real game or console.
 */
import {
	between,
	boxOf,
	count,
	round1,
	sign,
	turnedBox,
	type Box,
	type MotifInput
} from './shared.ts';

/** `#` black ink, `+` spot ink, `o` paper inside the outline, `.` bare. */
const SNOWMAN = [
	'......####......',
	'......####......',
	'.....######.....',
	'.....oooooo.....',
	'.....o#oo#o.....',
	'.....ooooo++....',
	'......oooo......',
	'....++++++++....',
	'....+ooo#ooo....',
	'...oooooooooo...',
	'...ooooo#oooo...',
	'...oooooooooo...',
	'...ooooo#oooo...',
	'....oooooooo....',
	'.....oooooo.....',
	'................'
] as const;

const CRATE = [
	'ooooooo.........',
	'ooooooo.........',
	'.....oo.........',
	'....####........',
	'................',
	'....#++#........',
	'..#++##++#.#++#.',
	'.##############.',
	'.#ooo#oooo#ooo#.',
	'.#ooo#oooo#ooo#.',
	'.#ooo#oooo#ooo#.',
	'.#ooo#oooo#ooo#.',
	'.#ooo#oooo#ooo#.',
	'.#ooo#oooo#ooo#.',
	'.#ooo#oooo#ooo#.',
	'.##############.'
] as const;

export const SPRITE_SIZE = 16;
export const CARTRIDGE = { width: 252, height: 318 } as const;

type Ink = '#' | '+' | 'o';
interface Pixel {
	readonly x: number;
	readonly y: number;
	readonly ink: Ink;
}

interface Cartridge {
	readonly x: number;
	readonly y: number;
	readonly tilt: number;
	readonly pixels: readonly Pixel[];
	/** Unit edges between a filled pixel and a bare one: the sprite's outline. */
	readonly outline: readonly (readonly [number, number, number, number])[];
	/** Small pixels in the bare cells: snow, or candy on its way down. */
	readonly specks: readonly Pixel[];
	readonly label: string;
}

export interface PlateCartridges {
	readonly cartridges: readonly [Cartridge, Cartridge];
	readonly box: Box;
}

function parseSprite(rows: readonly string[]): Pixel[] {
	return rows.flatMap((row, y) => {
		if (row.length !== SPRITE_SIZE || rows.length !== SPRITE_SIZE) {
			throw new Error(`A sprite is ${String(SPRITE_SIZE)} pixels square.`);
		}
		return Array.from({ length: row.length }, (_, x) => row.charAt(x)).flatMap(
			(char, x): Pixel[] => {
				if (char === '.') return [];
				if (char === '#' || char === '+' || char === 'o') return [{ x, y, ink: char }];
				throw new Error(`Unexpected "${char}" in sprite row ${String(y)}.`);
			}
		);
	});
}

function outlineOf(pixels: readonly Pixel[]) {
	const filled = new Set(pixels.map(({ x, y }) => `${String(x)},${String(y)}`));
	const bare = (x: number, y: number) => !filled.has(`${String(x)},${String(y)}`);
	return pixels.flatMap(({ x, y }) => {
		const edges: [number, number, number, number][] = [];
		if (bare(x, y - 1)) edges.push([x, y, x + 1, y]);
		if (bare(x + 1, y)) edges.push([x + 1, y, x + 1, y + 1]);
		if (bare(x, y + 1)) edges.push([x, y + 1, x + 1, y + 1]);
		if (bare(x - 1, y)) edges.push([x, y, x, y + 1]);
		return edges;
	});
}

function specks(
	next: () => number,
	pixels: readonly Pixel[],
	amount: number,
	area: { x: [number, number]; y: [number, number] },
	ink: Ink
): Pixel[] {
	const taken = new Set(pixels.map(({ x, y }) => `${String(x)},${String(y)}`));
	const out: Pixel[] = [];
	for (let tries = 0; out.length < amount && tries < amount * 12; tries += 1) {
		const x = count(next, area.x[0], area.x[1]);
		const y = count(next, area.y[0], area.y[1]);
		const key = `${String(x)},${String(y)}`;
		if (taken.has(key)) continue;
		taken.add(key);
		out.push({ x, y, ink });
	}
	return out;
}

export function cartridges({ next }: MotifInput): PlateCartridges {
	const snowman = parseSprite(SNOWMAN);
	const crate = parseSprite(CRATE);
	const lean = sign(next);
	const make = (pixels: Pixel[], side: -1 | 1, label: string, bits: Pixel[]): Cartridge => ({
		x: round1(600 + side * 172 + between(next, -10, 10)),
		y: round1(300 + between(next, -14, 14)),
		tilt: round1(side * lean * between(next, 2, 5)),
		pixels,
		outline: outlineOf(pixels),
		specks: bits,
		label
	});

	const left = make(
		snowman,
		-1,
		'JAM 01 · 3 WK',
		specks(next, snowman, count(next, 9, 13), { x: [0, 15], y: [0, 15] }, '#')
	);
	const right = make(
		crate,
		1,
		'JAM 02 · 1 WK',
		specks(next, crate, 1, { x: [5, 6], y: [4, 4] }, '+')
	);

	const boxes = [left, right].map(({ x, y, tilt }) =>
		turnedBox(x, y, CARTRIDGE.width, CARTRIDGE.height, tilt, 20)
	);
	return {
		cartridges: [left, right],
		box: boxOf(
			boxes.flatMap((box): [number, number][] => [
				[box.x, box.y],
				[box.x + box.width, box.y + box.height]
			])
		)
	};
}
