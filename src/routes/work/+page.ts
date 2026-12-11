import { appContainer } from '#lib/di/container.ts';
import { buildIndex } from '#lib/domain/project-index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => ({
	index: buildIndex(await appContainer().projects.list())
});
