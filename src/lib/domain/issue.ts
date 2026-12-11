/**
 * A case study read as one issue of the index: where it sits, and which issues lie either side.
 * Pages turn in catalogue order and stop at the ends, as a magazine does; the ends lead back to
 * the index instead of wrapping round.
 */
import type { IndexEntry } from './project-index.ts';

/** Just enough of a neighbouring issue to print a link to it. */
export interface IssueRef {
	readonly slug: string;
	readonly number: string;
	readonly title: string;
}

export interface IssuePosition {
	readonly number: string;
	readonly of: number;
	readonly previous?: IssueRef;
	readonly next?: IssueRef;
	/** Every slug in catalogue order, so a navigation can tell which way the page turns. */
	readonly sequence: readonly string[];
}

const ref = (entry: IndexEntry): IssueRef => ({
	slug: entry.project.slug,
	number: entry.number,
	title: entry.project.title
});

/** Entries must be in catalogue order, as `buildIndex` returns them. */
export function issuePosition(
	entries: readonly IndexEntry[],
	slug: string
): IssuePosition | undefined {
	const at = entries.findIndex((entry) => entry.project.slug === slug);
	const current = entries[at];
	if (current === undefined) return undefined;
	const previous = entries[at - 1];
	const next = entries[at + 1];
	return {
		number: current.number,
		of: entries.length,
		...(previous && { previous: ref(previous) }),
		...(next && { next: ref(next) }),
		sequence: entries.map((entry) => entry.project.slug)
	};
}

export type TurnDirection = 'forward' | 'back';

/**
 * Which way a navigation turns the page: forward to a later issue, back to an earlier one, or
 * `undefined` when either end is not an issue (the index, the cover) or nothing changes.
 */
export function turnDirection(
	sequence: readonly string[],
	from: string | undefined,
	to: string | undefined
): TurnDirection | undefined {
	if (from === undefined || to === undefined || from === to) return undefined;
	const a = sequence.indexOf(from);
	const b = sequence.indexOf(to);
	if (a < 0 || b < 0) return undefined;
	return b > a ? 'forward' : 'back';
}
