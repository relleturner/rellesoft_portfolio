import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { MemoryStorage } from '#lib/adapters/storage/memory-storage.ts';
import { buildIndex } from '#lib/domain/project-index.ts';
import { createPreferencesStore } from '#lib/features/preferences/preferences.ts';
import CoverHarness from '#lib/testing/CoverHarness.svelte';
import { projectFixture } from '#lib/testing/fixtures.ts';

const entries = buildIndex([
	projectFixture({ slug: 'alpha', title: 'Alpha', tags: ['agentic'], order: 1 }),
	projectFixture({ slug: 'beta', title: 'Beta', status: 'shipped', order: 2 }),
	projectFixture({ slug: 'gamma', title: 'Gamma', tags: ['agentic'], order: 3 }),
	projectFixture({ slug: 'delta', title: 'Delta', status: 'coming-soon', order: 4 })
]);

/** Let the one-off build-in finish (the tape the pause control sits on feeds in). */
async function printed(): Promise<void> {
	await Promise.all(
		document
			.getAnimations()
			.filter((animation) => animation.timeline === document.timeline)
			.filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
			.map((animation) => animation.finished)
	);
}

async function setup(motion: 'system' | 'reduce' = 'system') {
	const preferences = createPreferencesStore({ storage: new MemoryStorage() });
	preferences.setMotion(motion);
	const screen = await render(CoverHarness, { entries, preferences });
	const cover = screen.container.querySelector('section.cover');
	if (!(cover instanceof HTMLElement)) throw new Error('No cover rendered.');
	return { preferences, cover };
}

describe('Cover', () => {
	it('names the site once, with the mark beside it kept out of the reading', async () => {
		const { cover } = await setup();
		// The acid pass is generated content (`content: attr(data-ink) / ''`). Chromium reads the
		// heading once (the e2e suite checks it in the real accessibility tree); here, the text.
		const heading = page.getByRole('heading', { level: 1 });
		await expect.element(heading).toHaveTextContent('RelleSoft');
		expect(heading.element().dataset.ink).toBe('RelleSoft');
		const mark = cover.querySelector('svg.cover-mark');
		expect(mark?.getAttribute('aria-hidden')).toBe('true');
		expect(mark?.querySelectorAll('path.column').length).toBeGreaterThan(0);
	});

	it('leads with the first three projects as cover lines', async () => {
		await setup();
		const lines = page.getByRole('list', { name: 'In this issue' });
		await expect
			.element(lines.getByRole('link', { name: /^Alpha/ }))
			.toHaveAttribute('href', '/work/alpha');
		expect(lines.getByRole('listitem').all()).toHaveLength(3);
	});

	it('states the counts as text, whatever the sticker shows on the way', async () => {
		const { cover } = await setup();
		await expect.element(page.getByText('4 projects, 2 agentic')).toBeInTheDocument();
		// The ticking digits are decorative and settle on the real values.
		const sticker = cover.querySelector('[data-sticker] [aria-hidden="true"]');
		await expect
			.poll(() => sticker?.textContent.replace(/\s+/g, ' ').trim(), {
				timeout: 4000
			})
			.toBe('04 projects 02 agentic');
	});

	it('goes live on screen, and the barcode is read', async () => {
		const { cover } = await setup();
		await expect.poll(() => cover.hasAttribute('data-live')).toBe(true);
		await expect.poll(() => cover.querySelector('[data-scan]')).not.toBeNull();
	});

	it('runs every project along the signal strip, hidden from assistive technology', async () => {
		const { cover } = await setup();
		const ticker = cover.querySelector('.ticker');
		expect(ticker?.getAttribute('aria-hidden')).toBe('true');
		expect(ticker?.textContent).toMatch(/Delta[\s\S]*Coming soon/);
	});

	it('stays still when the visitor has paused motion here', async () => {
		const { cover } = await setup('reduce');
		await expect
			.element(page.getByRole('button', { name: '[play motion]' }))
			.toHaveAttribute('aria-pressed', 'true');
		expect(cover.hasAttribute('data-live')).toBe(false);
		expect(cover.querySelector('[data-scan]')).toBeNull();
		const sticker = cover.querySelector('[data-sticker] [aria-hidden="true"]');
		expect(sticker?.textContent).toMatch(/04\s+projects\s+02\s+agentic/);
	});

	it('the pause control stops the cover and is stored site-wide', async () => {
		const { cover, preferences } = await setup();
		await expect.poll(() => cover.hasAttribute('data-live')).toBe(true);
		await printed();
		await page.getByRole('button', { name: '[pause motion]' }).click();
		expect(preferences.get().motion).toBe('reduce');
		await expect.poll(() => cover.hasAttribute('data-live')).toBe(false);
		await expect.poll(() => cover.querySelector('[data-scan]')).toBeNull();
	});
});
