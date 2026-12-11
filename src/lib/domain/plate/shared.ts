/**
 * What every plate motif shares: the sheet's size and screen, the seeded stream, and the halftone
 * field. Pure, like the rest of the plate: nothing here reads the clock or `Math.random`.
 */

/** The plate is drawn in this viewBox and cropped to its frame (`slice`), so keep fields central. */
export const PLATE_WIDTH = 1200;
export const PLATE_HEIGHT = 600;
/** Screen pitch: the distance between dot centres, in viewBox units. */
export const PLATE_PITCH = 16;

/**
 * Where a subject must sit to survive every crop. The frame is 2 : 1 on wide screens, 16 : 9 on
 * tablets and 4 : 3 on phones; `slice` keeps the full height and trims the sides, so the narrowest
 * frame shows only the middle 800 units.
 */
export const SAFE = { x: 200, y: 0, width: 800, height: PLATE_HEIGHT } as const;

/**
 * Dot radius per tint level as a fraction of the pitch. Level 0 is bare paper; past 0.5 the
 * dots touch and close up into shadow tone.
 */
export const TINTS = [0, 0.13, 0.21, 0.28, 0.35, 0.42, 0.5, 0.58] as const;
export const DARKEST = TINTS.length - 1;

export interface Box {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

interface DiscBand {
	readonly r: number;
	readonly level: number;
}
interface StripeBand {
	readonly x: number;
	readonly width: number;
	readonly level: number;
}

/** Concentric discs, painted largest first, or parallel stripes in a frame turned by `angle`. */
export type PlateField =
	| {
			readonly shape: 'disc';
			readonly kind: 'sun' | 'rings';
			readonly cx: number;
			readonly cy: number;
			readonly bands: readonly DiscBand[];
	  }
	| {
			readonly shape: 'stripe';
			readonly kind: 'ramp' | 'wave';
			readonly angle: number;
			readonly bands: readonly StripeBand[];
	  };

/** A seeded stream in [0, 1). */
export type Stream = () => number;

/** How much ink each pass may lay down: the darkest tint level of the black and of the spot. */
interface Inking {
	readonly key: number;
	readonly spot: number;
}

/** Everything a motif may draw from. Motifs take their choices from `next`, after the furniture. */
export interface MotifInput {
	readonly next: Stream;
	readonly ink: Inking;
	/** 2–4: a deeper stack prints a busier plate. */
	readonly repeats: number;
}

/** mulberry32: a seeded stream in [0, 1). */
export function stream(seed: number): Stream {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export const round1 = (value: number): number => Math.round(value * 10) / 10;
export const between = (next: Stream, min: number, max: number): number =>
	min + next() * (max - min);
/** A whole number in [min, max]. */
export const count = (next: Stream, min: number, max: number): number =>
	min + Math.floor(next() * (max - min + 1));
export const sign = (next: Stream): -1 | 1 => (next() < 0.5 ? -1 : 1);
export function pick<T>(next: Stream, options: readonly [T, ...T[]]): T {
	return options[Math.floor(next() * options.length)] ?? options[0];
}
/** Clamp a tint level onto the scale. */
export const tint = (level: number): number => Math.max(0, Math.min(DARKEST, Math.round(level)));

/** The smallest box holding every point. */
export function boxOf(points: readonly (readonly [number, number])[]): Box {
	const xs = points.map(([x]) => x);
	const ys = points.map(([, y]) => y);
	const x = Math.min(...xs);
	const y = Math.min(...ys);
	return {
		x: round1(x),
		y: round1(y),
		width: round1(Math.max(...xs) - x),
		height: round1(Math.max(...ys) - y)
	};
}

type FieldKind = PlateField['kind'];
export const KINDS = ['sun', 'rings', 'ramp', 'wave'] as const satisfies readonly FieldKind[];

/** Tint level of a band, `t` running 0 (outer edge) to 1 (centre or far side). */
function profile(kind: FieldKind, t: number, repeats: number, phase: number): number {
	switch (kind) {
		case 'sun':
		case 'ramp':
			return t;
		case 'rings':
			return 0.5 - 0.5 * Math.cos(2 * Math.PI * repeats * t);
		case 'wave':
			return 0.5 + 0.5 * Math.sin(2 * Math.PI * repeats * t + phase);
	}
}

export function field(
	kind: FieldKind,
	next: Stream,
	darkest: number,
	repeats: number,
	width = PLATE_WIDTH,
	height = PLATE_HEIGHT
): PlateField {
	const phase = next() * 2 * Math.PI;
	const level = (t: number) => Math.round(darkest * profile(kind, t, repeats, phase));

	if (kind === 'sun' || kind === 'rings') {
		const count = kind === 'sun' ? 9 : 6 * repeats;
		const reach = between(next, 0.5, 0.8) * width;
		const bands = Array.from({ length: count }, (_, index) => ({
			r: round1(reach * (1 - index / count)),
			level: level(index / (count - 1))
		}));
		return {
			shape: 'disc',
			kind,
			cx: round1(between(next, 0.35, 0.68) * width),
			cy: round1(between(next, 0.3, 0.7) * height),
			bands
		};
	}

	// Stripes cover the diagonal, so any angle leaves no bare corner.
	const span = Math.hypot(width, height);
	const count = kind === 'ramp' ? 10 : 6 * repeats;
	const stripe = span / count;
	const bands = Array.from({ length: count }, (_, index) => ({
		x: round1(-span / 2 + index * stripe),
		width: round1(stripe + 0.5),
		level: level(index / (count - 1))
	}));
	return { shape: 'stripe', kind, angle: Math.round(between(next, -55, 55)), bands };
}

/** A second field kind for the spot pass, never the black's, so the two passes read as two. */
export function otherKind(next: Stream, kind: FieldKind): FieldKind {
	return KINDS[(KINDS.indexOf(kind) + 1 + Math.floor(next() * 3)) % KINDS.length] ?? 'sun';
}

/**
 * The box round a `width` × `height` rectangle centred on (`x`, `y`) and turned `degrees` about
 * its centre, with its shadow falling `shadow` units right and down.
 */
export function turnedBox(
	x: number,
	y: number,
	width: number,
	height: number,
	degrees: number,
	shadow = 0
): Box {
	const turn = (Math.abs(degrees) * Math.PI) / 180;
	const halfWidth = (width * Math.cos(turn) + height * Math.sin(turn)) / 2;
	const halfHeight = (width * Math.sin(turn) + height * Math.cos(turn)) / 2;
	return boxOf([
		[x - halfWidth, y - halfHeight],
		[x + halfWidth + shadow, y + halfHeight + shadow]
	]);
}
