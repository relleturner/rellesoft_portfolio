import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const ROUTES = [
	'/',
	'/work',
	'/work/repo2',
	'/work/rellesoft-portfolio',
	'/work/tc4c',
	'/work/doorhunter',
	'/work/mpls-dashboard',
	'/work/portfolio-v2',
	'/work/gatehouse',
	'/work/lrt-visualizer',
	'/work/game-jams',
	'/work/portfolio-v1'
] as const;

function collectConsoleErrors(page: Page): string[] {
	const errors: string[] = [];
	page.on('console', (message) => {
		if (message.type() === 'error') errors.push(message.text());
	});
	page.on('pageerror', (error) => errors.push(error.message));
	return errors;
}

for (const route of ROUTES) {
	test.describe(route, () => {
		test('renders a single h1 with no console errors (including CSP violations)', async ({
			page
		}) => {
			const errors = collectConsoleErrors(page);
			const response = await page.goto(route);

			expect(response?.status()).toBe(200);
			await expect(page.locator('h1')).toHaveCount(1);
			expect(errors).toEqual([]);
		});

		for (const colorScheme of ['light', 'dark'] as const) {
			test(`has no detectable accessibility violations (${colorScheme})`, async ({ page }) => {
				await page.emulateMedia({ colorScheme });
				await page.goto(route);
				const results = await new AxeBuilder({ page }).analyze();
				expect(results.violations).toEqual([]);
			});
		}
	});
}

test('home links through to a case study', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'rellesoft.com', exact: true }).first().click();
	await expect(page).toHaveURL(/\/work\/rellesoft-portfolio$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('rellesoft.com');
});

test('unknown routes return a real 404', async ({ page }) => {
	const response = await page.goto('/definitely-not-here');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Nothing lives');
});

test('theme preference persists across reloads', async ({ page }) => {
	await page.goto('/');
	const html = page.locator('html');
	await page.getByRole('button', { name: /Theme: system/ }).click();
	await expect(html).toHaveAttribute('data-theme', 'light');
	await page.reload();
	await expect(html).toHaveAttribute('data-theme', 'light');
});

test('security headers are served', async ({ page }) => {
	const response = await page.goto('/');
	const headers = response?.headers() ?? {};
	expect(headers['x-content-type-options']).toBe('nosniff');
	expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
	expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
});

