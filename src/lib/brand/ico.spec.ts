import { describe, expect, it } from 'vitest';
import { packIco } from './ico.ts';

describe('packIco', () => {
	const png = (n: number): Uint8Array => new Uint8Array(n).fill(7);

	it('writes the icon header, one entry per image, then the PNGs in order', () => {
		const ico = packIco([
			{ size: 16, png: png(3) },
			{ size: 32, png: png(5) }
		]);
		const view = new DataView(ico.buffer);
		expect([view.getUint16(0, true), view.getUint16(2, true), view.getUint16(4, true)]).toEqual([
			0, 1, 2
		]);
		expect([view.getUint8(6), view.getUint32(6 + 8, true), view.getUint32(6 + 12, true)]).toEqual([
			16, 3, 38
		]);
		expect([
			view.getUint8(22),
			view.getUint32(22 + 8, true),
			view.getUint32(22 + 12, true)
		]).toEqual([32, 5, 41]);
		expect(ico.length).toBe(46);
	});

	it('records 256 as 0, as the format requires', () => {
		expect(packIco([{ size: 256, png: png(1) }])[6]).toBe(0);
	});

	it('refuses an empty icon or an impossible size', () => {
		expect(() => packIco([])).toThrow(/at least one/);
		expect(() => packIco([{ size: 300, png: png(1) }])).toThrow(/out of range/);
	});
});
