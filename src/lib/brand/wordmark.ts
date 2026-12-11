/**
 * The wordmark, outlined from the self-hosted Archivo at the masthead's settings, so the
 * lockups need no font wherever they travel. Build-time only (Node): it reads the font file.
 */
import { createRequire } from 'node:module';
import { create, type Font } from 'fontkit';
import { readFileSync } from 'node:fs';
import type { Wordmark } from './marks.ts';

/** The cover masthead: Archivo Black, condensed to 68 %, tracked in −0.035 em (Cover.svelte). */
const MASTHEAD = { text: 'RELLESOFT', weight: 900, width: 68, tracking: -0.035 } as const;

const ARCHIVO = '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2';

function archivo(): Font {
	const path = createRequire(import.meta.url).resolve(ARCHIVO);
	const font = create(readFileSync(path));
	if (!('getVariation' in font)) throw new Error(`${ARCHIVO} is a collection, not a single font.`);
	return font;
}

export function outlineWordmark({ text, weight, width, tracking } = MASTHEAD): Wordmark {
	const font = archivo().getVariation({ wght: weight, wdth: width });
	const run = font.layout(text);
	const em = font.unitsPerEm;
	let x = 0;
	const parts: string[] = [];
	run.glyphs.forEach((glyph, index) => {
		// Font outlines are y-up; flip them into the page's y-down space, baseline at 0.
		const outline = glyph.path.scale(1, -1).translate(x, 0).toSVG();
		parts.push(outline);
		const advance = run.positions[index]?.xAdvance ?? glyph.advanceWidth;
		x += advance + (index < run.glyphs.length - 1 ? tracking * em : 0);
	});
	// Measure a flat-topped cap rather than trust the font's nominal cap height, which is the
	// default instance's, not this one's.
	const capHeight = font.layout('H').glyphs[0]?.bbox.maxY ?? font.capHeight;
	return { d: round(parts.join('')), width: x, capHeight };
}

/** Two decimals in font units (1000 per em) is a thousandth of a cap height. */
function round(d: string): string {
	return d.replace(/-?\d*\.\d+/g, (value) => String(Math.round(Number(value) * 100) / 100));
}
