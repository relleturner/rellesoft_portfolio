import { describe, expect, it } from 'vitest';
import { projectFixture } from '#lib/testing/fixtures.ts';
import {
	DEFAULT_SORT,
	buildIndex,
	countIndex,
	nextSort,
	sortIndex,
	type IndexEntry
} from './project-index.ts';

const projects = [
	projectFixture({ slug: 'gamma', title: 'Gamma', year: 2024, status: 'shipped', order: 30 }),
	projectFixture({ slug: 'alpha', title: 'Alpha', year: 2026, tags: ['agentic'], order: 10 }),
	projectFixture({ slug: 'beta', title: 'Beta', year: 2027, status: 'coming-soon', stack: [] }),
	projectFixture({ slug: 'delta', title: 'Delta', year: 2024, status: 'active', order: 20 })
];

const slugs = (entries: readonly IndexEntry[]): string[] => entries.map((e) => e.project.slug);

describe('buildIndex', () => {
	it('numbers projects in canonical order with zero padding', () => {
		const index = buildIndex(projects);
		expect(index.map((e) => `${e.number} ${e.project.slug}`)).toEqual([
			'01 alpha',
			'02 delta',
			'03 gamma',
			'04 beta'
		]);
	});

	it('widens the padding past 99 entries', () => {
		const many = Array.from({ length: 100 }, (_, i) => projectFixture({ slug: `p-${String(i)}` }));
		expect(buildIndex(many).at(-1)?.number).toBe('100');
		expect(buildIndex(many)[0]?.number).toBe('001');
	});
});

describe('sortIndex', () => {
	const index = buildIndex(projects);

	it('keeps catalogue numbers attached to their rows', () => {
		const sorted = sortIndex(index, { key: 'title', direction: 'ascending' });
		expect(sorted.map((e) => `${e.number} ${e.project.title}`)).toEqual([
			'01 Alpha',
			'04 Beta',
			'02 Delta',
			'03 Gamma'
		]);
	});

	it('breaks ties by catalogue number in both directions', () => {
		expect(slugs(sortIndex(index, { key: 'year', direction: 'descending' }))).toEqual([
			'beta',
			'alpha',
			'delta',
			'gamma'
		]);
		expect(slugs(sortIndex(index, { key: 'year', direction: 'ascending' }))).toEqual([
			'delta',
			'gamma',
			'alpha',
			'beta'
		]);
	});

	it('ranks status as live, then finished, then upcoming', () => {
		expect(slugs(sortIndex(index, { key: 'status', direction: 'ascending' }))).toEqual([
			'alpha',
			'delta',
			'gamma',
			'beta'
		]);
	});

	it('does not mutate its input', () => {
		const before = slugs(index);
		sortIndex(index, { key: 'title', direction: 'descending' });
		expect(slugs(index)).toEqual(before);
	});
});

describe('nextSort', () => {
	it('flips the active column', () => {
		expect(nextSort(DEFAULT_SORT, 'number')).toEqual({ key: 'number', direction: 'descending' });
	});

	it('starts year newest-first and everything else ascending', () => {
		expect(nextSort(DEFAULT_SORT, 'year')).toEqual({ key: 'year', direction: 'descending' });
		expect(nextSort(DEFAULT_SORT, 'title')).toEqual({ key: 'title', direction: 'ascending' });
	});
});

describe('countIndex', () => {
	it('counts what the inverse band reports', () => {
		expect(countIndex(buildIndex(projects))).toEqual({
			total: 4,
			agentic: 1,
			live: 2,
			shipped: 1
		});
	});
});
