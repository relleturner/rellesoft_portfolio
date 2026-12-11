import { error } from '@sveltejs/kit';
import { appContainer } from '#lib/di/container.ts';
import { buildIndex } from '#lib/domain/project-index.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = async () =>
	(await appContainer().projects.slugs()).map((slug) => ({ slug }));

export const load: PageLoad = async ({ params }) => {
	const { projects } = appContainer();
	const entry = await projects.get(params.slug);
	if (entry === undefined) error(404, 'Project not found');
	const index = buildIndex(await projects.list());
	const number = index.find((candidate) => candidate.project.slug === entry.summary.slug)?.number;
	return { project: entry.summary, number, of: index.length, Body: entry.Body };
};
