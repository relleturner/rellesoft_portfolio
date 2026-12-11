import { describe, expect, it } from 'vitest';
import type { PlateMotif } from '#lib/domain/project.ts';
import { projectFixture } from '#lib/testing/fixtures.ts';
import { plateFor, type PlateSubject } from '../plate.ts';
import { CARTRIDGE, SPRITE_SIZE } from './cartridges.ts';
import { CITY_CARD, CITY_PANEL } from './city.ts';
import { GATE } from './gate.ts';
import { SCHEMA_FIELDS } from './schema.ts';
import { DARKEST, PLATE_HEIGHT, PLATE_WIDTH, SAFE, type Box } from './shared.ts';
import { RUN, TRUNK } from './transit.ts';

const SLUGS = ['repo2', 'doorhunter', 'gatehouse', 'mpls-dashboard', 'lrt-visualizer', 'a', 'zz'];
const STATUSES = ['active', 'shipped', 'experiment', 'coming-soon', 'archived'] as const;
const MOTIFS = [
	'signal',
	'world',
	'gate',
	'city',
	'transit',
	'cartridges',
	'browser',
	'schema',
	'mark'
] as const satisfies readonly Exclude<PlateMotif, 'seeded' | 'card'>[];
type Motif = (typeof MOTIFS)[number];

const source = (slug: string, motif: PlateMotif, status: (typeof STATUSES)[number] = 'active') => ({
	...projectFixture({ slug, status, plate: { motif } }),
	number: '03',
	of: 9
});

function subject<M extends Motif>(motif: M, slug: string, status?: (typeof STATUSES)[number]) {
	const printed = plateFor(source(slug, motif, status)).subject;
	if (printed?.motif !== motif) throw new Error(`expected a ${motif} subject`);
	return printed as Extract<PlateSubject, { motif: M }>;
}

const inside = (box: Box, frame: Box) => {
	expect(box.x).toBeGreaterThanOrEqual(frame.x);
	expect(box.y).toBeGreaterThanOrEqual(frame.y);
	expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
	expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height);
};
const SHEET: Box = { x: 0, y: 0, width: PLATE_WIDTH, height: PLATE_HEIGHT };

/** Ray casting: whether a point lies inside a convex or concave polygon. */
function within(
	[x, y]: readonly [number, number],
	polygon: readonly (readonly [number, number])[]
) {
	let hit = false;
	for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
		const [xi, yi] = polygon[i] ?? [0, 0];
		const [xj, yj] = polygon[j] ?? [0, 0];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
	}
	return hit;
}

describe('plate subjects', () => {
	it.each(MOTIFS)(
		'prints %s the same way every time, and differently for another slug',
		(motif) => {
			expect(plateFor(source('repo2', motif))).toEqual(plateFor(source('repo2', motif)));
			expect(plateFor(source('repo2', motif)).subject).not.toEqual(
				plateFor(source('doorhunter', motif)).subject
			);
		}
	);

	it.each(MOTIFS)("keeps the seeded plate's furniture under %s", (motif) => {
		for (const slug of SLUGS) {
			const seeded = plateFor(source(slug, 'seeded'));
			const printed = plateFor(source(slug, motif));
			expect(printed.run).toBe(seeded.run);
			expect(printed.key).toEqual(seeded.key);
			expect(printed.spot).toEqual(seeded.spot);
			expect(printed.register).toEqual(seeded.register);
			expect(printed.slugLine).toEqual(seeded.slugLine);
			expect(printed.subject?.motif).toBe(motif);
		}
	});

	it.each(MOTIFS)('keeps %s on the sheet, for every slug and every status', (motif) => {
		for (const slug of SLUGS) {
			for (const status of STATUSES) inside(subject(motif, slug, status).box, SHEET);
		}
	});

	it.each(['world', 'gate', 'city', 'cartridges', 'browser', 'schema', 'mark'] as const)(
		'keeps the %s object inside the narrowest crop',
		(motif) => {
			for (const slug of SLUGS) inside(subject(motif, slug).box, SAFE);
		}
	);
});

describe('signal', () => {
	it('quantizes the black marks to a few steps, on a full lattice', () => {
		for (const slug of SLUGS) {
			const { marks, sessions } = subject('signal', slug);
			expect(marks).toHaveLength(21 * 10);
			const levels = new Set(marks.map((mark) => mark.level));
			expect(levels.size).toBeLessThanOrEqual(4);
			for (const level of levels) expect(level).toBeLessThanOrEqual(DARKEST);
			expect(sessions.length).toBeGreaterThanOrEqual(4);
			expect(sessions.length).toBeLessThanOrEqual(6);
			for (const { x } of sessions) {
				expect(x).toBeGreaterThanOrEqual(SAFE.x);
				expect(x).toBeLessThanOrEqual(SAFE.x + SAFE.width);
			}
		}
	});

	it('prints a proof with less black than an active project', () => {
		const proof = subject('signal', 'repo2', 'coming-soon');
		expect(Math.max(...proof.marks.map((mark) => mark.level))).toBeLessThanOrEqual(3);
	});
});

describe('world', () => {
	it('stands every door on its island, and flies at most one flag', () => {
		for (const slug of SLUGS) {
			const { islands } = subject('world', slug);
			expect(islands).toHaveLength(3);
			expect(islands.filter((island) => island.flag).length).toBeLessThanOrEqual(1);
			for (const island of islands) {
				expect(island.doors.length).toBeGreaterThanOrEqual(1);
				expect(island.doors.length).toBeLessThanOrEqual(3);
				for (const { frame } of island.doors) {
					const [a, b] = frame;
					if (a === undefined || b === undefined) throw new Error('a door has a sill');
					// The middle of the sill is on the island's top face.
					expect(within([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], island.top)).toBe(true);
				}
			}
		}
	});
});

