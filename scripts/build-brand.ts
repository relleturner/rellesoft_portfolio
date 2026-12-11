/**
 * Regenerates the mark set in static/ from src/lib/brand. Run with `pnpm brand` after changing
 * the bitmap, the palette or a variant; src/lib/brand/brand.spec.ts fails until you do.
 *
 * The SVGs come from pure functions. The PNGs (the touch icon and a 512 px avatar) are
 * rasterised by Playwright's Chromium, which is already a dev dependency for the e2e suite.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { packIco } from '../src/lib/brand/ico.ts';
import { aeroTile, brandFiles } from '../src/lib/brand/marks.ts';
import { outlineWordmark } from '../src/lib/brand/wordmark.ts';

const STATIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'static');

async function write(path: string, content: string | Uint8Array): Promise<void> {
	const target = join(STATIC, path);
	await mkdir(dirname(target), { recursive: true });
	await writeFile(target, content);
	console.log(`wrote static/${path}`);
}

for (const [path, svg] of Object.entries(brandFiles(outlineWordmark()))) {
	await write(path, svg);
}

const browser = await chromium.launch();
try {
	for (const [path, size] of [
		['apple-touch-icon.png', 180],
		['brand/mark-aero-512.png', 512]
	] as const) {
		const page = await browser.newPage({ viewport: { width: size, height: size } });
		await page.setContent(
			`<body style="margin:0">${aeroTile(size).replace('<svg ', `<svg width="${String(size)}" height="${String(size)}" `)}</body>`
		);
		await write(path, await page.screenshot({ omitBackground: true }));
		await page.close();
	}
	// favicon.ico for browsers that still ask for it, from the same SVG as the tab icon.
	const favicon = brandFiles(outlineWordmark())['favicon.svg'] ?? '';
	const images = [];
	for (const size of [16, 32, 48]) {
		const page = await browser.newPage({ viewport: { width: size, height: size } });
		await page.setContent(
			`<body style="margin:0">${favicon.replace('<svg ', `<svg width="${String(size)}" height="${String(size)}" `)}</body>`
		);
		images.push({ size, png: await page.screenshot({ omitBackground: true }) });
		await page.close();
	}
	await write('favicon.ico', packIco(images));
} finally {
	await browser.close();
}
