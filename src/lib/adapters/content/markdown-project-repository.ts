import type { Component } from 'svelte';
import { z } from 'zod';
import {
	ProjectFrontmatterSchema,
	SlugSchema,
	compareProjects,
	type ProjectSummary,
	type Slug
} from '#lib/domain/project.ts';
import type { ProjectEntry, ProjectRepository } from '#lib/ports/project-repository.ts';

/** Shape of a compiled mdsvex module as produced by `import.meta.glob(..., { eager: true })`. */
const MarkdownModuleSchema = z.object({
	metadata: z.unknown(),
	default: z.custom<Component>(
		(value) => typeof value === 'function',
		'default export is not a component'
	),
	/** Headings collected by `@mdsvex/plugin-toc`; absent when a document has none. */
	plugin_data: z
		.object({
			toc: z
				.object({
					headings: z.array(z.object({ depth: z.number(), id: z.string(), text: z.string() }))
				})
				.optional()
		})
		.optional()
});

export interface ContentIssue {
	readonly file: string;
	readonly message: string;
}

export class ContentValidationError extends Error {
	override readonly name = 'ContentValidationError';

	constructor(readonly issues: readonly ContentIssue[]) {
		super(
			`Invalid project content (${String(issues.length)}):\n` +
				issues.map((issue) => `  ${issue.file}: ${issue.message}`).join('\n')
		);
	}
}

export interface MarkdownProjectRepositoryOptions {
	/** Drafts are visible in dev and hidden from production builds. */
	readonly includeDrafts: boolean;
}

function slugFromPath(path: string): string {
	const file = path.split('/').at(-1) ?? path;
	return file.replace(/\.(md|svx)$/, '');
}

/**
 * Build-time content adapter. Takes already-imported modules rather than calling
 * `import.meta.glob` itself, so it can be tested with plain objects and so the
 * composition root owns the file-system boundary.
 *
 * Validation is eager: constructing the repository with bad content throws, which
 * during prerendering fails the build with every problem listed at once.
 */
export class MarkdownProjectRepository implements ProjectRepository {
	readonly #entries: ReadonlyMap<Slug, ProjectEntry>;
	readonly #ordered: readonly ProjectSummary[];

	constructor(
		modules: Readonly<Record<string, unknown>>,
		options: MarkdownProjectRepositoryOptions
	) {
		const issues: ContentIssue[] = [];
		const entries = new Map<Slug, ProjectEntry>();

		for (const [file, mod] of Object.entries(modules)) {
			const report = (error: z.ZodError) => {
				for (const issue of error.issues) {
					const at = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
					issues.push({ file, message: `${at}${issue.message}` });
				}
			};

			const parsedModule = MarkdownModuleSchema.safeParse(mod);
			if (!parsedModule.success) {
				report(parsedModule.error);
				continue;
			}
			const slug = SlugSchema.safeParse(slugFromPath(file));
			if (!slug.success) {
				report(slug.error);
				continue;
			}
			const frontmatter = ProjectFrontmatterSchema.safeParse(parsedModule.data.metadata ?? {});
			if (!frontmatter.success) {
				report(frontmatter.error);
				continue;
			}
			if (frontmatter.data.draft && !options.includeDrafts) continue;

			entries.set(slug.data, {
				summary: { ...frontmatter.data, slug: slug.data },
				Body: parsedModule.data.default,
				contents: (parsedModule.data.plugin_data?.toc?.headings ?? [])
					.filter((heading) => heading.depth === 2)
					.map(({ id, text }) => ({ id, text }))
			});
		}

		if (issues.length > 0) throw new ContentValidationError(issues);

		this.#entries = entries;
		this.#ordered = [...entries.values()].map((entry) => entry.summary).sort(compareProjects);
	}

	list(): Promise<readonly ProjectSummary[]> {
		return Promise.resolve(this.#ordered);
	}

	get(slug: string): Promise<ProjectEntry | undefined> {
		const parsed = SlugSchema.safeParse(slug);
		return Promise.resolve(parsed.success ? this.#entries.get(parsed.data) : undefined);
	}

	slugs(): Promise<readonly Slug[]> {
		return Promise.resolve(this.#ordered.map((project) => project.slug));
	}
}
