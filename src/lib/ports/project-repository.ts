import type { Component } from 'svelte';
import type { ProjectSummary, Slug } from '#lib/domain/project.ts';

export interface ProjectEntry {
	readonly summary: ProjectSummary;
	/** Rendered case-study body. */
	readonly Body: Component;
}

/**
 * Read side of project content. Async so a remote source (D1, a CMS) can replace the
 * build-time markdown adapter without touching callers.
 */
export interface ProjectRepository {
	list(): Promise<readonly ProjectSummary[]>;
	get(slug: string): Promise<ProjectEntry | undefined>;
	slugs(): Promise<readonly Slug[]>;
}
