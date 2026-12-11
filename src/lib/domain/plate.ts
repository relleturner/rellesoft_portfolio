/**
 * The hero plate of a case study: a two-ink halftone print generated from the project's own
 * record. Nothing here is random at run time. The slug seeds every choice, so a project always
 * prints the same plate, the server and the browser agree on it, and a test can pin it down.
 *
 * A plate is two screens (black key, acid spot), each a field of tint bands filled with a dot
 * screen at its own angle, plus the misregistration of the acid pass. The record shapes it:
 * status decides how much ink and how far out of register, the stack decides how many bands
 * repeat, and the slug line states the catalogue number, year and run.
 */
import type { ProjectSummary } from './project.ts';

/** The plate is drawn in this viewBox and cropped to its frame (`slice`), so keep fields central. */
export const PLATE_WIDTH = 1200;
export const PLATE_HEIGHT = 600;
/** Screen pitch: the distance between dot centres, in viewBox units. */
export const PLATE_PITCH = 16;

/**
 * Dot radius per tint level as a fraction of the pitch. Level 0 is bare paper; past 0.5 the
 * dots touch and close up into shadow tone.
 */
export const TINTS = [0, 0.13, 0.21, 0.28, 0.35, 0.42, 0.5, 0.58] as const;
const DARKEST = TINTS.length - 1;

/** Classic angles: black at 45°, the spot ink a third of the way round. */
type ScreenAngle = 15 | 45 | 75;
export type DotShape = 'round' | 'square' | 'line';

