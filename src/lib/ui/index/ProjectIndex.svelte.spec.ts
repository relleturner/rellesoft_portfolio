import { page } from 'vitest/browser';
import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { buildIndex } from '#lib/domain/project-index.ts';
import { projectFixture } from '#lib/testing/fixtures.ts';
import ProjectIndex from './ProjectIndex.svelte';

const entries = buildIndex([
	projectFixture({ slug: 'alpha', title: 'Alpha', year: 2025, tags: ['agentic'], order: 1 }),
	projectFixture({ slug: 'beta', title: 'Beta', year: 2027, status: 'coming-soon', stack: [] }),
	projectFixture({ slug: 'gamma', title: 'Gamma', year: 2023, status: 'shipped', order: 2 })
]);

const table = () => page.getByRole('table', { name: 'Projects, sortable by column' });
const titles = () =>
	table()
		.getByRole('row')
		.all()
		.slice(1)
		.map((row) => row.getByRole('link').element().textContent.trim());

describe('ProjectIndex (wide)', () => {
	beforeEach(async () => {
		await page.viewport(1280, 900);
	});

	it('lists rows in catalogue order with their numbers', async () => {
		await render(ProjectIndex, { entries, label: 'Projects' });
		await expect.element(table()).toBeVisible();
		expect(titles()).toEqual(['Alpha', 'Gamma', 'Beta']);
		await expect.element(table().getByRole('row').nth(2)).toMatchTextContent(/^02\s*Gamma/);
	});

	it('sorts by year newest-first, then flips, and says so to assistive technology', async () => {
		await render(ProjectIndex, { entries, label: 'Projects' });
		const year = table().getByRole('columnheader', { name: 'Year' });

		await year.getByRole('button').click();
		await expect.element(year).toHaveAttribute('aria-sort', 'descending');
		expect(titles()).toEqual(['Beta', 'Alpha', 'Gamma']);

		await year.getByRole('button').click();
		await expect.element(year).toHaveAttribute('aria-sort', 'ascending');
		expect(titles()).toEqual(['Gamma', 'Alpha', 'Beta']);
		await expect
			.element(table().getByRole('columnheader', { name: 'No.' }))
			.not.toHaveAttribute('aria-sort');
	});

	it('links each row to its case study and marks agentic work', async () => {
		await render(ProjectIndex, { entries, label: 'Projects' });
		await expect
			.element(table().getByRole('link', { name: 'Alpha' }))
			.toHaveAttribute('href', '/work/alpha');
		await expect.element(table().getByTitle('Built agentically, with coding agents')).toBeVisible();
	});

	it('shows status as a word, not only a colour', async () => {
		await render(ProjectIndex, { entries, label: 'Projects' });
		await expect.element(table().getByRole('cell', { name: 'Coming soon' })).toBeVisible();
	});
});

describe('ProjectIndex (narrow)', () => {
	it('swaps the table for a list', async () => {
		await page.viewport(390, 844);
		await render(ProjectIndex, { entries, label: 'Projects' });
		await expect.element(page.getByRole('list', { name: 'Projects' })).toBeVisible();
		await expect.element(table()).not.toBeInTheDocument();
	});
});
