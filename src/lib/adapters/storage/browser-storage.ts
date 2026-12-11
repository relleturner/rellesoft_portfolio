import type { KeyValueStorage } from '#lib/ports/key-value-storage.ts';
import { MemoryStorage } from './memory-storage.ts';

/**
 * `localStorage` when it is usable, otherwise an in-memory fallback. Access can throw
 * (privacy modes, disabled storage, SSR), and preferences must never break a page.
 */
export function browserStorage(scope: { localStorage?: Storage } = globalThis): KeyValueStorage {
	try {
		const storage = scope.localStorage;
		if (storage === undefined) return new MemoryStorage();
		const probe = '__rellesoft_probe__';
		storage.setItem(probe, probe);
		storage.removeItem(probe);
		return storage;
	} catch {
		return new MemoryStorage();
	}
}
