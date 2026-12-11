import { describe, expect, it } from 'vitest';
import { browserStorage } from './browser-storage.ts';
import { MemoryStorage } from './memory-storage.ts';

describe('browserStorage', () => {
	it('falls back to memory when localStorage is absent', () => {
		expect(browserStorage({})).toBeInstanceOf(MemoryStorage);
	});

	it('falls back to memory when localStorage throws', () => {
		const hostile = {
			setItem() {
				throw new DOMException('denied', 'SecurityError');
			}
		} as unknown as Storage;
		expect(browserStorage({ localStorage: hostile })).toBeInstanceOf(MemoryStorage);
	});

	it('uses localStorage when it works', () => {
		const backing = new MemoryStorage() as unknown as Storage;
		expect(browserStorage({ localStorage: backing })).toBe(backing);
	});
});
