import { describe, expect, it } from 'vitest';
import { barcode } from '#lib/domain/barcode.ts';
import { countAt, readKeyframes, scanLineKeyframes, scanPlan } from './scan.ts';

const offsets = (frames: Keyframe[]) => frames.map((frame) => frame.offset);

describe('scanPlan', () => {
	const plan = scanPlan('b4a0a9d');

	it('reads one character per bar, left to right, inside the sweep', () => {
		expect(plan.reads.map((read) => read.char).join('')).toBe('b4a0a9d');
		const times = plan.reads.map((read) => read.at);
		expect(times).toEqual([...times].sort((a, b) => a - b));
		expect(new Set(times).size).toBe(times.length);
		for (const at of times) {
			expect(at).toBeGreaterThan(0);
			expect(at).toBeLessThan(1);
		}
	});

	it('starts and ends the line clear of the bars', () => {
		expect(plan.width).toBe(barcode('b4a0a9d').width);
		expect(plan.from).toBeLessThan(0);
		expect(plan.to).toBeGreaterThan(plan.width);
	});

	it('lights a character when the line is over its bar', () => {
		const line = scanLineKeyframes(plan);
		const sweep = line[1]?.offset ?? 1;
		const bar = barcode('b4a0a9d').bars[2];
		const first = plan.reads[0];
		expect(bar).toBeDefined();
		expect(first).toBeDefined();
		if (bar === undefined || first === undefined) return;
		const x = plan.from + (first.at / sweep) * (plan.to - plan.from);
		expect(x).toBeGreaterThanOrEqual(bar.x);
		expect(x).toBeLessThanOrEqual(bar.x + bar.width);
	});

	it('handles any build string, including the local fallback', () => {
		expect(scanPlan('local').reads).toHaveLength(5);
	});
});

describe('keyframes', () => {
	const plan = scanPlan('c0ffee1');

	it('keeps offsets in order from 0 to 1', () => {
		for (const frames of [scanLineKeyframes(plan), ...plan.reads.map(readKeyframes)]) {
			const list = offsets(frames).map(Number);
			expect(list[0]).toBe(0);
			expect(list.at(-1)).toBe(1);
			expect(list).toEqual([...list].sort((a, b) => a - b));
		}
	});

	it('peaks each light at the moment its bar is read', () => {
		for (const read of plan.reads) {
			const peak = readKeyframes(read).find((frame) => frame.opacity === 1);
			expect(peak?.offset).toBe(read.at);
		}
	});
});

describe('countAt', () => {
	it('runs from zero to the target and never past it', () => {
		const steps = Array.from({ length: 21 }, (_, i) => countAt(7, i / 20));
		expect(steps[0]).toBe(0);
		expect(steps.at(-1)).toBe(7);
		expect(steps).toEqual([...steps].sort((a, b) => a - b));
		expect(Math.max(...steps)).toBe(7);
	});

	it('clamps progress outside 0–1', () => {
		expect(countAt(12, -1)).toBe(0);
		expect(countAt(12, 3)).toBe(12);
	});
});
