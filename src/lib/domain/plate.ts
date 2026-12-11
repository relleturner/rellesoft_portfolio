/**
 * The hero plate of a case study: a two-ink halftone print generated from the project's own
 * record. Nothing here is random at run time. The slug seeds every choice, so a project always
 * prints the same plate, the server and the browser agree on it, and a test can pin it down.
 *
 * A plate is two screens (black key, acid spot), each a field of tint bands filled with a dot
 * screen at its own angle, plus the misregistration of the acid pass. The record shapes it:
 * status decides how much ink and how far out of register, the stack decides how many bands
 * repeat, and the slug line states the catalogue number, year and run.
 *
 * A record may also name a subject (`plate: { motif: … }`): the project's own object, printed as
 * a proof over that same furniture. Each motif lives in `plate/<motif>.ts`.
 */
import type { PlateMotif, ProjectSummary } from './project.ts';
import { browser } from './plate/browser.ts';
import { card } from './plate/card.ts';
import { cartridges } from './plate/cartridges.ts';
import { city } from './plate/city.ts';
import { gate } from './plate/gate.ts';
import { mark } from './plate/mark.ts';
import {
	DARKEST,
	KINDS,
	between,
	field,
	otherKind,
	pick,
	round1,
	sign,
	stream,
	type MotifInput,
	type PlateField
} from './plate/shared.ts';
import { schema } from './plate/schema.ts';
import { signal } from './plate/signal.ts';
import { transit } from './plate/transit.ts';
import { world } from './plate/world.ts';

export { PLATE_HEIGHT, PLATE_PITCH, PLATE_WIDTH, TINTS, type PlateField } from './plate/shared.ts';

/** Classic angles: black at 45°, the spot ink a third of the way round. */
type ScreenAngle = 15 | 45 | 75;
type DotShape = 'round' | 'square' | 'line';

export interface PlateScreen {
	readonly angle: ScreenAngle;
	readonly dot: DotShape;
	readonly field: PlateField;
}

/**
 * Every subject a plate can depict, by motif. Each is drawn from the slug's stream after the
 * furniture, so the run, the screen angles and the register are the seeded plate's own.
 */
const SUBJECTS = {
	card,
	signal,
	world,
	gate,
	city,
	transit,
	cartridges,
	browser,
	schema,
	mark
} as const satisfies Record<Exclude<PlateMotif, 'seeded'>, (input: MotifInput) => object>;

type Subjects = typeof SUBJECTS;
export type PlateSubject = {
	[Motif in keyof Subjects]: { readonly motif: Motif } & ReturnType<Subjects[Motif]>;
}[keyof Subjects];

export interface Plate {
	/** Four hex digits of the seed, printed as the run number. */
	readonly run: string;
	readonly key: PlateScreen;
	readonly spot: PlateScreen;
	/** Offset of the acid pass from the black, in viewBox units. */
	readonly register: { readonly dx: number; readonly dy: number };
	/** The printer's slug line, in reading order. */
	readonly slugLine: readonly string[];
	/** What the plate depicts, when the record names a subject (`plate: { motif: card }`). */
	readonly subject?: PlateSubject;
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
	const spotKind = otherKind(next, keyKind);
	const key: PlateScreen = {
		angle: 45,
		dot: pick(next, ['round', 'round', 'square', 'line']),
		field: field(keyKind, next, press.key, repeats)
	};
	const spot: PlateScreen = {
		angle: pick(next, [15, 75]),
		dot: 'round',
		field: field(spotKind, next, press.spot, repeats)
	};

	const [low, high] = press.drift;
	const register = {
		dx: round1(sign(next) * between(next, low, high)),
		dy: round1(sign(next) * between(next, low, high) * 0.6)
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

	const motif = source.plate?.motif ?? 'seeded';
	if (motif === 'seeded') return { run, key, spot, register, slugLine };

	// Drawn last, so a subject's furniture (run, angles, register) is the seeded plate's own.
	const input: MotifInput = { next, ink: { key: press.key, spot: press.spot }, repeats };
	const subject = { motif, ...SUBJECTS[motif](input) } as PlateSubject;
	return { run, key, spot, register, slugLine, subject };
}
