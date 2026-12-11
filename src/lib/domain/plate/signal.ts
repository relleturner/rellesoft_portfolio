/**
 * `signal`: RepO₂'s signal field. Coding agents' sessions become pulses on a lattice, and the
 * Garden's three treatments are the plate's three passes: the black marks are quantized to four
 * steps (obfuscated), the spot ink scatters decoy marks through them (salted) and prints each
 * session's core behind its pulse (delayed). Nothing on the sheet can be read back as data.
 */
import {
	PLATE_HEIGHT,
	PLATE_WIDTH,
	SAFE,
	between,
	boxOf,
	count,
	round1,
	tint,
	type Box,
	type MotifInput
} from './shared.ts';

const COLUMNS = 21;
const ROWS = 10;
const PITCH = 52;
/** Session strength is quantized to this many steps before it is inked. */
const STEPS = 4;

interface SignalMark {
	readonly x: number;
	readonly y: number;
	/** 0 is a quiet cell (a tick); above that, a square sized by tint level. */
	readonly level: number;
}

interface SignalSession {
	readonly x: number;
	readonly y: number;
	/** Pulse ring radii, innermost first. */
	readonly rings: readonly number[];
	/** The session's glow in the spot ink: halftone discs, largest (and palest) first. */
	readonly glow: readonly { readonly r: number; readonly level: number }[];
}

export interface PlateSignal {
	readonly pitch: number;
	readonly marks: readonly SignalMark[];
	/** Spot-ink decoys: marks that mean nothing, sized 0–1 of the pitch. */
	readonly salt: readonly { readonly x: number; readonly y: number; readonly size: number }[];
	readonly sessions: readonly SignalSession[];
	/** How far behind its pulse each session's core prints. */
	readonly delay: { readonly dx: number; readonly dy: number };
	readonly box: Box;
}

export function signal({ next, ink }: MotifInput): PlateSignal {
	// One session to each slot across the crop, so the pulses spread over the sheet rather than pool.
	const total = count(next, 4, 6);
	const slot = (SAFE.width - 120) / total;
	const sessions = Array.from({ length: total }, (_, index) => {
		const reach = between(next, 85, 140);
		return {
			x: round1(SAFE.x + 60 + slot * (index + between(next, 0.2, 0.8))),
			y: round1(between(next, 150, 450)),
			reach,
			strength: between(next, 0.6, 1)
		};
	});

	const left = (PLATE_WIDTH - (COLUMNS - 1) * PITCH) / 2;
	const top = (PLATE_HEIGHT - (ROWS - 1) * PITCH) / 2;
	const marks: SignalMark[] = [];
	const salt: { x: number; y: number; size: number }[] = [];
	for (let row = 0; row < ROWS; row += 1) {
		for (let col = 0; col < COLUMNS; col += 1) {
			const x = left + col * PITCH;
			const y = top + row * PITCH;
			const heat = Math.max(
				...sessions.map(
					(s) => s.strength * Math.exp(-((x - s.x) ** 2 + (y - s.y) ** 2) / (2 * s.reach ** 2))
				)
			);
			const step = Math.floor(heat * STEPS) / (STEPS - 1);
			marks.push({ x, y, level: tint(step * ink.key) });
			if (next() < 0.16) {
				salt.push({
					x: round1(x + between(next, -10, 10)),
					y: round1(y + between(next, -10, 10)),
					size: round1(between(next, 0.2, 0.55) * 100) / 100
				});
			}
		}
	}

	const delay = { dx: round1(between(next, 22, 40)), dy: round1(between(next, -6, 6)) };
	return {
		pitch: PITCH,
		marks,
		salt,
		sessions: sessions.map(({ x, y, reach }) => ({
			x,
			y,
			rings: [0.4, 0.7, 1].map((f) => round1(reach * f)),
			glow: [1, 0.8, 0.6, 0.4, 0.22].map((f, index) => ({
				r: round1(reach * 1.05 * f),
				level: tint(((index + 1) / 5) * ink.spot)
			}))
		})),
		delay,
		box: boxOf([
			...marks.map(({ x, y }): [number, number] => [x, y]),
			...sessions.flatMap(({ x, y, reach }): [number, number][] => [
				[x - reach * 1.05, y - reach * 1.05],
				[x + reach * 1.05, y + reach * 1.05]
			])
		])
	};
}
