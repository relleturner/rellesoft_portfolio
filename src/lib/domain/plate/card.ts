/**
 * `card`: an original trading card (no real game's frame), for card projects. A rounded card, a
 * name bar, an art window printed as its own small duotone, a block of stat bars and a set number.
 * The values are ornament drawn from the seed, never claims about the project.
 */
import {
	KINDS,
	between,
	field,
	otherKind,
	pick,
	round1,
	sign,
	type MotifInput,
	type PlateField
} from './shared.ts';

/** The card, in its own units, centred on the plate. Portrait, 5 : 7. */
export const CARD_WIDTH = 340;
export const CARD_HEIGHT = 476;
/** The art window on the card's face. */
export const CARD_ART_WIDTH = 288;
export const CARD_ART_HEIGHT = 196;

export interface PlateCard {
	/** Degrees off square; never square, never steep. */
	readonly tilt: number;
	readonly art: { readonly key: PlateField; readonly spot: PlateField };
	/** Stat bar lengths, 0–1. */
	readonly stats: readonly number[];
}

export function card({ next, ink, repeats }: MotifInput): PlateCard {
	const tilt = round1(sign(next) * between(next, 3, 7));
	const artKey = pick(next, KINDS);
	const artSpot = otherKind(next, artKey);
	return {
		tilt,
		art: {
			key: field(artKey, next, ink.key, repeats, CARD_ART_WIDTH, CARD_ART_HEIGHT),
			spot: field(artSpot, next, ink.spot, repeats, CARD_ART_WIDTH, CARD_ART_HEIGHT)
		},
		stats: Array.from({ length: 4 }, () => round1(between(next, 0.25, 1) * 100) / 100)
	};
}
