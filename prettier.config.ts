import type { Config } from 'prettier';
import type { PluginOptions as TailwindOptions } from 'prettier-plugin-tailwindcss';

const config = {
	useTabs: true,
	singleQuote: true,
	trailingComma: 'none',
	printWidth: 100,
	plugins: ['prettier-plugin-svelte', '@mdsvex/prettier-plugin', 'prettier-plugin-tailwindcss'],
	overrides: [{ files: '*.svelte', options: { parser: 'svelte' } }],
	tailwindStylesheet: './src/routes/layout.css'
} satisfies Config & TailwindOptions;

export default config;
