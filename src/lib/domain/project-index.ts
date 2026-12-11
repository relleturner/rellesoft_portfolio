import { compareProjects, type ProjectSummary } from './project.ts';

/**
 * The work index: every project with a stable catalogue number, sortable by any column. The
 * number is identity, assigned once from the canonical order, so re-sorting moves rows without
 * renumbering them.
 */
export interface IndexEntry {
	/** Zero-padded catalogue number, e.g. `01`. */
	readonly number: string;
	readonly project: ProjectSummary;
}

export type SortKey = 'number' | 'year' | 'title' | 'status';
type SortDirection = 'ascending' | 'descending';

export interface IndexSort {
	readonly key: SortKey;
	readonly direction: SortDirection;
}

export const DEFAULT_SORT: IndexSort = Object.freeze({ key: 'number', direction: 'ascending' });

/** Live work first, then what is finished, then what is not here yet. */
const STATUS_RANK = {
	active: 0,
	experiment: 1,
	shipped: 2,
	'coming-soon': 3,
	archived: 4
} as const satisfies Record<ProjectSummary['status'], number>;

export function buildIndex(projects: readonly ProjectSummary[]): IndexEntry[] {
	const width = Math.max(2, String(projects.length).length);
	return [...projects]
		.sort(compareProjects)
		.map((project, index) => ({ number: String(index + 1).padStart(width, '0'), project }));
}

const COMPARATORS = {
	number: (a, b) => a.number.localeCompare(b.number, 'en'),
	year: (a, b) => a.project.year - b.project.year,
	title: (a, b) => a.project.title.localeCompare(b.project.title, 'en'),
	status: (a, b) => STATUS_RANK[a.project.status] - STATUS_RANK[b.project.status]
} as const satisfies Record<SortKey, (a: IndexEntry, b: IndexEntry) => number>;

/** Stable: ties keep catalogue order whichever direction is chosen. */
export function sortIndex(entries: readonly IndexEntry[], sort: IndexSort): IndexEntry[] {
	const sign = sort.direction === 'ascending' ? 1 : -1;
	return [...entries].sort(
		(a, b) => sign * COMPARATORS[sort.key](a, b) || COMPARATORS.number(a, b)
	);
}

/**
 * Clicking the active column flips it; clicking another column starts in that column's natural
 * direction (newest year first, everything else ascending).
 */
export function nextSort(current: IndexSort, key: SortKey): IndexSort {
	if (current.key === key) {
		return { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' };
	}
	return { key, direction: key === 'year' ? 'descending' : 'ascending' };
}

export interface IndexCounts {
	readonly total: number;
	readonly agentic: number;
	readonly live: number;
	readonly shipped: number;
}

export function countIndex(entries: readonly IndexEntry[]): IndexCounts {
	const projects = entries.map((entry) => entry.project);
	return {
		total: projects.length,
		agentic: projects.filter((project) => project.tags.includes('agentic')).length,
		live: projects.filter((project) => project.status === 'active').length,
		shipped: projects.filter((project) => project.status === 'shipped').length
	};
}
