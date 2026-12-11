/**
 * The mark set as standalone SVG documents (static/brand, the favicon and the touch icon).
 * The primary mark is Mark Mono, one ink (Relle's pick, 2026-12-10); the acid and aero
 * renderings stay in the set for colour work.
 * Colours are hex here, not the site's OKLCH tokens, because these files leave the browser:
 * design tools, chat previews and rasterisers do not all read `oklch()`. Values are the
 * tokens' sRGB renderings (ADR 0004).
 */
import {
	MARK_BITMAP,
	flatMark,
	isoMark,
	num,
	parseBitmap,
	toPath,
	type Box,
	type MarkGeometry
} from './mark.ts';

const BRAND = {
	ink: '#0f0f0f',
	paper: '#f5f5f5',
	acid: '#b7fc00',
	/** The acid extrusion's shaded side: acid under a black halftone, as a riso second pass would print it. */
	acidShade: '#5d8a00',
	aero: '#43cae7',
	aeroDeep: '#0a6f9c'
} as const;

const CELLS = parseBitmap(MARK_BITMAP);

const MARK = isoMark(CELLS);

/** Riso misregistration: how far the spot-ink pass of the face lands from the black pass. */
const REGISTRATION: readonly [number, number] = [-1.6, 0.8];

function viewBox({ x, y, width, height }: Box, pad: number): string {
	return [x - pad, y - pad, width + pad * 2, height + pad * 2].map(num).join(' ');
}

function head(box: Box, pad: number, title: string, extra = ''): string {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(box, pad)}" role="img"${extra}><title>${title}</title>`;
}

interface Paint {
	readonly top: string;
	readonly side: string;
	readonly face: string;
	/** A spot-ink copy of the face, slightly off register, painted under it. */
	readonly ghost?: string;
}

/** The extrusion, the optional off-register pass, then the face: the body of every isometric mark. */
function markBody(geometry: MarkGeometry, paint: Paint): string {
	const extrusion = geometry.layers
		.map(
			({ tops, sides }) =>
				(tops.length > 0
					? `<path fill="${paint.top}" stroke="${paint.top}" d="${toPath(tops)}"/>`
					: '') +
				(sides.length > 0
					? `<path fill="${paint.side}" stroke="${paint.side}" d="${toPath(sides)}"/>`
					: '')
		)
		.join('');
	const ghost =
		paint.ghost === undefined
			? ''
			: `<path class="ghost" fill="${paint.ghost}" d="${toPath(geometry.face, REGISTRATION)}"/>`;
	// Faces painted in separate passes meet edge to edge, and anti-aliasing leaves a hairline
	// of ground between them; a stroke in the face's own colour closes it.
	return `<g stroke-width=".3" stroke-linejoin="round">${extrusion}</g>${ghost}<path class="face" fill="${paint.face}" d="${toPath(geometry.face)}"/>`;
}

/** Bounds that include the off-register pass. */
function registeredBounds({ x, y, width, height }: Box): Box {
	const [dx, dy] = REGISTRATION;
	return {
		x: Math.min(x, x + dx),
		y: Math.min(y, y + dy),
		width: width + Math.abs(dx),
		height: height + Math.abs(dy)
	};
}

/**
 * The two-ink mark: black face, acid extrusion, the acid pass a hair off register. In a dark
 * colour scheme the face prints in paper instead, so one file works on either ground.
 */
function acidMark(): string {
	const box = registeredBounds(MARK.bounds);
	const style =
		'<style>@media (prefers-color-scheme: dark){.face{fill:' + BRAND.paper + '}}</style>';
	return `${head(box, 2, 'RelleSoft')}${style}${markBody(MARK, { top: BRAND.acid, side: BRAND.acidShade, face: BRAND.ink, ghost: BRAND.acid })}</svg>\n`;
}

/**
 * Mark Mono, one ink: the face solid, the extrusion hatched along its own depth axis so it
 * still reads as a solid. Everything is `currentColor`, so the ink is set once on the root:
 * black, paper under a dark colour scheme, or paper always for the reverse.
 */
const MONO_DEFS =
	'<defs>' +
	// Hatching runs along the receding axis (−30°), like a draughtsman's section lines.
	'<pattern id="top" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="2.4" height="0.7" fill="currentColor"/></pattern>' +
	'<pattern id="side" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="1.6" height="0.9" fill="currentColor"/></pattern>' +
	'</defs>';

const MONO_BODY = markBody(MARK, { top: 'url(#top)', side: 'url(#side)', face: 'currentColor' });

/** The root's ink, and for the adaptive files a switch to paper under a dark colour scheme. */
function monoInk(reverse: boolean): { readonly attr: string; readonly style: string } {
	return reverse
		? { attr: ` color="${BRAND.paper}"`, style: '' }
		: {
				attr: ` color="${BRAND.ink}"`,
				style: `<style>@media (prefers-color-scheme: dark){svg{color:${BRAND.paper}}}</style>`
			};
}

