import { describe, expect, it, vi } from 'vitest';
import { get as svelteGet } from 'svelte/store';
import { createStore } from 'zustand/vanilla';
import { fromZustand } from './zustand-store.ts';

describe('fromZustand', () => {
	const make = () => fromZustand(createStore<{ count: number }>()(() => ({ count: 0 })));

	it('honours the Svelte store contract: immediate synchronous call on subscribe', () => {
		const store = make();
		const run = vi.fn();
		store.subscribe(run);
		expect(run).toHaveBeenCalledExactlyOnceWith({ count: 0 });
		expect(svelteGet(store)).toEqual({ count: 0 });
	});

	it('notifies on update and stops after unsubscribe', () => {
		const store = make();
		const run = vi.fn();
		const unsubscribe = store.subscribe(run);

		store.update((s) => ({ count: s.count + 1 }));
		unsubscribe();
		store.set({ count: 10 });

		expect(run.mock.calls).toEqual([[{ count: 0 }], [{ count: 1 }]]);
		expect(store.get()).toEqual({ count: 10 });
	});
});