describe('gate', () => {
	it('mirrors only what a reader may see', () => {
		for (const slug of SLUGS) {
			const { lines, hold } = subject('gate', slug);
			const newest = lines.at(-1);
			expect(newest?.speaker.kind).toBe('visitor');
			expect(newest?.mirrored).toBe(false);
			lines.forEach((line, index) => {
				if (line.speaker.kind === 'house') expect(line.mirrored).toBe(false);
				if (line.speaker.kind === 'greeter') {
					expect(lines[index - 1]?.speaker.kind).toBe('visitor');
					expect(line.mirrored).toBe(lines[index - 1]?.mirrored);
				}
			});
			expect(hold.elapsed).toBeGreaterThan(0);
			expect(hold.elapsed).toBeLessThan(1);
			expect(hold.x).toBe(GATE.x);
			expect(hold.y).toBeLessThan(GATE.base);
			expect(hold.y).toBeGreaterThan(GATE.spring);
		}
	});
});

describe('city', () => {
	it('floats the five counters, in order, inside the panel', () => {
		for (const slug of SLUGS) {
			const { cards, blocks } = subject('city', slug);
			expect(cards.map((card) => card.stat)).toEqual([
				'crimes',
				'311',
				'police',
				'fires',
				'permits'
			]);
			for (const card of cards) {
				inside(
					{
						x: card.x,
						y: card.y,
						width: CITY_CARD.width + card.lift,
						height: CITY_CARD.height + card.lift
					},
					CITY_PANEL
				);
			}
			expect(blocks.length).toBeGreaterThan(40);
		}
	});
});

describe('transit', () => {
	it('runs two lines, one per ink, along one shared trunk inside the crop', () => {
		for (const slug of SLUGS) {
			const { lines, trains, stations } = subject('transit', slug);
			expect(lines.map((line) => line.ink)).toEqual(['k', 'a']);
			const trunks = lines.map((line) => [line.points[2], line.points[3]]);
			for (const [from, to] of trunks) {
				expect((to?.[0] ?? 0) - (from?.[0] ?? 0)).toBeCloseTo(TRUNK, 6);
				expect(from?.[0]).toBeGreaterThanOrEqual(SAFE.x);
				expect(to?.[0]).toBeLessThanOrEqual(SAFE.x + SAFE.width);
			}
			const running = trains.filter((train) => train.runs);
			expect(running).toHaveLength(2);
			expect(RUN).toBeLessThan(TRUNK);
			for (const train of running) {
				const end = train.x + train.heading * RUN;
				expect(Math.min(train.x, end)).toBeGreaterThanOrEqual(trunks[0]?.[0]?.[0] ?? 0);
				expect(Math.max(train.x, end)).toBeLessThanOrEqual(trunks[0]?.[1]?.[0] ?? 0);
			}
			expect(stations.filter((station) => station.kind === 'terminal')).toHaveLength(4);
		}
	});
});

describe('cartridges', () => {
	it('prints two original sprites, each with a closed outline', () => {
		for (const slug of SLUGS) {
			const { cartridges } = subject('cartridges', slug);
			expect(cartridges.map((cartridge) => cartridge.label)).toEqual([
				'JAM 01 · 3 WK',
				'JAM 02 · 1 WK'
			]);
			for (const cartridge of cartridges) {
				for (const { x, y } of [...cartridge.pixels, ...cartridge.specks]) {
					expect(x).toBeGreaterThanOrEqual(0);
					expect(x).toBeLessThan(SPRITE_SIZE);
					expect(y).toBeGreaterThanOrEqual(0);
					expect(y).toBeLessThan(SPRITE_SIZE);
				}
				// Every corner of a closed outline is met by an even number of edges.
				const degree = new Map<string, number>();
				for (const [x1, y1, x2, y2] of cartridge.outline) {
					for (const end of [`${String(x1)},${String(y1)}`, `${String(x2)},${String(y2)}`]) {
						degree.set(end, (degree.get(end) ?? 0) + 1);
					}
				}
				for (const edges of degree.values()) expect(edges % 2).toBe(0);
				const filled = new Set(cartridge.pixels.map(({ x, y }) => `${String(x)},${String(y)}`));
				for (const { x, y } of cartridge.specks) {
					expect(filled.has(`${String(x)},${String(y)}`)).toBe(false);
				}
			}
			expect(CARTRIDGE.width).toBeLessThan(CARTRIDGE.height);
		}
	});
});

describe('browser', () => {
	it('tilts the window only a little, and keeps one link current', () => {
		for (const slug of SLUGS) {
			const { tilt, current, flip } = subject('browser', slug);
			expect(Math.abs(tilt)).toBeGreaterThanOrEqual(1.5);
			expect(Math.abs(tilt)).toBeLessThanOrEqual(3);
			expect([0, 1, 2, 3]).toContain(current);
			expect(flip.turn).toBeGreaterThan(0);
			expect(flip.turn).toBeLessThan(1);
		}
	});
});

describe('schema', () => {
	it('files three of the four posts under projects, and declares the categories field', () => {
		for (const slug of SLUGS) {
			const { posts } = subject('schema', slug);
			expect(posts).toHaveLength(4);
			expect(posts.filter((post) => post.project)).toHaveLength(3);
		}
		expect(SCHEMA_FIELDS.map((field) => field.name)).toContain('categories');
	});
});

describe('mark', () => {
	it('prints the mark large, centred within a little', () => {
		for (const slug of SLUGS) {
			const { box } = subject('mark', slug);
			expect(box.height).toBeGreaterThan(PLATE_HEIGHT * 0.6);
			expect(Math.abs(box.x + box.width / 2 - PLATE_WIDTH / 2)).toBeLessThan(80);
		}
	});
});