function monoMark({ reverse = false } = {}): string {
	const { attr, style } = monoInk(reverse);
	return `${head(MARK.bounds, 2, 'RelleSoft', attr)}${style}${MONO_DEFS}${MONO_BODY}</svg>\n`;
}

/**
 * The aero tile: the mark on a glassy rounded square with a sky-to-acid extrusion and a gloss
 * highlight. It is the touch icon and the social avatar.
 */
export function aeroTile(size = 96): string {
	const { x, y, width, height } = MARK.bounds;
	const scale = (size * 0.66) / Math.max(width, height);
	const ox = (size - width * scale) / 2 - x * scale;
	const oy = (size - height * scale) / 2 - y * scale;
	const r = size * 0.225;
	const radius = num(r);
	const defs =
		'<defs>' +
		`<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a33"/><stop offset="1" stop-color="${BRAND.ink}"/></linearGradient>` +
		`<linearGradient id="top" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${BRAND.acid}"/><stop offset="1" stop-color="${BRAND.aero}"/></linearGradient>` +
		`<linearGradient id="side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BRAND.aero}"/><stop offset="1" stop-color="${BRAND.aeroDeep}"/></linearGradient>` +
		`<linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe8ec"/></linearGradient>` +
		'<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".34"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>' +
		'</defs>';
	const ground = `<rect width="${String(size)}" height="${String(size)}" rx="${radius}" fill="url(#ground)"/>`;
	const body = `<g transform="translate(${num(ox)} ${num(oy)}) scale(${num(scale, 4)})">${markBody(MARK, { top: 'url(#top)', side: 'url(#side)', face: 'url(#face)' })}</g>`;
	const gloss = `<path fill="url(#gloss)" d="M0 ${radius}A${radius} ${radius} 0 0 1 ${radius} 0H${num(size - r)}A${radius} ${radius} 0 0 1 ${String(size)} ${radius}V${num(size * 0.42)}Q${num(size / 2)} ${num(size * 0.52)} 0 ${num(size * 0.42)}Z"/>`;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(size)} ${String(size)}" role="img"><title>RelleSoft</title>${defs}${ground}${body}${gloss}</svg>\n`;
}

/**
 * The favicon. At 16–32 px an isometric cell is under two pixels, so the tab gets the bitmap
 * itself, flat, one cell to two pixels of a 32-pixel grid, black on the spot ink.
 */
function favicon(): string {
	const cell = 2;
	const { face, bounds } = flatMark(CELLS, cell);
	const ox = (32 - bounds.width) / 2;
	const oy = (32 - bounds.height) / 2;
	const shadow = toPath(face, [ox + 1, oy + 1]);
	return (
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><title>RelleSoft</title>' +
		`<rect width="32" height="32" rx="7" fill="${BRAND.acid}"/>` +
		`<path fill="${BRAND.acidShade}" d="${shadow}"/>` +
		`<path fill="${BRAND.ink}" d="${toPath(face, [ox, oy])}"/>` +
		'</svg>\n'
	);
}

/** A wordmark already outlined to a path, with the advance it occupies. */
export interface Wordmark {
	readonly d: string;
	readonly width: number;
	/** Cap height in the path's units. */
	readonly capHeight: number;
}

const CELL = 6;
const ROWS = MARK_BITMAP.length;

/**
 * Mark and wordmark side by side: the name upright and centred on the mark. Archivo Black
 * carries far more weight per unit of height than the one-cell bitmap strokes, so its caps are
 * set at 3/5 of the bitmap letters to balance them, with one cap height of air between.
 */
function lockup(word: Wordmark, { reverse = false } = {}): string {
	const capHeight = ROWS * CELL * 0.6;
	const scale = capHeight / word.capHeight;
	const mark = MARK.bounds;
	const ox = mark.x + mark.width + capHeight;
	const baseline = mark.y + (mark.height + capHeight) / 2;
	const box: Box = {
		x: mark.x,
		y: mark.y,
		width: ox + word.width * scale - mark.x,
		height: mark.height
	};
	const { attr, style } = monoInk(reverse);
	return (
		head(box, 4, 'RelleSoft', attr) +
		style +
		MONO_DEFS +
		MONO_BODY +
		`<path fill="currentColor" transform="translate(${num(ox)} ${num(baseline)}) scale(${num(scale, 4)})" d="${word.d}"/>` +
		'</svg>\n'
	);
}

/** Every SVG in the mark set, by its path under static/. The drift test regenerates this map. */
export function brandFiles(word: Wordmark): Readonly<Record<string, string>> {
	return {
		'favicon.svg': favicon(),
		'brand/mark.svg': monoMark(),
		'brand/mark-reverse.svg': monoMark({ reverse: true }),
		'brand/mark-acid.svg': acidMark(),
		'brand/mark-aero.svg': aeroTile(),
		'brand/lockup.svg': lockup(word),
		'brand/lockup-reverse.svg': lockup(word, { reverse: true })
	};
}
