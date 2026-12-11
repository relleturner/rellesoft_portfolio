/**
 * `city`: mpls-dashboard. A generic street grid in plan, printed in soft halftone as the
 * dashboard's blurred photograph of the city was, and over it a frosted panel holding a greeting
 * strip and five floating counters for the past seven days: crimes, 311 calls, police incidents,
 * fires and permits. The grid is procedural, not a tracing of any real city, and the counters are
 * unlit segments: the plate states no figures.
 */
import { PLATE_HEIGHT, PLATE_WIDTH, between, round1, type Box, type MotifInput } from './shared.ts';

interface CityBlock {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
	readonly level: number;
	/** A park: printed in the spot ink. */
	readonly park: boolean;
}

/** The five stats, in the dashboard's order. Each counter has its own glyph. */
const STATS = ['crimes', '311', 'police', 'fires', 'permits'] as const;
export type CityStat = (typeof STATS)[number];

interface CityCard {
	readonly stat: CityStat;
	readonly x: number;
	readonly y: number;
	/** Floating height: how far its shadow falls. */
	readonly lift: number;
}

export const CITY_CARD = { width: 214, height: 132 } as const;
export const CITY_PANEL: Box = { x: 236, y: 96, width: 728, height: 404 };

export interface PlateCity {
	readonly blocks: readonly CityBlock[];
	readonly cards: readonly CityCard[];
	readonly box: Box;
}

function streets(next: () => number, length: number, min: number, max: number) {
	const runs: { start: number; size: number }[] = [];
	let at = -between(next, 0, max);
	while (at < length) {
		const size = between(next, min, max);
		runs.push({ start: round1(at), size: round1(size) });
		// Mostly streets; now and then an avenue, twice as wide.
		at += size + (next() < 0.2 ? 24 : 12);
	}
	return runs;
}

export function city({ next, ink }: MotifInput): PlateCity {
	const columns = streets(next, PLATE_WIDTH, 64, 118);
	const rows = streets(next, PLATE_HEIGHT, 48, 86);
	const blocks = rows.flatMap((row) =>
		columns.map((column): CityBlock => ({
			x: column.start,
			y: row.start,
			width: column.size,
			height: row.size,
			// Soft, as the photograph behind the real panel was blurred: mostly the palest tint.
			level: next() < 0.25 && ink.key > 3 ? 2 : 1,
			park: next() < 0.06
		}))
	);

	const gap = 22;
	const inner = CITY_PANEL.x + (CITY_PANEL.width - 3 * CITY_CARD.width - 2 * gap) / 2;
	const top = CITY_PANEL.y + 92;
	const cards = STATS.map((stat, index): CityCard => {
		const second = index >= 3;
		const column = second ? index - 3 : index;
		const x = inner + column * (CITY_CARD.width + gap) + (second ? (CITY_CARD.width + gap) / 2 : 0);
		return {
			stat,
			x: round1(x),
			y: round1(top + (second ? CITY_CARD.height + gap : 0) + between(next, -4, 4)),
			lift: round1(between(next, 8, 16))
		};
	});

	return { blocks, cards, box: CITY_PANEL };
}
