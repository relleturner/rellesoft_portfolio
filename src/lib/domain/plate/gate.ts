/**
 * `gate`: Gatehouse. An archway stands between the room and its mirror. On the left, the room's
 * transcript, every line in it; on the right, the same lines as the mirror serves them, set in
 * reverse like a reflection. The house's own lines never cross, a greeter's reply crosses with the
 * line it answers, and the newest visitor line waits in the arch under the hold's timer ring.
 * Speakers are chips (a colour and a bird), never names, and the lines are bars, never words.
 */
import {
	DARKEST,
	PLATE_WIDTH,
	between,
	boxOf,
	count,
	round1,
	type Box,
	type MotifInput
} from './shared.ts';

/** The archway's opening: centred, standing on the threshold. */
export const GATE = { x: PLATE_WIDTH / 2, base: 490, width: 124, spring: 262, wall: 34 } as const;
/** The room's lines start here; the mirror's end the same distance from the right edge. */
const MARGIN = 210;
const CHIP = 46;
const LONGEST = 226;
const LEADING = 40;

type Speaker =
	| { readonly kind: 'visitor'; readonly swatch: number; readonly bird: number }
	| { readonly kind: 'greeter' }
	| { readonly kind: 'house' };

interface GateLine {
	readonly y: number;
	/** Bar length, 0–1 of the longest line. */
	readonly length: number;
	readonly speaker: Speaker;
	/** Whether the mirror shows it: never the house, never a line still in its hold. */
	readonly mirrored: boolean;
}

export interface PlateGate {
	readonly margin: number;
	readonly chip: number;
	readonly longest: number;
	readonly lines: readonly GateLine[];
	/** The hold on the newest line: its centre, and how much of the minute has run, 0–1. */
	readonly hold: { readonly x: number; readonly y: number; readonly elapsed: number };
	readonly box: Box;
}

export function gate({ next }: MotifInput): PlateGate {
	const total = count(next, 7, 8);
	const first = GATE.base - 30 - (total - 1) * LEADING;
	const speakers: Speaker[] = [];
	for (let index = 0; index < total; index += 1) {
		const roll = next();
		const previous = speakers.at(-1);
		const last = index === total - 1;
		if (!last && index > 0 && roll < 0.22) speakers.push({ kind: 'house' });
		else if (!last && previous?.kind === 'visitor' && roll < 0.55)
			speakers.push({ kind: 'greeter' });
		else {
			speakers.push({
				kind: 'visitor',
				swatch: count(next, 2, DARKEST),
				bird: count(next, 0, 2)
			});
		}
	}

	const lines = speakers.map((speaker, index): GateLine => {
		const answered = speakers[index - 1];
		const held = index === total - 1;
		return {
			y: first + index * LEADING,
			length: round1(between(next, 0.32, 1) * 100) / 100,
			speaker,
			mirrored:
				!held &&
				speaker.kind !== 'house' &&
				// A reply is shown only while the line it answers is shown.
				(speaker.kind !== 'greeter' || answered?.kind === 'visitor')
		};
	});

	const held = lines.at(-1);
	const hold = {
		x: GATE.x,
		y: held?.y ?? GATE.base - 30,
		elapsed: round1(between(next, 0.25, 0.85) * 100) / 100
	};
	const outer = GATE.width / 2 + GATE.wall;
	return {
		margin: MARGIN,
		chip: CHIP,
		longest: LONGEST,
		lines,
		hold,
		box: boxOf([
			[MARGIN, first - 14],
			[PLATE_WIDTH - MARGIN, GATE.base + 8],
			[GATE.x - outer, GATE.spring - outer],
			[GATE.x + outer, GATE.base]
		])
	};
}
