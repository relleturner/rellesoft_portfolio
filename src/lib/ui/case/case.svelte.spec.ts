import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { MemoryStorage } from '#lib/adapters/storage/memory-storage.ts';
import { issuePosition } from '#lib/domain/issue.ts';
import { buildIndex } from '#lib/domain/project-index.ts';
import type { PlateMotif } from '#lib/domain/project.ts';
import { createPreferencesStore } from '#lib/features/preferences/preferences.ts';
import Writeup from '#lib/testing/case-writeup.md';
import { projectFixture } from '#lib/testing/fixtures.ts';
import PlateHarness from '#lib/testing/PlateHarness.svelte';
import Folio from './Folio.svelte';
import RunningHead from './RunningHead.svelte';
import SpecSheet from './SpecSheet.svelte';

const index = buildIndex([
	projectFixture({ slug: 'alpha', title: 'Alpha', order: 1 }),
	projectFixture({ slug: 'beta', title: 'Beta', order: 2 }),
	projectFixture({ slug: 'gamma', title: 'Gamma', order: 3 })
]);

async function plate(motion: 'system' | 'reduce', motif?: PlateMotif) {
	const preferences = createPreferencesStore({ storage: new MemoryStorage() });
	preferences.setMotion(motion);
	const source = {
		...projectFixture({ slug: 'tc4c', ...(motif && { plate: { motif } }) }),
		number: '03',
		of: 7
	};
	const screen = await render(PlateHarness, { source, preferences });
	const press = () => screen.container.querySelector<HTMLElement>('.press');
	return { screen, press };
}

describe('Plate', () => {
	it('is ornament: hidden from assistive technology, numeral included', async () => {
		const { press } = await plate('system');
		expect(press()?.getAttribute('aria-hidden')).toBe('true');
		expect(press()?.querySelector('[data-num="03"]')).not.toBeNull();
	});

	it('prints the seeded halftone by default and a card when the record asks', async () => {
		const seeded = await plate('system');
		expect(seeded.press()?.dataset.motif).toBe('seeded');
		await seeded.screen.unmount();

		const card = await plate('system', 'card');
		expect(card.press()?.dataset.motif).toBe('card');
		expect(card.press()?.querySelector('.card-in')).not.toBeNull();
		expect(card.press()?.querySelector('.sheen')).not.toBeNull();
	});

	it.each([
		['signal', '.pulse'],
		['world', '.rise'],
		['gate', '.draw'],
		['city', '.pop'],
		['transit', '.run'],
		['cartridges', '.drop'],
		['browser', '.drop'],
		['schema', '.draw'],
		['mark', '.extrude']
	] as const)('prints the %s subject when the record names it', async (motif, part) => {
		const { press } = await plate('system', motif);
		expect(press()?.dataset.motif).toBe(motif);
		expect(press()?.querySelector(part)).not.toBeNull();
	});

	it('runs a loop only while the plate is live, and never under reduced motion', async () => {
		const moving = await plate('system', 'transit');
		await expect.poll(() => moving.press()?.hasAttribute('data-live')).toBe(true);
		await moving.screen.unmount();

		const still = await plate('reduce', 'transit');
		await expect.poll(() => still.press()?.hasAttribute('data-inked')).toBe(true);
		expect(still.press()?.hasAttribute('data-live')).toBe(false);
		await still.screen.unmount();

		const quiet = await plate('system', 'gate');
		await expect.poll(() => quiet.press()?.hasAttribute('data-inked')).toBe(true);
		expect(quiet.press()?.hasAttribute('data-live')).toBe(false);
	});

	it('prints at once, without the build-in, when motion is reduced', async () => {
		const { press } = await plate('reduce');
		await expect.poll(() => press()?.hasAttribute('data-inked')).toBe(true);
		expect(press()?.hasAttribute('data-still')).toBe(true);
	});

	it('prints once it is on screen when motion is allowed', async () => {
		const { press } = await plate('system');
		await expect.poll(() => press()?.hasAttribute('data-inked')).toBe(true);
		expect(press()?.hasAttribute('data-still')).toBe(false);
	});
});

describe('RunningHead and Folio', () => {
	it('names the issue and the issues either side, readably', async () => {
		await render(RunningHead, { issue: issuePosition(index, 'beta') });
		const nav = page.getByRole('navigation', { name: 'Issue' });
		await expect.element(nav).toMatchTextContent(/No\. 02\s*\/ 03/);
		await expect
			.element(nav.getByRole('link', { name: /Previous issue:.*No\. 01.*Alpha/ }))
			.toHaveAttribute('href', '/work/alpha');
		await expect
			.element(nav.getByRole('link', { name: /Next issue:.*No\. 03.*Gamma/ }))
			.toHaveAttribute('href', '/work/gamma');
	});

	it('turns the page either way, and leads back to the index at the ends', async () => {
		await render(Folio, { issue: issuePosition(index, 'alpha') });
		const nav = page.getByRole('navigation', { name: 'Turn the page' });
		await expect
			.element(nav.getByRole('link', { name: /Back to the index/ }))
			.toHaveAttribute('href', '/work');
		await expect
			.element(nav.getByRole('link', { name: /Next · No\. 02\s*Beta/ }))
			.toHaveAttribute('rel', 'next');
	});
});

describe('SpecSheet', () => {
	it('lists the facts and numbers the sections the way the body does', async () => {
		await render(SpecSheet, {
			project: projectFixture({ year: 2024, stack: ['Svelte', 'TypeScript'], tags: ['agentic'] }),
			contents: [
				{ id: 'one', text: 'One' },
				{ id: 'two', text: 'Two' }
			]
		});
		await expect.element(page.getByRole('region', { name: 'Specification' })).toBeInTheDocument();
		await expect.element(page.getByText('Svelte · TypeScript')).toBeInTheDocument();
		await expect.element(page.getByText('Agentically, with coding agents')).toBeInTheDocument();
		const contents = page.getByRole('navigation', { name: 'Contents' });
		await expect
			.element(contents.getByRole('link', { name: '/02 Two' }))
			.toHaveAttribute('href', '#two');
	});

	it('leaves the contents out when there is only one section', async () => {
		await render(SpecSheet, { project: projectFixture(), contents: [{ id: 'one', text: 'One' }] });
		await expect
			.element(page.getByRole('navigation', { name: 'Contents' }))
			.not.toBeInTheDocument();
	});
});

describe('write-up components, from markdown', () => {
	it('render with their semantics intact', async () => {
		await render(Writeup);

		const note = page.getByRole('note');
		await expect.element(note).toMatchTextContent(/Note\s*A short aside/);

		const quotes = page.getByRole('blockquote');
		expect(quotes.all()).toHaveLength(1);
		await expect.element(quotes).toMatchTextContent(/Nothing asks the agent/);
		await expect.element(page.getByText(/A reader, in a test/)).toBeInTheDocument();

		await expect
			.element(page.getByRole('term').filter({ hasText: 'models launched' }))
			.toBeInTheDocument();
		await expect.element(page.getByRole('definition').filter({ hasText: '3' })).toBeInTheDocument();

		const figures = page.getByRole('figure');
		await expect
			.element(figures.filter({ hasText: '/fig.02' }))
			.toMatchTextContent(/Plate to come · 4\/3/);
		await expect
			.element(page.getByRole('img', { name: 'A single pixel' }))
			.toHaveAttribute('width', '1');
		await expect
			.element(figures.filter({ hasText: '/fig.03' }))
			.toMatchTextContent(/Fixture image/);
	});
});