test('G toggles the 12-column grid, and the choice persists', async ({ page }) => {
	await page.goto('/');
	const html = page.locator('html');
	const overlay = page.locator('[data-grid-overlay]');
	await expect(overlay).toHaveCount(0);

	await page.keyboard.press('g');
	await expect(overlay).toBeAttached();
	await expect(html).toHaveAttribute('data-grid', 'on');

	await page.reload();
	await expect(overlay).toBeAttached();
	await expect(page.getByRole('button', { name: '[grid]' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

test('sorting the index moves rows but keeps their numbers', async ({ page, isMobile }) => {
	test.skip(isMobile, 'narrow screens show the list, which is not sortable');
	await page.goto('/work');
	const table = page.getByRole('table', { name: /sortable/ });
	const firstRow = table.getByRole('row').nth(1);
	await expect(firstRow).toContainText('01');

	const year = table.getByRole('columnheader', { name: 'Year' });
	await year.getByRole('button').click();
	await expect(year).toHaveAttribute('aria-sort', 'descending');
	const years = await table.locator('tbody tr td:nth-child(4)').allTextContents();
	const numeric = years.map(Number);
	expect(numeric).toEqual([...numeric].sort((a, b) => b - a));
});

test.describe('system diagram motion', () => {
	test('packets travel the edges when motion is allowed', async ({ page }) => {
		await page.goto('/work/repo2');
		const figure = page.locator('figure.plate').first();
		await figure.scrollIntoViewIfNeeded();
		const edges = await figure.locator('[data-edge]').count();
		expect(edges).toBeGreaterThan(0);
		await expect(figure.locator('[data-packet]')).toHaveCount(edges);
	});

	test('packets stay still under the OS reduced-motion setting', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/work/repo2');
		const figure = page.locator('figure.plate').first();
		await figure.scrollIntoViewIfNeeded();
		await expect(figure.getByText(/Packets are still/)).toBeVisible();
		await expect(figure.locator('[data-packet]')).toHaveCount(0);
	});

	test('the pause button stops packets site-wide and is remembered', async ({ page }) => {
		await page.goto('/work/repo2');
		const figure = page.locator('figure.plate').first();
		await figure.scrollIntoViewIfNeeded();
		await figure.getByRole('button', { name: '[pause motion]' }).click();
		await expect(figure.locator('[data-packet]')).toHaveCount(0);
		await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');

		await page.reload();
		await expect(page.locator('figure.plate').first().locator('[data-packet]')).toHaveCount(0);
	});
});

test.describe('paper edition', () => {
	test('a case study prints without controls, motion or colour, and spells out its links', async ({
		page
	}) => {
		await page.goto('/work/repo2');
		await page.emulateMedia({ media: 'print' });

		await expect(page.getByRole('navigation', { name: 'Primary' })).toBeHidden();
		await expect(page.getByRole('button', { name: /motion/ })).toBeHidden();
		const packetsShown = await page
			.locator('[data-packet]')
			.evaluateAll((packets) => packets.filter((p) => getComputedStyle(p).display !== 'none'));
		expect(packetsShown).toHaveLength(0);

		const source = page.getByRole('link', { name: /^Source/ }).first();
		const spelled = await source.evaluate((link) => getComputedStyle(link, '::after').content);
		expect(spelled).toContain('https://github.com/relleturner/RepOxygen');
	});

	test('the index prints as the full table, whatever the screen width', async ({ page }) => {
		await page.goto('/work');
		await page.emulateMedia({ media: 'print' });
		await expect(page.getByRole('table', { name: /sortable/ })).toBeVisible();
		await expect(page.getByRole('list', { name: 'All projects' })).toBeHidden();
	});

	test('printing yields a paginated A4 PDF', async ({ page }) => {
		await page.goto('/work/repo2');
		const pdf = await page.pdf({ preferCSSPageSize: true });
		const pages = pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g) ?? [];
		expect(pages.length).toBeGreaterThanOrEqual(2);
		// A4 is 210 × 297 mm, which Chromium writes as about 595 × 842 points.
		expect(pdf.toString('latin1')).toMatch(
			/\/MediaBox\s*\[\s*0 0 59[45](\.\d+)? 84[12](\.\d+)?\s*\]/
		);
	});
});

test('overprinted headings are announced once, not twice', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('RelleSoft');
	await page.goto('/work');
	await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Index');
});

test.describe('case study as an issue', () => {
	test('the plate is ornament, and the running head says where the issue sits', async ({
		page
	}) => {
		await page.goto('/work/repo2');
		const plate = page.locator('.press');
		await expect(plate).toHaveAttribute('aria-hidden', 'true');
		await expect(plate).toHaveAttribute('data-inked', '');
		await expect(page.getByRole('navigation', { name: 'Issue' })).toContainText(/No\. \d\d/);
	});

	test('turning the page moves to the next issue, and back', async ({ page }) => {
		await page.goto('/work/repo2');
		const title = await page.getByRole('heading', { level: 1 }).textContent();
		const folio = page.getByRole('navigation', { name: 'Turn the page' });
		const next = folio.locator('a[rel="next"]');
		const nextTitle = (await next.locator('span').last().textContent())?.trim() ?? '';
		await next.click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(nextTitle);
		await expect(page.locator('.press')).toHaveAttribute('data-inked', '');

		await page.getByRole('navigation', { name: 'Turn the page' }).locator('a[rel="prev"]').click();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(title?.trim() ?? '');
	});

	test('every case study prints its own subject on the plate', async ({ page }) => {
		const subjects = {
			repo2: 'signal',
			doorhunter: 'world',
			gatehouse: 'gate',
			tc4c: 'card',
			'mpls-dashboard': 'city',
			'lrt-visualizer': 'transit',
			'game-jams': 'cartridges',
			'portfolio-v1': 'browser',
			'portfolio-v2': 'schema',
			'rellesoft-portfolio': 'mark'
		} as const;
		for (const [slug, motif] of Object.entries(subjects)) {
			await page.goto(`/work/${slug}`);
			await expect(page.locator('.press')).toHaveAttribute('data-motif', motif);
		}
	});

	test('a looping plate holds still under reduced motion and on paper', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/work/lrt-visualizer');
		const press = page.locator('.press');
		await expect(press).toHaveAttribute('data-inked', '');
		await expect(press).not.toHaveAttribute('data-live', '');
		const running = await page
			.locator('.press .loop')
			.evaluateAll((loops) =>
				loops.filter((loop) => getComputedStyle(loop).animationName !== 'none')
			);
		expect(running).toHaveLength(0);
	});

	test('the plate prints at once, with no build-in, under reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/work/tc4c');
		await expect(page.locator('.press')).toHaveAttribute('data-still', '');
		await expect(page.locator('.press')).toHaveAttribute('data-inked', '');
	});

	test('the contents list links to the write-up sections', async ({ page, isMobile }) => {
		await page.goto('/work/repo2');
		const contents = page.getByRole('navigation', { name: 'Contents' });
		const first = contents.getByRole('link').first();
		const target = await first.getAttribute('href');
		expect(target).toMatch(/^#/);
		await expect(page.locator(target ?? '#missing')).toHaveCount(1);
		if (!isMobile) {
			await first.click();
			await expect(first).toHaveAttribute('aria-current', 'location');
		}
	});

	test('on paper the plate is finished and still, and the reading bar and folio stay on screen', async ({
		page
	}) => {
		await page.goto('/work/tc4c');
		await page.emulateMedia({ media: 'print' });
		await expect(page.locator('.press')).toBeVisible();
		await expect(page.locator('[data-reading-bar]')).toBeHidden();
		await expect(page.getByRole('navigation', { name: 'Turn the page' })).toBeHidden();
		const unfinished = await page
			.locator('.press .ink')
			.evaluateAll((layers) => layers.filter((layer) => getComputedStyle(layer).opacity !== '1'));
		expect(unfinished).toHaveLength(0);
	});
});
