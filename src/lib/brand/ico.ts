/**
 * A `.ico` that wraps PNGs, which every browser since Vista-era IE reads. Browsers still ask for
 * `/favicon.ico` on their own; on the apex a missing one would be sent on to RepO₂'s (the
 * redirect map's catch-all), so the site publishes its own (RepO₂'s cutover ruling 4).
 */
export interface IcoImage {
	/** Square edge in pixels, 1–256. */
	readonly size: number;
	readonly png: Uint8Array;
}

const HEADER = 6;
const ENTRY = 16;

export function packIco(images: readonly IcoImage[]): Uint8Array {
	if (images.length === 0) throw new Error('An icon needs at least one image.');
	const total =
		HEADER + ENTRY * images.length + images.reduce((sum, { png }) => sum + png.length, 0);
	const out = new Uint8Array(total);
	const view = new DataView(out.buffer);
	view.setUint16(0, 0, true); // reserved
	view.setUint16(2, 1, true); // type: icon
	view.setUint16(4, images.length, true);
	let offset = HEADER + ENTRY * images.length;
	images.forEach(({ size, png }, index) => {
		if (!Number.isInteger(size) || size < 1 || size > 256)
			throw new Error(`Icon size ${String(size)} is out of range.`);
		const entry = HEADER + ENTRY * index;
		view.setUint8(entry, size === 256 ? 0 : size); // 0 means 256
		view.setUint8(entry + 1, size === 256 ? 0 : size);
		view.setUint8(entry + 2, 0); // no palette
		view.setUint8(entry + 3, 0); // reserved
		view.setUint16(entry + 4, 1, true); // colour planes
		view.setUint16(entry + 6, 32, true); // bits per pixel
		view.setUint32(entry + 8, png.length, true);
		view.setUint32(entry + 12, offset, true);
		out.set(png, offset);
		offset += png.length;
	});
	return out;
}
