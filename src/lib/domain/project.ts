import { z } from 'zod';

/** URL-safe identifier derived from a content file name, e.g. `kiln` or `eve-quartermaster`. */
export const SlugSchema = z
	.string()
	.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase kebab-case')
	.brand<'Slug'>();
export type Slug = z.infer<typeof SlugSchema>;

const ProjectStatusSchema = z.enum(['active', 'shipped', 'archived', 'experiment', 'coming-soon']);

/**
 * Closed vocabulary so a typo cannot invent a tag. `agentic` marks work built with coding agents
 * (Claude Code, Codex, Antigravity); extend the tuple to add more.
 */
const PROJECT_TAGS = ['agentic'] as const;
export type ProjectTag = (typeof PROJECT_TAGS)[number];

/** Absolute https URL, typed as a template literal so consumers can require it statically. */
const HttpsUrlSchema = z
	.templateLiteral(['https://', z.string().min(1)])
	.refine((value) => URL.canParse(value), 'must be a valid URL');
export type HttpsUrl = z.infer<typeof HttpsUrlSchema>;

const LinkSchema = z.strictObject({
	label: z.string().min(1),
	href: HttpsUrlSchema
});

/**
 * Frontmatter contract for `src/content/projects/*.md`.
 * Anything that fails this schema fails the build — content errors never reach production.
 */
export const ProjectFrontmatterSchema = z
	.strictObject({
		title: z.string().min(1).max(80),
		summary: z.string().min(1).max(280),
		status: ProjectStatusSchema,
		year: z.number().int().min(2000).max(2100),
		stack: z.array(z.string().min(1)).default([]),
		tags: z.array(z.enum(PROJECT_TAGS)).default([]),
		links: z.array(LinkSchema).default([]),
		/** Lower sorts first. Ties fall back to year (newest first), then title. */
		order: z.number().int().default(100),
		draft: z.boolean().default(false)
	})
	.refine((project) => project.status === 'coming-soon' || project.stack.length > 0, {
		error: 'stack may only be empty for coming-soon projects',
		path: ['stack']
	});
type ProjectFrontmatter = z.infer<typeof ProjectFrontmatterSchema>;

export interface ProjectSummary extends ProjectFrontmatter {
	readonly slug: Slug;
}

/** Canonical ordering used everywhere projects are listed. */
export function compareProjects(a: ProjectSummary, b: ProjectSummary): number {
	return a.order - b.order || b.year - a.year || a.title.localeCompare(b.title, 'en');
}
