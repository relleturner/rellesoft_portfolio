import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { brandFiles } from './marks.ts';
import { outlineWordmark } from './wordmark.ts';

const files = brandFiles(outlineWordmark());
const read = (path: string): string =>
	readFileSync(new URL(`../../../static/${path}`, import.meta.url), 'utf8');

describe('the mark set in static/', () => {
	it.each(Object.keys(files))('%s matches the generator (run `pnpm brand` if not)', (path) => {
		expect(read(path)).toBe(files[path]);
	});

	it.each(Object.entries(files))(
		'%s is a titled SVG with no scripts or external references',
		(_, svg) => {
			expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="[-\d. ]+"/);
			expect(svg).toContain('<title>RelleSoft</title>');
			expect(svg).not.toMatch(/<script|href=|url\((?!#)/);
		}
	);
});

describe('outlineWordmark', () => {
	it('outlines RELLESOFT from Archivo at the masthead settings, with no live text left', () => {
		const word = outlineWordmark();
		expect(word.d).toMatch(/^M/);
		expect(word.d).not.toMatch(/\d\.\d{3}/);
		// Condensed black caps, tracked in: nine letters come to about six cap heights (6.22).
		expect(word.width / word.capHeight).toBeGreaterThan(5.5);
		expect(word.width / word.capHeight).toBeLessThan(7);
	});
});
