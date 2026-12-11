/**
 * Framework-neutral store port. Deliberately satisfies the Svelte store contract
 * (`subscribe` invokes `run` synchronously with the current value and returns an
 * unsubscriber), so any implementation can be used as `$store` in components.
 */
export interface ReadableStore<T> {
	subscribe(run: (value: T) => void): () => void;
	get(): T;
}

export interface WritableStore<T> extends ReadableStore<T> {
	set(value: T): void;
	update(updater: (value: T) => T): void;
}
