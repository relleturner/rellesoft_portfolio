import { describe, expect, it } from 'vitest';
import { MemoryStorage } from '#lib/adapters/storage/memory-storage.ts';
import {
	DEFAULT_PREFERENCES,
	PREFERENCES_STORAGE_KEY,
	createPreferencesStore,
	nextTheme
} from './preferences.ts';

describe('createPreferencesStore', () => {
	it('starts from defaults with empty storage', () => {
		const store = createPreferencesStore({ storage: new MemoryStorage() });
		expect(store.get()).toEqual(DEFAULT_PREFERENCES);
	});

	it('persists changes and restores them in a new store', () => {
		const storage = new MemoryStorage();
		createPreferencesStore({ storage }).setTheme('dark');

		expect(createPreferencesStore({ storage }).get().theme).toBe('dark');
	});

	it('self-heals corrupt fields without discarding valid ones', () => {
		const storage = new MemoryStorage();
		storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ theme: 'neon', motion: 'reduce' }));

		expect(createPreferencesStore({ storage }).get()).toEqual({
			theme: 'system',
			motion: 'reduce',
			grid: false
		});
	});

	it("keeps a returning visitor's choices when new preferences are added", () => {
		const storage = new MemoryStorage();
		storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ theme: 'dark', motion: 'system' }));

		expect(createPreferencesStore({ storage }).get()).toEqual({
			...DEFAULT_PREFERENCES,
			theme: 'dark'
		});
	});

	it('toggles the grid overlay and persists it', () => {
		const storage = new MemoryStorage();
		createPreferencesStore({ storage }).toggleGrid();

		expect(createPreferencesStore({ storage }).get().grid).toBe(true);
	});

	it('survives unparseable JSON', () => {
		const storage = new MemoryStorage();
		storage.setItem(PREFERENCES_STORAGE_KEY, '{not json');
		expect(createPreferencesStore({ storage }).get()).toEqual(DEFAULT_PREFERENCES);
	});

	it('keeps working when storage writes throw', () => {
		const storage = new MemoryStorage();
		storage.setItem = () => {
			throw new DOMException('full', 'QuotaExceededError');
		};
		const store = createPreferencesStore({ storage });
		store.cycleTheme();
		expect(store.get().theme).toBe('light');
	});
});

describe('nextTheme', () => {
	it('cycles system → light → dark → system', () => {
		expect([nextTheme('system'), nextTheme('light'), nextTheme('dark')]).toEqual([
			'light',
			'dark',
			'system'
		]);
	});
});
