/**
 * Timing for the cover's live pieces, kept apart from the DOM so it can be tested in node.
 *
 * The barcode is printed from the build sha, one bar per character (`barcode`). A scan line
 * reads it left to right, and each character of the sha in the caption lights as the line
 * crosses its own bar: the motion shows what the barcode is made of.
 */
import { barcode } from '#lib/domain/barcode.ts';

/** Bars before the first character's bar: `barcode` opens with a two-bar guard. */
const GUARD_BARS = 2;
/** Fraction of each loop spent reading; the rest is a pause before the next read. */
const SWEEP = 0.6;
/** How long a character stays lit after the line has crossed it, as a fraction of the loop. */
const AFTERGLOW = 0.06;

export const SCAN_DURATION = 4200;

interface Read {
	readonly char: string;
	/** When the line crosses this character's bar, as a fraction of one loop. */
	readonly at: number;
}

interface ScanPlan {
	readonly width: number;
	/** Where the scan line starts and ends, in barcode units, just clear of the bars. */
	readonly from: number;
	readonly to: number;
	readonly reads: readonly Read[];
}

export function scanPlan(value: string): ScanPlan {
	const code = barcode(value);
	const from = -2;
	const to = code.width + 2;
	// By code point, as `barcode` reads it: one bar per `for…of` step. A sha is plain ASCII.
	const reads = Array.from(value, (char, index): Read => {
		const bar = code.bars[GUARD_BARS + index];
		if (bar === undefined) throw new Error(`No bar for character ${String(index)}.`);
		const centre = bar.x + bar.width / 2;
		return { char, at: (SWEEP * (centre - from)) / (to - from) };
	});
	return { width: code.width, from, to, reads };
}

/** The scan line: across the bars, then out of sight until the next loop. */
export function scanLineKeyframes({ from, to }: ScanPlan): Keyframe[] {
	return [
		{ offset: 0, transform: `translateX(${String(from)}px)` },
		{ offset: SWEEP, transform: `translateX(${String(to)}px)` },
		{ offset: 1, transform: `translateX(${String(to)}px)` }
	];
}

/** One character's light: off, on as the line arrives, fading in its wake. */
export function readKeyframes({ at }: Read): Keyframe[] {
	return [
		{ offset: 0, opacity: 0 },
		{ offset: Math.max(0, at - 0.005), opacity: 0 },
		{ offset: at, opacity: 1 },
		{ offset: Math.min(1, at + AFTERGLOW), opacity: 0 },
		{ offset: 1, opacity: 0 }
	];
}

/** A count ticking up to its value: fast, then settling (ease-out cubic), never past it. */
export function countAt(target: number, progress: number): number {
	const p = Math.min(1, Math.max(0, progress));
	return Math.round(target * (1 - (1 - p) ** 3));
}
