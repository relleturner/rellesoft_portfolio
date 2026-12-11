/**
 * A decorative barcode derived from a string (the build hash): each character's code point sets
 * one bar's width and the gap after it, so every build prints a different, stable barcode. It
 * encodes nothing a scanner could read, and does not pretend to.
 */
export interface Bar {
	readonly x: number;
	readonly width: number;
}

export function barcode(source: string): { readonly bars: readonly Bar[]; readonly width: number } {
	const bars: Bar[] = [];
	let x = 0;
	const guard = (): void => {
		bars.push({ x, width: 1 }, { x: x + 2, width: 1 });
		x += 4;
	};
	guard();
	for (const char of source) {
		const code = char.codePointAt(0) ?? 0;
		const width = 1 + (code % 3);
		const gap = 1 + ((code >> 2) % 2);
		bars.push({ x, width });
		x += width + gap;
	}
	guard();
	return { bars, width: x - 1 };
}
