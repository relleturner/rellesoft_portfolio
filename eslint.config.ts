import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.strictTypeChecked,
	ts.configs.stylisticTypeChecked,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: {
			parserOptions: { projectService: true },
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	{
		rules: {
			'@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
			'@typescript-eslint/explicit-module-boundary-types': 'error',
			'@typescript-eslint/switch-exhaustiveness-check': 'error',
			'@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
			'svelte/button-has-type': 'error',
			'svelte/no-target-blank': 'error',
			'svelte/require-each-key': 'error',
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: ['**/adapters/**'],
							importNames: ['default'],
							message: 'Adapters have no default exports.'
						}
					]
				}
			]
		}
	},
	{
		// Architecture boundary: the domain layer is pure — no framework, no adapters.
		files: ['src/lib/domain/**/*.ts'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: ['svelte', 'svelte/*', '@sveltejs/*', '$app/*'],
							message: 'domain/ must stay framework-free.'
						},
						{
							group: ['#lib/adapters/*', '#lib/features/*', '#lib/di/*', '#lib/ui/*'],
							message: 'domain/ may not depend on outer layers.'
						}
					]
				}
			]
		}
	},
	{
		// Ports describe contracts only; they may import domain types, nothing concrete.
		files: ['src/lib/ports/**/*.ts'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: ['#lib/adapters/*', '#lib/features/*', '#lib/di/*', '#lib/ui/*'],
							message: 'ports/ may only depend on domain/.'
						}
					]
				}
			]
		}
	},
	{
		files: ['**/*.spec.ts', '**/*.test-d.ts', 'e2e/**/*.ts'],
		rules: {
			'@typescript-eslint/explicit-module-boundary-types': 'off'
		}
	},
	{
		ignores: ['worker-configuration.d.ts']
	}
);
