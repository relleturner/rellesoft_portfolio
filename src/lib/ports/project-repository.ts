import type { Component } from 'svelte';
import type { ProjectSummary, Slug } from '#lib/domain/project.ts';

/** A second-level heading of a case study, as the contents list shows it. */
export interface ContentsEntry {
	/** The heading's id in the page, so `#id` links to it. */
	readonly id: string;
	readonly text: string;
}

export interface ProjectEntry {
	readonly summary: ProjectSummary;
	/** Rendered case-study body. */
	readonly Body: Component;
	/** The body's sections in reading order; empty when it has none. */
	readonly contents: readonly ContentsEntry[];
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
