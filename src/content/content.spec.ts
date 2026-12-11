import { describe, expect, it } from 'vitest';
import { MarkdownProjectRepository } from '#lib/adapters/content/markdown-project-repository.ts';

/**
 * Integrity check over the real content directory — the same validation the build
 * performs, surfaced as a fast unit test with readable failures.
 */
describe('src/content/projects', () => {
	const modules = import.meta.glob('/src/content/projects/*.md', { eager: true });

	it('contains at least one project', () => {
		expect(Object.keys(modules).length).toBeGreaterThan(0);
	});

	it('passes schema validation (drafts included)', () => {
		expect(() => new MarkdownProjectRepository(modules, { includeDrafts: true })).not.toThrow();
	});
});
