import { describe, expect, it } from 'vitest';
import {
	ContentValidationError,
	MarkdownProjectRepository
} from './markdown-project-repository.ts';

const Body = () => undefined;

function mod(metadata: Record<string, unknown>) {
	return {
		metadata: {
			title: 'Untitled',
			summary: 'Summary.',
			status: 'active',
			year: 2026,
			stack: ['TypeScript'],
			...metadata
		},
		default: Body
	};
}

const published = { includeDrafts: false } as const;

describe('MarkdownProjectRepository', () => {
	it('derives slugs from file names and lists projects in canonical order', async () => {
		const repo = new MarkdownProjectRepository(
			{
				'/src/content/projects/second.md': mod({ title: 'Second', order: 2 }),
				'/src/content/projects/first.md': mod({ title: 'First', order: 1 })
			},
			published
		);

		expect((await repo.list()).map((p) => p.slug)).toEqual(['first', 'second']);
		expect(await repo.slugs()).toEqual(['first', 'second']);
	});

	it('returns the body component for a known slug and undefined otherwise', async () => {
		const repo = new MarkdownProjectRepository({ '/x/kiln.md': mod({}) }, published);

		expect((await repo.get('kiln'))?.Body).toBe(Body);
		expect(await repo.get('missing')).toBeUndefined();
		expect(await repo.get('../etc/passwd')).toBeUndefined();
	});

	it('lists the second-level headings as contents, and none when there are none', async () => {
		const repo = new MarkdownProjectRepository(
			{
				'/x/kiln.md': {
					...mod({}),
					plugin_data: {
						toc: {
							headings: [
								{ depth: 2, id: 'shape', text: 'Shape' },
								{ depth: 3, id: 'detail', text: 'Detail' },
								{ depth: 2, id: 'what-it-does', text: 'What it does' }
							]
						}
					}
				},
				'/x/bare.md': mod({})
			},
			published
		);

		expect((await repo.get('kiln'))?.contents).toEqual([
			{ id: 'shape', text: 'Shape' },
			{ id: 'what-it-does', text: 'What it does' }
		]);
		expect((await repo.get('bare'))?.contents).toEqual([]);
	});

	it('hides drafts unless asked to include them', async () => {
		const modules = { '/x/wip.md': mod({ draft: true }), '/x/done.md': mod({}) };

		expect(await new MarkdownProjectRepository(modules, published).slugs()).toEqual(['done']);
		expect(
			await new MarkdownProjectRepository(modules, { includeDrafts: true }).slugs()
		).toHaveLength(2);
	});

	it('reports every invalid file at once, with its path', () => {
		const build = () =>
			new MarkdownProjectRepository(
				{
					'/x/no-title.md': mod({ title: undefined }),
					'/x/Bad_Slug.md': mod({}),
					'/x/not-a-component.md': { metadata: {}, default: 'nope' }
				},
				published
			);

		expect(build).toThrow(ContentValidationError);
		try {
			build();
		} catch (error) {
			if (!(error instanceof ContentValidationError)) throw error;
			const files = new Set(error.issues.map((issue) => issue.file));
			expect(files).toEqual(new Set(['/x/no-title.md', '/x/Bad_Slug.md', '/x/not-a-component.md']));
			expect(error.message).toContain('/x/no-title.md: title:');
		}
	});
});
