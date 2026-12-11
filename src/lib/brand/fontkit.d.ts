/**
 * The slice of fontkit 3 this project uses. fontkit 3 ships no types and @types/fontkit
 * describes v2, so this declares only what src/lib/brand/wordmark.ts calls.
 */
declare module 'fontkit' {
	export interface Path {
		scale(sx: number, sy: number): Path;
		translate(x: number, y: number): Path;
		toSVG(): string;
	}

	export interface BBox {
		readonly minX: number;
		readonly minY: number;
		readonly maxX: number;
		readonly maxY: number;
	}

	export interface Glyph {
		readonly path: Path;
		readonly advanceWidth: number;
		readonly bbox: BBox;
	}

	export interface GlyphPosition {
		readonly xAdvance: number;
		readonly yAdvance: number;
		readonly xOffset: number;
		readonly yOffset: number;
	}

	export interface GlyphRun {
		readonly glyphs: readonly Glyph[];
		readonly positions: readonly GlyphPosition[];
	}

	export interface Font {
		readonly unitsPerEm: number;
		readonly capHeight: number;
		layout(text: string): GlyphRun;
		getVariation(settings: Readonly<Record<string, number>>): Font;
	}

	export interface FontCollection {
		readonly fonts: readonly Font[];
	}

	export function create(buffer: Uint8Array, postscriptName?: string): Font | FontCollection;
}
