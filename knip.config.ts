import type { KnipConfig } from 'knip';

/** Pull the import statements out of a file knip cannot parse natively. */
const scripts = (text: string): string =>
	[...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1]).join('\n');
const cssImports = (text: string): string =>
	[...text.matchAll(/(?<=@)import[^;]+/g)].map((match) => match[0]).join('\n');

const config: KnipConfig = {
	entry: [
		'src/routes/**/+*.{ts,svelte}',
		// Loaded through import.meta.glob, which knip does not follow.
		'src/content/**/*.md',
		'e2e/**/*.e2e.ts',
		'src/**/*.{spec,test-d}.ts',
		'scripts/*.ts'
	],
	project: ['src/**/*.{ts,svelte,md,css}', 'e2e/**/*.ts', 'scripts/*.ts'],
	compilers: {
		// Markdown content can import components and diagrams (mdsvex), CSS imports fonts.
		md: scripts,
		css: cssImports
	},
	// Binaries/plugins referenced from config files knip cannot trace.
	ignoreDependencies: ['@tailwindcss/typography', 'lefthook']
};

export default config;
