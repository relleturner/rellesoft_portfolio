import { describe, expect, it } from 'vitest';
import { projectFixture } from '#lib/testing/fixtures.ts';
import { issuePosition, turnDirection } from './issue.ts';
import { buildIndex } from './project-index.ts';

const index = buildIndex([
	projectFixture({ slug: 'alpha', title: 'Alpha', order: 1 }),
	projectFixture({ slug: 'beta', title: 'Beta', order: 2 }),
	projectFixture({ slug: 'gamma', title: 'Gamma', order: 3 })
]);

describe('issuePosition', () => {
	it('finds the issues either side, in catalogue order', () => {
		expect(issuePosition(index, 'beta')).toEqual({
			number: '02',
			of: 3,
			previous: { slug: 'alpha', number: '01', title: 'Alpha' },
			next: { slug: 'gamma', number: '03', title: 'Gamma' },
			sequence: ['alpha', 'beta', 'gamma']
		});
	});

	it('stops at the ends instead of wrapping round', () => {
		expect(issuePosition(index, 'alpha')).not.toHaveProperty('previous');
		expect(issuePosition(index, 'alpha')?.next?.slug).toBe('beta');
		expect(issuePosition(index, 'gamma')).not.toHaveProperty('next');
		expect(issuePosition(index, 'gamma')?.previous?.slug).toBe('beta');
	});

	it('knows nothing of a project outside the index (a draft, say)', () => {
		expect(issuePosition(index, 'delta')).toBeUndefined();
	});
});

describe('turnDirection', () => {
	const sequence = ['alpha', 'beta', 'gamma'];

	it('turns forward to a later issue and back to an earlier one', () => {
		expect(turnDirection(sequence, 'alpha', 'gamma')).toBe('forward');
		expect(turnDirection(sequence, 'gamma', 'beta')).toBe('back');
	});

	it('does not turn for the same issue, or when either end is not an issue', () => {
		expect(turnDirection(sequence, 'beta', 'beta')).toBeUndefined();
		expect(turnDirection(sequence, undefined, 'beta')).toBeUndefined();
		expect(turnDirection(sequence, 'beta', undefined)).toBeUndefined();
		expect(turnDirection(sequence, 'beta', 'delta')).toBeUndefined();
	});
});
