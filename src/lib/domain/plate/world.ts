/**
 * `world`: Doorhunter's World, as a plan in isometric. Employers are islands, the jobs on them
 * stand as doors, ajar with the spot ink behind them, and one island carries the landmark an
 * application leaves. Symbolic only: no real employers, jobs or counts.
 */
import {
	PLATE_HEIGHT,
	PLATE_WIDTH,
	between,
	boxOf,
	count,
	pick,
	round1,
	type Box,
	type MotifInput
} from './shared.ts';

type Point = readonly [number, number];
type Polygon = readonly Point[];

/** Edge of one island cell on the page. */
const UNIT = 58;
const COS30 = Math.cos(Math.PI / 6);
const DOOR = { width: 0.46, height: 1.15, inset: 0.27 } as const;
const POLE = 1.9;

interface WorldDoor {
	/** The doorway, standing on the island's top. */
	readonly frame: Polygon;
	/** The open door leaf, swung out toward the viewer. */
	readonly leaf: Polygon;
}

interface WorldIsland {
	readonly top: Polygon;
	/** The two faces toward the viewer: right-hand (+x) and left-hand (+y). */
	readonly right: Polygon;
	readonly left: Polygon;
	/** The island's outline, for its halftone shadow on the water. */
	readonly silhouette: Polygon;
	/** Back to front. */
	readonly doors: readonly WorldDoor[];
	readonly flag?: { readonly pole: Polygon; readonly pennant: Polygon };
}

export interface PlateWorld {
	/** Back to front. */
	readonly islands: readonly WorldIsland[];
	/** Short swell lines on the water. */
	readonly swell: readonly Polygon[];
	readonly box: Box;
}

export function world({ next }: MotifInput): PlateWorld {
	const origin = { x: PLATE_WIDTH / 2, y: PLATE_HEIGHT / 2 + 50 };
	const at = (x: number, y: number, z: number): Point => [
		round1(origin.x + (x - y) * COS30 * UNIT),
		round1(origin.y + ((x + y) / 2 - z) * UNIT)
	];
	/** The ground point (z = 0) that projects to a page offset from the origin. */
	const ground = (sx: number, sy: number) => {
		const a = sx / (COS30 * UNIT);
		const b = (2 * sy) / UNIT;
		return { x: (a + b) / 2, y: (b - a) / 2 };
	};

	const flagAt = Math.floor(next() * 3);
	const islands = [-250, 0, 250].map((offset, index): { depth: number; island: WorldIsland } => {
		// Two by two, or two by three either way: big enough for three doors, small enough to keep
		// the three islands apart.
		const [w, d] = pick<readonly [number, number]>(next, [
			[2, 2],
			[2, 3],
			[3, 2]
		]);
		const h = between(next, 0.6, 1);
		const centre = ground(
			offset + between(next, -10, 10),
			(index === 1 ? -55 : 10) + between(next, -22, 22)
		);
		const x0 = centre.x - w / 2;
		const y0 = centre.y - d / 2;

		const cells = Array.from({ length: w * d }, (_, cell) => ({
			i: cell % w,
			j: Math.floor(cell / w)
		}));
		// Shuffle the cells, then the first few hold doors and the next one a flag.
		for (let k = cells.length - 1; k > 0; k -= 1) {
			const swap = Math.floor(next() * (k + 1));
			[cells[k], cells[swap]] = [cells[swap] ?? { i: 0, j: 0 }, cells[k] ?? { i: 0, j: 0 }];
		}
		const doorCount = count(next, 1, Math.min(3, cells.length - 1));
		const doors = cells
			.slice(0, doorCount)
			.sort((a, b) => a.i + a.j - (b.i + b.j))
			.map(({ i, j }): WorldDoor => {
				const x = x0 + i + DOOR.inset;
				const y = y0 + j + 0.62;
				return {
					frame: [
						at(x, y, h),
						at(x + DOOR.width, y, h),
						at(x + DOOR.width, y, h + DOOR.height),
						at(x, y, h + DOOR.height)
					],
					leaf: [
						at(x, y, h),
						at(x, y + DOOR.width * 0.8, h),
						at(x, y + DOOR.width * 0.8, h + DOOR.height),
						at(x, y, h + DOOR.height)
					]
				};
			});
		const spare = cells[doorCount];
		const flag =
			index === flagAt && spare !== undefined
				? (() => {
						const x = x0 + spare.i + 0.5;
						const y = y0 + spare.j + 0.5;
						return {
							pole: [at(x, y, h), at(x, y, h + POLE)],
							pennant: [
								at(x, y, h + POLE),
								at(x + 0.75, y, h + POLE - 0.25),
								at(x, y, h + POLE - 0.5)
							]
						};
					})()
				: undefined;

		const island: WorldIsland = {
			top: [at(x0, y0, h), at(x0 + w, y0, h), at(x0 + w, y0 + d, h), at(x0, y0 + d, h)],
			right: [at(x0 + w, y0, h), at(x0 + w, y0 + d, h), at(x0 + w, y0 + d, 0), at(x0 + w, y0, 0)],
			left: [at(x0, y0 + d, h), at(x0 + w, y0 + d, h), at(x0 + w, y0 + d, 0), at(x0, y0 + d, 0)],
			silhouette: [
				at(x0, y0, h),
				at(x0 + w, y0, h),
				at(x0 + w, y0, 0),
				at(x0 + w, y0 + d, 0),
				at(x0, y0 + d, 0),
				at(x0, y0 + d, h)
			],
			doors,
			...(flag && { flag })
		};
		return { depth: centre.x + centre.y, island };
	});

	const swell = Array.from({ length: count(next, 7, 10) }, (): Polygon => {
		const x = between(next, 60, PLATE_WIDTH - 140);
		const y = between(next, 40, PLATE_HEIGHT - 30);
		const length = between(next, 30, 70);
		// Along the left-hand iso axis, so the water lies in the same plane as the islands.
		return [
			[round1(x), round1(y)],
			[round1(x + length * COS30), round1(y + length / 2)]
		];
	});

	const ordered = islands.sort((a, b) => a.depth - b.depth).map(({ island }) => island);
	return {
		islands: ordered,
		swell,
		box: boxOf(
			ordered.flatMap((island) => [
				...island.silhouette,
				...island.doors.flatMap((door) => [...door.frame, ...door.leaf]),
				...(island.flag ? [...island.flag.pole, ...island.flag.pennant] : [])
			])
		)
	};
}
