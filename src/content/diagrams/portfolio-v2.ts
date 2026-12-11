import { defineDiagram } from '#lib/domain/diagram.ts';

/**
 * Portfolio v2, as its public repository describes it: rellsoft-blog (the Sanity Studio and its
 * schemaTypes) and rellsoft-blog-site (the Next.js app: src/app/page.tsx, blog/page.tsx,
 * blog/[slug]/page.tsx, sanity/client.ts). Vercel deployed both folders as separate projects,
 * per the repository's deployment history. No Sanity project id, dataset name or hostnames.
 */
export const portfolioV2 = defineDiagram({
	id: 'portfolio-v2',
	title: 'Portfolio v2: from a post in the Studio to a page',
	description:
		'Posts are written in a Sanity Studio whose schema defines posts, authors, categories and a rich-text body, and published to a dataset hosted by Sanity. The Next.js site reads that dataset with GROQ queries from server components: the blog index asks for the twelve newest posts, filtered by a category when the link names one, and a post page asks for one post by its slug along with its headings. Both revalidate their post queries every 30 seconds. The home page needs no content and is drawn in the browser with Motion. Vercel deploys the Studio and the site as two projects from the one repository.',
	layers: [
		{ id: 'authoring', label: 'Authoring' },
		{ id: 'content', label: 'Content' },
		{ id: 'routes', label: 'Next.js routes' },
		{ id: 'browser', label: 'Browser' }
	],
	nodes: [
		{
			id: 'studio',
			label: 'Sanity Studio',
			detail: 'post · author · category',
			layer: 'authoring'
		},
		{ id: 'dataset', label: 'Sanity dataset', detail: 'hosted by Sanity', layer: 'content' },
		{ id: 'home', label: 'Home', detail: 'no content queries', layer: 'routes' },
		{ id: 'index', label: 'Blog index', detail: 'GROQ · newest 12 posts', layer: 'routes' },
		{ id: 'post', label: 'Post page', detail: 'GROQ · Portable Text', layer: 'routes' },
		{ id: 'pages', label: 'Rendered pages', detail: 'Motion · light and dark', layer: 'browser' }
	],
	edges: [
		{ from: 'studio', to: 'dataset', kind: 'call', label: 'publish' },
		{ from: 'dataset', to: 'index', kind: 'read', label: 'posts by category' },
		{ from: 'dataset', to: 'post', kind: 'read', label: 'one post by slug' },
		{ from: 'home', to: 'pages', kind: 'call', label: 'client component' },
		{ from: 'index', to: 'pages', kind: 'call', label: 'server-rendered' },
		{ from: 'post', to: 'pages', kind: 'call', label: 'server-rendered' }
	],
	facts: [
		{ value: '3', label: 'document types in the Studio' },
		{ value: '30 s', label: 'revalidation on post queries' },
		{ value: '2', label: 'Vercel projects, one repository' }
	]
});
