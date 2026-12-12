import { describe, expect, it } from 'vitest';
import { projectFixture } from '#lib/testing/fixtures.ts';
import { PLATE_HEIGHT, PLATE_WIDTH, TINTS, plateFor, seedOf, type PlateField } from './plate.ts';

const source = (overrides: Parameters<typeof projectFixture>[0] = {}) => ({
	...projectFixture(overrides),
	number: '03',
	of: 7
});

const levels = (field: PlateField): number[] => field.bands.map((band) => band.level);

describe('seedOf', () => {
	it('is stable and spreads neighbouring slugs apart', () => {
		expect(seedOf('repo2')).toBe(seedOf('repo2'));
		expect(seedOf('repo2')).not.toBe(seedOf('repo3'));
		expect(seedOf('')).toBe(0x811c9dc5);
	});
});

describe('plateFor', () => {
	it('prints the same plate for the same record, every time', () => {
		expect(plateFor(source({ slug: 'repo2' }))).toEqual(plateFor(source({ slug: 'repo2' })));
	});

	it('prints a different plate for a different project', () => {
		const a = plateFor(source({ slug: 'repo2' }));
		const b = plateFor(source({ slug: 'doorhunter' }));
		expect(a.run).not.toBe(b.run);
		expect(a).not.toEqual(b);
	});

	it('sets black at 45° and the spot a third of the way round, in a different field', () => {
		for (const slug of ['repo2', 'tc4c', 'doorhunter', 'mpls-dashboard', 'kiln', 'game-jams']) {
			const plate = plateFor(source({ slug }));
			expect(plate.key.angle).toBe(45);
			expect([15, 75]).toContain(plate.spot.angle);
			expect(plate.spot.field.kind).not.toBe(plate.key.field.kind);
		}
	});

	it('keeps every tint level on the scale and every field on the sheet', () => {
		for (const slug of ['repo2', 'tc4c', 'doorhunter', 'mpls-dashboard', 'kiln', 'game-jams']) {
			const plate = plateFor(source({ slug }));
			for (const screen of [plate.key, plate.spot]) {
				for (const level of levels(screen.field)) {
					expect(level).toBeGreaterThanOrEqual(0);
					expect(level).toBeLessThan(TINTS.length);
				}
				if (screen.field.shape === 'disc') {
					expect(screen.field.cx).toBeGreaterThan(PLATE_WIDTH * 0.3);
					expect(screen.field.cx).toBeLessThan(PLATE_WIDTH * 0.7);
					expect(screen.field.cy).toBeGreaterThan(0);
					expect(screen.field.cy).toBeLessThan(PLATE_HEIGHT);
					const radii = screen.field.bands.map((band) => band.r);
					expect(radii).toEqual([...radii].sort((a, b) => b - a));
				}
			}
		}
	});

	it('lets the status set the ink: a proof carries little black, shipped work prints in register', () => {
		const proof = plateFor(source({ slug: 'kiln', status: 'coming-soon', stack: [] }));
		expect(Math.max(...levels(proof.key.field))).toBeLessThanOrEqual(3);

		const shipped = plateFor(source({ slug: 'kiln', status: 'shipped' }));
		const experiment = plateFor(source({ slug: 'kiln', status: 'experiment' }));
		expect(Math.abs(shipped.register.dx)).toBeLessThanOrEqual(5);
		expect(Math.abs(experiment.register.dx)).toBeGreaterThanOrEqual(14);
	});

	it('states the catalogue number, slug, year, status and run on the slug line', () => {
		const plate = plateFor(source({ slug: 'repo2', year: 2026, status: 'active' }));
		expect(plate.slugLine).toEqual([
			'No. 03 / 07',
			'REPO2',
			'2026',
			'Active',
			`K 45° · A ${String(plate.spot.angle)}°`,
			`Run ${plate.run}`
		]);
		expect(plate.run).toMatch(/^[0-9A-F]{4}$/);
	});

	it("prints a card only when the record asks for one, with the seeded plate's furniture", () => {
		const seeded = plateFor(source({ slug: 'tc4c', status: 'shipped' }));
		expect(seeded.subject).toBeUndefined();

		const card = plateFor(source({ slug: 'tc4c', status: 'shipped', plate: { motif: 'card' } }));
		expect(card.run).toBe(seeded.run);
		expect(card.register).toEqual(seeded.register);
		expect(card.slugLine).toEqual(seeded.slugLine);
		expect(card.subject?.motif).toBe('card');
	});

	it('tilts every card a little, never square and never steep, with stats on a 0–1 scale', () => {
		for (const slug of ['tc4c', 'repo2', 'kiln', 'game-jams', 'a', 'b', 'c']) {
			const subject = plateFor(source({ slug, plate: { motif: 'card' } })).subject;
			const card = subject?.motif === 'card' ? subject : undefined;
			expect(Math.abs(card?.tilt ?? 0)).toBeGreaterThanOrEqual(3);
			expect(Math.abs(card?.tilt ?? 99)).toBeLessThanOrEqual(7);
			expect(card?.stats).toHaveLength(4);
			for (const stat of card?.stats ?? []) {
				expect(stat).toBeGreaterThan(0);
				expect(stat).toBeLessThanOrEqual(1);
			}
			expect(card?.art.spot.kind).not.toBe(card?.art.key.kind);
		}
	});

	it("keeps TC4C's card exactly as it was first printed", () => {
		const tc4c = {
			...projectFixture({
				slug: 'tc4c',
				status: 'shipped',
				year: 2024,
				stack: [
					'React',
					'Vite',
					'Tailwind CSS',
					'Redux Toolkit',
					'Motion',
					'Express',
					'Node.js',
					'MongoDB'
				],
				plate: { motif: 'card' }
			}),
			number: '04',
			of: 10
		};
		const plate = plateFor(tc4c);
		expect(plate.run).toBe('43C4');
		// The snapshot was taken before the plate learned other motifs; the card has not moved.
		const { motif, ...card } = plate.subject ?? { motif: undefined };
		expect(motif).toBe('card');
		expect(card).toMatchSnapshot();
	});

	it('leaves the catalogue number off when the project has none', () => {
		const plate = plateFor({ ...projectFixture({ slug: 'kiln' }), number: undefined });
		expect(plate.slugLine[0]).toBe('KILN');
	});
});
