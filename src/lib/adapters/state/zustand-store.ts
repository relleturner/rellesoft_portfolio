import type { StoreApi } from 'zustand/vanilla';
import type { WritableStore } from '#lib/ports/store.ts';

/**
 * Adapts a vanilla Zustand store to the framework-neutral {@link WritableStore} port.
 * Zustand's `subscribe` only fires on change; the Svelte store contract also requires
 * an immediate call with the current value, which this bridge adds.
 */
export function fromZustand<T>(api: StoreApi<T>): WritableStore<T> {
	return {
		get: () => api.getState(),
		subscribe(run) {
			run(api.getState());
			return api.subscribe((state) => {
				run(state);
			});
		},
		set: (value) => {
			api.setState(value, true);
		},
		update: (updater) => {
			api.setState(updater(api.getState()), true);
		}
	};
}
