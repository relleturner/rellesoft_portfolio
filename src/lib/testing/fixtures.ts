import { ProjectFrontmatterSchema, SlugSchema, type ProjectSummary } from '#lib/domain/project.ts';

/** A valid project summary; override only what a test is about. */
export function projectFixture(
	overrides: Partial<Omit<ProjectSummary, 'slug'>> & { readonly slug?: string } = {}
): ProjectSummary {
	const { slug = 'kiln', ...rest } = overrides;
	return {
		...ProjectFrontmatterSchema.parse({
			title: 'Kiln',
			summary: 'Generative render pipeline.',
			status: 'active',
			year: 2026,
			stack: ['Python']
		}),
		...rest,
		slug: SlugSchema.parse(slug)
	};
}
