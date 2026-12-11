import type { KeyValueStorage } from '#lib/ports/key-value-storage.ts';

export class MemoryStorage implements KeyValueStorage {
	readonly #data = new Map<string, string>();

	getItem(key: string): string | null {
		return this.#data.get(key) ?? null;
	}

	setItem(key: string, value: string): void {
		this.#data.set(key, value);
	}

	removeItem(key: string): void {
		this.#data.delete(key);
	}
}
