/**
 * `transit`: the LRT visualizer's line diagram, as a proof. Two lines, one per ink, share a
 * trunk through the middle and part at either end. Stations are ticks; trains are pips, each with
 * the faint copies an interpolated position leaves between updates. Abstract and generic: no real
 * network's shape, names or colours.
 */
import { PLATE_WIDTH, between, boxOf, count, round1, type Box, type MotifInput } from './shared.ts';

type Point = readonly [number, number];

/** The shared trunk is always this long, so a looping train always runs the same distance. */
export const TRUNK = 400;
/** How far a trunk train runs, end to end, in a loop. */
export const RUN = TRUNK - 64;
const AXIS = 300;
const TRACK = 9;
const END = 90;

type Ink = 'k' | 'a';

interface TransitStation {
	readonly x: number;
	readonly y: number;
	/** Direction of the line through it, in degrees. */
	readonly angle: number;
	readonly kind: 'stop' | 'shared' | 'terminal';
	readonly ink: Ink;
}

interface TransitTrain {
	readonly x: number;
	readonly y: number;
	readonly angle: number;
	readonly ink: Ink;
	/** +1 runs toward the end of the line, −1 back toward its start. */
	readonly heading: 1 | -1;
	/** Trunk trains run in a loop; the rest hold their place. */
	readonly runs: boolean;
}

interface TransitLine {
	readonly ink: Ink;
	readonly points: readonly Point[];
}

export interface PlateTransit {
	readonly lines: readonly TransitLine[];
	readonly stations: readonly TransitStation[];
	readonly trains: readonly TransitTrain[];
	readonly box: Box;
}

const angleOf = ([ax, ay]: Point, [bx, by]: Point) =>
	Math.round((Math.atan2(by - ay, bx - ax) * 180) / Math.PI);
const along = ([ax, ay]: Point, [bx, by]: Point, t: number): Point => [
	round1(ax + (bx - ax) * t),
	round1(ay + (by - ay) * t)
];

export function transit({ next }: MotifInput): PlateTransit {
	const start = round1(PLATE_WIDTH / 2 - TRUNK / 2 + between(next, -40, 40));
	const end = round1(start + TRUNK);
	/** Each line parts from the trunk the other way from its partner: up for one, down for the other. */
	const line = (ink: Ink, track: number, west: number, east: number): TransitLine => {
		const y = AXIS + track;
		return {
			ink,
			points: [
				[END, y + west],
				[start - Math.abs(west), y + west],
				[start, y],
				[end, y],
				[end + Math.abs(east), y + east],
				[PLATE_WIDTH - END, y + east]
			]
		};
	};
	const reach = () => round1(between(next, 100, 165));
	const lines = [line('k', -TRACK, -reach(), reach()), line('a', TRACK, reach(), -reach())];

	const stations: TransitStation[] = [];
	const trains: TransitTrain[] = [];
	for (const { ink, points } of lines) {
		points.forEach((point, index) => {
			const following = points[index + 1];
			if (following === undefined) return;
			const angle = angleOf(point, following);
			const trunk = index === 2;
			if (index === 0) stations.push({ x: point[0], y: point[1], angle, kind: 'terminal', ink });
			if (index === points.length - 2) {
				stations.push({ x: following[0], y: following[1], angle, kind: 'terminal', ink });
			}
			// The trunk's stations are shared, so only the black line prints them.
			if (trunk && ink === 'a') return;
			const stops = trunk ? count(next, 3, 4) : index % 2 === 0 ? count(next, 2, 3) : 1;
			for (let stop = 1; stop <= stops; stop += 1) {
				const t = (stop + between(next, -0.15, 0.15)) / (stops + 1);
				const [x, y] = along(point, following, t);
				stations.push({ x, y, angle, kind: trunk ? 'shared' : 'stop', ink });
			}
		});

		const trunkFrom = points[2];
		const trunkTo = points[3];
		if (trunkFrom !== undefined && trunkTo !== undefined) {
			// The black train sets off west to east, the spot train east to west.
			const heading = ink === 'k' ? 1 : -1;
			const [x, y] = along(trunkFrom, trunkTo, ink === 'k' ? 32 / TRUNK : 1 - 32 / TRUNK);
			trains.push({ x, y, angle: 0, ink, heading, runs: true });
		}
		for (const index of [0, 4]) {
			const from = points[index];
			const to = points[index + 1];
			if (from === undefined || to === undefined || next() < 0.3) continue;
			const [x, y] = along(from, to, between(next, 0.3, 0.7));
			trains.push({ x, y, angle: 0, ink, heading: next() < 0.5 ? 1 : -1, runs: false });
		}
	}

	return {
		lines,
		stations,
		trains,
		// Terminals print as rings round the line ends, so the box takes in their radius.
		box: boxOf(
			lines.flatMap(({ points }) =>
				points.flatMap(([x, y]): Point[] => [
					[x - 14, y - 14],
					[x + 14, y + 14]
				])
			)
		)
	};
}