export interface DiscBand {
	readonly r: number;
	readonly level: number;
}
export interface StripeBand {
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

export interface PlateScreen {
	readonly angle: ScreenAngle;
	readonly dot: DotShape;
	readonly field: PlateField;
}

/** The card plate's card, in its own units, centred on the plate. Portrait, 5 : 7. */
export const CARD_WIDTH = 340;
export const CARD_HEIGHT = 476;
/** The art window on the card's face. */
export const CARD_ART_WIDTH = 288;
export const CARD_ART_HEIGHT = 196;

/**
 * An original trading card (no real game's frame): a rounded card, a name bar, an art window
 * printed as its own small duotone, a block of stat bars and a set number. The values are
 * ornament drawn from the seed, never claims about the project.
 */
export interface PlateCard {
	/** Degrees off square; never square, never steep. */
	readonly tilt: number;
	readonly art: { readonly key: PlateField; readonly spot: PlateField };
	/** Stat bar lengths, 0–1. */
	readonly stats: readonly number[];
}

export interface Plate {
	/** Four hex digits of the seed, printed as the run number. */
	readonly run: string;
	readonly key: PlateScreen;
	readonly spot: PlateScreen;
	/** Offset of the acid pass from the black, in viewBox units. */
	readonly register: { readonly dx: number; readonly dy: number };
	/** The printer's slug line, in reading order. */
	readonly slugLine: readonly string[];
	/** Present when the plate depicts a card (`plate: { motif: card }`). */
	readonly card?: PlateCard;
}

export type PlateSource = Pick<ProjectSummary, 'slug' | 'year' | 'status' | 'stack'> &
	Partial<Pick<ProjectSummary, 'plate'>> & {
		/** Zero-padded catalogue number, e.g. `03`. */
		readonly number?: string | undefined;
		readonly of?: number | undefined;
	};

/** FNV-1a, 32-bit: small, stable and well spread for short strings like slugs. */
export function seedOf(text: string): number {
	let hash = 0x811c9dc5;
	for (let index = 0; index < text.length; index += 1) {
		hash ^= text.charCodeAt(index);
		hash = Math.imul(hash, 0x01000193);
	}
	return hash >>> 0;
}

/** mulberry32: a seeded stream in [0, 1). */
function stream(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const round1 = (value: number) => Math.round(value * 10) / 10;
const between = (next: () => number, min: number, max: number) => min + next() * (max - min);
function pick<T>(next: () => number, options: readonly [T, ...T[]]): T {
	return options[Math.floor(next() * options.length)] ?? options[0];
}

/**
 * How the record inks the plate. Shipped work prints in register; experiments drift; work that
 * is not here yet is a proof, with little black; archived work has faded.
 */
const PRESS = {
	active: { key: DARKEST, spot: DARKEST, drift: [6, 12] },
	shipped: { key: DARKEST, spot: DARKEST - 1, drift: [2, 5] },
	experiment: { key: DARKEST - 1, spot: DARKEST, drift: [14, 24] },
	'coming-soon': { key: 3, spot: DARKEST, drift: [6, 12] },
	archived: { key: 4, spot: 3, drift: [3, 8] }
} as const satisfies Record<
	ProjectSummary['status'],
	{ key: number; spot: number; drift: readonly [number, number] }
>;

type FieldKind = PlateField['kind'];
const KINDS = ['sun', 'rings', 'ramp', 'wave'] as const satisfies readonly FieldKind[];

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

function field(
	kind: FieldKind,
	next: () => number,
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

const STATUS_WORD = {
	active: 'Active',
	shipped: 'Shipped',
	experiment: 'Experiment',
	'coming-soon': 'Proof',
	archived: 'Archived'
} as const satisfies Record<ProjectSummary['status'], string>;

export function plateFor(source: PlateSource): Plate {
	const seed = seedOf(source.slug);
	const next = stream(seed);
	const press = PRESS[source.status];
	/** More stack, more repeats: a deep stack prints a busier plate (2–4 repeats). */
	const repeats = Math.min(4, Math.max(2, Math.ceil(source.stack.length / 2)));

	const keyKind = pick(next, KINDS);
	// The spot ink never repeats the black's field, so the two passes always read as two.
	const spotKind = KINDS[(KINDS.indexOf(keyKind) + 1 + Math.floor(next() * 3)) % KINDS.length];
	const key: PlateScreen = {
		angle: 45,
		dot: pick(next, ['round', 'round', 'square', 'line']),
		field: field(keyKind, next, press.key, repeats)
	};
	const spot: PlateScreen = {
		angle: pick(next, [15, 75]),
		dot: 'round',
		field: field(spotKind ?? 'sun', next, press.spot, repeats)
	};

	const [low, high] = press.drift;
	const sign = () => (next() < 0.5 ? -1 : 1);
	const register = {
		dx: round1(sign() * between(next, low, high)),
		dy: round1(sign() * between(next, low, high) * 0.6)
	};

	const run = seed.toString(16).padStart(8, '0').slice(0, 4).toUpperCase();
	const catalogue =
		source.number === undefined
			? undefined
			: `No. ${source.number}${source.of === undefined ? '' : ` / ${String(source.of).padStart(2, '0')}`}`;
	const slugLine = [
		catalogue,
		source.slug.toUpperCase(),
		String(source.year),
		STATUS_WORD[source.status],
		`K ${String(key.angle)}° · A ${String(spot.angle)}°`,
		`Run ${run}`
	].filter((part): part is string => part !== undefined);

	if (source.plate?.motif !== 'card') return { run, key, spot, register, slugLine };

	// Drawn last, so a card plate's furniture (run, angles, register) is the seeded plate's own.
	const tilt = round1(sign() * between(next, 3, 7));
	const artKey = pick(next, KINDS);
	const artSpot = KINDS[(KINDS.indexOf(artKey) + 1 + Math.floor(next() * 3)) % KINDS.length];
	const card: PlateCard = {
		tilt,
		art: {
			key: field(artKey, next, press.key, repeats, CARD_ART_WIDTH, CARD_ART_HEIGHT),
			spot: field(artSpot ?? 'sun', next, press.spot, repeats, CARD_ART_WIDTH, CARD_ART_HEIGHT)
		},
		stats: Array.from({ length: 4 }, () => round1(between(next, 0.25, 1) * 100) / 100)
	};
	return { run, key, spot, register, slugLine, card };
}
