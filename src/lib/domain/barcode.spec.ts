import { describe, expect, it } from 'vitest';
import { barcode } from './barcode.ts';

describe('barcode', () => {
	it('is stable for a given string and differs between strings', () => {
		expect(barcode('ee68c33')).toEqual(barcode('ee68c33'));
		expect(barcode('ee68c33').bars).not.toEqual(barcode('ab12cd3').bars);
	});

	it('brackets the data bars with guard bars and never overlaps bars', () => {
		const { bars, width } = barcode('ee68c33');
		expect(bars).toHaveLength(2 + 7 + 2);
		for (let i = 1; i < bars.length; i += 1) {
			const previous = bars[i - 1];
			const current = bars[i];
			if (previous === undefined || current === undefined) continue;
			expect(current.x).toBeGreaterThan(previous.x + previous.width - 1);
		}
		const last = bars.at(-1);
		expect(last && last.x + last.width).toBe(width);
	});

	it('keeps every bar between one and three units wide', () => {
		const widths = barcode('rellesoft.com 2026-12-11').bars.map((bar) => bar.width);
		expect(Math.min(...widths)).toBeGreaterThanOrEqual(1);
		expect(Math.max(...widths)).toBeLessThanOrEqual(3);
	});
});
