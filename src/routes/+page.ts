import { appContainer } from '#lib/di/container.ts';
import { buildIndex } from '#lib/domain/project-index.ts';
import type { PageLoad } from './$types';

/**
 * Rendered by the Worker, not prerendered: the apex's front page is also where RepO₂'s old share
 * links (`/?gilt&at=…`) land, and only a rendered request passes through hooks.server.ts to be
 * sent on (src/lib/edge/apex.ts). It is the one page that is not a static file.
 */
export const prerender = false;

export const load: PageLoad = async () => ({
	index: buildIndex(await appContainer().projects.list())
});
