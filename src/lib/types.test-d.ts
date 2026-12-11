import { describe, expectTypeOf, it } from 'vitest';
import { createStore } from 'zustand/vanilla';
import { fromZustand } from '#lib/adapters/state/zustand-store.ts';
import { SlugSchema, type Slug } from '#lib/domain/project.ts';
import type { PreferencesStore } from '#lib/features/preferences/preferences.ts';
import type { ReadableStore, WritableStore } from '#lib/ports/store.ts';
import type { Readable } from 'svelte/store';

describe('type contracts', () => {
	it('Slug is branded: plain strings are not assignable', () => {
		expectTypeOf<string>().not.toExtend<Slug>();
		expectTypeOf(SlugSchema.parse('kiln')).toExtend<string>();
	});

	it('fromZustand preserves the state type', () => {
		const store = fromZustand(createStore<{ count: number }>()(() => ({ count: 0 })));
		expectTypeOf(store).toEqualTypeOf<WritableStore<{ count: number }>>();
	});

	it('every ReadableStore is a valid Svelte store', () => {
		expectTypeOf<ReadableStore<number>>().toExtend<Readable<number>>();
		expectTypeOf<PreferencesStore>().toExtend<
			Readable<PreferencesStore extends ReadableStore<infer T> ? T : never>
		>();
	});
});
