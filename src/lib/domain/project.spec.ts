import { describe, expect, it } from 'vitest';
import {
	ProjectFrontmatterSchema,
	SlugSchema,
	compareProjects,
	type ProjectSummary
} from './project.ts';

const valid = {
	title: 'Kiln',
	summary: 'Generative render pipeline.',
	status: 'active',
	year: 2026,
	stack: ['Python']
} as const;

function summary(overrides: Partial<ProjectSummary>): ProjectSummary {
	return {
		...ProjectFrontmatterSchema.parse(valid),
		slug: SlugSchema.parse('kiln'),
		...overrides
	};
}

describe('ProjectFrontmatterSchema', () => {
	it('applies defaults for optional fields', () => {
		const parsed = ProjectFrontmatterSchema.parse(valid);
		expect(parsed).toMatchObject({ links: [], order: 100, draft: false });
	});

	it('defaults the hero plate to the seeded halftone, and takes a card motif', () => {
		expect(ProjectFrontmatterSchema.parse(valid).plate).toEqual({ motif: 'seeded' });
		expect(ProjectFrontmatterSchema.parse({ ...valid, plate: {} }).plate).toEqual({
			motif: 'seeded'
		});
		expect(ProjectFrontmatterSchema.parse({ ...valid, plate: { motif: 'card' } }).plate).toEqual({
			motif: 'card'
		});
		expect(
			ProjectFrontmatterSchema.safeParse({ ...valid, plate: { motif: 'tarot' } }).success
		).toBe(false);
		expect(
			ProjectFrontmatterSchema.safeParse({ ...valid, plate: { motif: 'card', foil: true } }).success
		).toBe(false);
	});

	it('rejects unknown keys so typos in frontmatter cannot pass silently', () => {
		expect(ProjectFrontmatterSchema.safeParse({ ...valid, stauts: 'active' }).success).toBe(false);
	});

	it('rejects non-https links', () => {
		const result = ProjectFrontmatterSchema.safeParse({
			...valid,
			links: [{ label: 'Insecure', href: 'http://example.com' }]
		});
		expect(result.success).toBe(false);
	});

	it.each([[[]], [undefined]])('requires a non-empty stack (%j) unless coming soon', (stack) => {
		expect(ProjectFrontmatterSchema.safeParse({ ...valid, stack }).success).toBe(false);
		expect(
			ProjectFrontmatterSchema.safeParse({ ...valid, stack, status: 'coming-soon' }).success
		).toBe(true);
	});

	it('accepts only known tags', () => {
		expect(ProjectFrontmatterSchema.parse({ ...valid, tags: ['agentic'] }).tags).toEqual([
			'agentic'
		]);
		expect(ProjectFrontmatterSchema.safeParse({ ...valid, tags: ['Claude'] }).success).toBe(false);
	});
});

describe('SlugSchema', () => {
	it.each(['kiln', 'eve-quartermaster', 'v2'])('accepts %s', (slug) => {
		expect(SlugSchema.safeParse(slug).success).toBe(true);
	});

	it.each(['Kiln', 'kiln_v2', '-kiln', 'kiln-', '', 'a b'])('rejects %j', (slug) => {
		expect(SlugSchema.safeParse(slug).success).toBe(false);
	});
});

describe('compareProjects', () => {
	it('orders by order, then newest year, then title', () => {
		const projects = [
			summary({ title: 'B', order: 1, year: 2024 }),
			summary({ title: 'A', order: 1, year: 2024 }),
			summary({ title: 'C', order: 1, year: 2026 }),
			summary({ title: 'D', order: 0, year: 2020 })
		];
		expect(projects.sort(compareProjects).map((p) => p.title)).toEqual(['D', 'C', 'A', 'B']);
	});
});
