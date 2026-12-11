import { describe, expect, it } from 'vitest';
import type { ProjectRepository } from '#lib/ports/project-repository.ts';
import { createAppContainer } from './container.ts';

const emptyRepository: ProjectRepository = {
	list: () => Promise.resolve([]),
	get: () => Promise.resolve(undefined),
	slugs: () => Promise.resolve([])
};

describe('createAppContainer', () => {
	it('uses overrides in place of default adapters', async () => {
		const container = createAppContainer({ projects: emptyRepository });
		expect(container.projects).toBe(emptyRepository);
		expect(await container.projects.list()).toEqual([]);
	});

	it('wires the markdown repository over real content by default', async () => {
		const slugs = await createAppContainer().projects.slugs();
		expect(slugs).toContain('rellesoft-portfolio');
	});

	it('returns a frozen container', () => {
		expect(Object.isFrozen(createAppContainer({ projects: emptyRepository }))).toBe(true);
	});
});
