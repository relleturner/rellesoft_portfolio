import { MarkdownProjectRepository } from '#lib/adapters/content/markdown-project-repository.ts';
import type { ProjectRepository } from '#lib/ports/project-repository.ts';

/**
 * Composition root. Every port the app depends on is constructed here and nowhere
 * else; routes ask the container, tests build their own with overrides.
 */
export interface AppContainer {
	readonly projects: ProjectRepository;
}

function defaultProjects(): ProjectRepository {
	const modules = import.meta.glob('/src/content/projects/*.md', { eager: true });
	return new MarkdownProjectRepository(modules, { includeDrafts: import.meta.env.DEV });
}

export function createAppContainer(overrides: Partial<AppContainer> = {}): AppContainer {
	return Object.freeze({
		projects: overrides.projects ?? defaultProjects()
	});
}

let instance: AppContainer | undefined;

/** Lazily-built process-wide container for load functions. */
export function appContainer(): AppContainer {
	instance ??= createAppContainer();
	return instance;
}
