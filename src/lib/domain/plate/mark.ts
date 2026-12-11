/**
 * `mark`: this site, as its own mark. Mark Mono (the owner's bitmap RS, extruded into an
 * isometric cube) printed large, as the cover prints it: a solid black face, the extrusion plotted
 * in hatch lines, the spot pass off register, and a halftone shadow thrown down and to the right.
 * The geometry is the brand's own, so the plate cannot drift from the mark set.
 */
import { MARK_BITMAP, isoMark, parseBitmap } from '#lib/brand/mark.ts';
import { PLATE_HEIGHT, PLATE_WIDTH, between, round1, type Box, type MotifInput } from './shared.ts';

/**
 * Cell edge of the mark on the plate. Fixed, because it is also the length of every hatch line,
 * which the build-in draws with a dash of exactly this length (see `MarkProof.svelte`).
 */
export const MARK_UNIT = 34;

export interface PlateMark {
	/** Where the mark's own origin lands on the plate. */
	readonly x: number;
	readonly y: number;
	/** The halftone shadow's throw. */
	readonly shadow: { readonly dx: number; readonly dy: number };
	readonly box: Box;
}

export function mark({ next }: MotifInput): PlateMark {
	const { bounds } = isoMark(parseBitmap(MARK_BITMAP), { unit: MARK_UNIT });
	const x = round1(PLATE_WIDTH / 2 - bounds.width / 2 - bounds.x + between(next, -40, 40));
	const y = round1(PLATE_HEIGHT / 2 - bounds.height / 2 - bounds.y - 8);
	const shadow = { dx: round1(between(next, 14, 22)), dy: round1(between(next, 10, 16)) };
	return {
		x,
		y,
		shadow,
		box: {
			x: round1(x + bounds.x),
			y: round1(y + bounds.y),
			width: round1(bounds.width + shadow.dx),
			height: round1(bounds.height + shadow.dy)
		}
	};
}
