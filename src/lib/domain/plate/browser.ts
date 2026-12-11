/**
 * `browser`: Portfolio v1, the one-page site, in a browser window. A sticky navigation bar with
 * its four links and a dark-mode switch, then the page's sections in order: the home hero, the
 * about section's deck of flip cards (one caught mid-turn), the projects and skills, and the
 * contact block running out of view under the scrollbar. Generic window chrome, no address.
 */
import { between, count, round1, sign, turnedBox, type Box, type MotifInput } from './shared.ts';

export const BROWSER = { width: 660, height: 440, chrome: 38, nav: 34 } as const;

export interface PlateBrowser {
	/** Degrees off square: a little. */
	readonly tilt: number;
	/** Which of the four nav links is current: the section in view. */
	readonly current: number;
	/** The hero's title lines, 0–1 of the column. */
	readonly title: readonly number[];
	/** The flip card caught mid-turn, and how far round it is (0 face, 1 back). */
	readonly flip: { readonly card: number; readonly turn: number };
	/** Tint of each project tile. */
	readonly tiles: readonly number[];
	/** Skill marks: how many. */
	readonly skills: number;
	/** Scroll thumb position, 0–1. */
	readonly scroll: number;
	readonly box: Box;
}

export function browser({ next, ink }: MotifInput): PlateBrowser {
	const tilt = round1(sign(next) * between(next, 1.5, 3));
	return {
		tilt,
		current: count(next, 0, 3),
		title: [between(next, 0.7, 1), between(next, 0.45, 0.8)].map((t) => round1(t * 100) / 100),
		flip: { card: count(next, 0, 2), turn: round1(between(next, 0.3, 0.7) * 100) / 100 },
		tiles: Array.from({ length: 3 }, () => count(next, 2, Math.max(2, ink.key))),
		skills: count(next, 5, 7),
		scroll: round1(between(next, 0.15, 0.4) * 100) / 100,
		box: turnedBox(600, 300, BROWSER.width, BROWSER.height, tilt, 22)
	};
}
