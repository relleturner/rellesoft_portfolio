import { z } from 'zod';
import { createStore } from 'zustand/vanilla';
import { fromZustand } from '#lib/adapters/state/zustand-store.ts';
import type { KeyValueStorage } from '#lib/ports/key-value-storage.ts';
import type { ReadableStore } from '#lib/ports/store.ts';

const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

const MOTIONS = ['system', 'reduce'] as const;
type Motion = (typeof MOTIONS)[number];

/** `.catch` makes persisted state self-healing: a corrupt field falls back, the rest survives. */
const PreferencesSchema = z.object({
	theme: z.enum(THEMES).catch('system'),
	motion: z.enum(MOTIONS).catch('system'),
	/** The 12-column overlay (press G). Off until asked for. */
	grid: z.boolean().catch(false)
});
export type Preferences = z.infer<typeof PreferencesSchema>;

export const DEFAULT_PREFERENCES: Readonly<Preferences> = Object.freeze({
	theme: 'system',
	motion: 'system',
	grid: false
});

export const PREFERENCES_STORAGE_KEY = 'rellesoft:preferences:v1';

export interface PreferencesStore extends ReadableStore<Preferences> {
	setTheme(theme: Theme): void;
	/** system → light → dark → system */
	cycleTheme(): void;
	setMotion(motion: Motion): void;
	toggleGrid(): void;
}

export interface PreferencesDependencies {
	readonly storage: KeyValueStorage;
	readonly key?: string;
}

function load(storage: KeyValueStorage, key: string): Preferences {
	try {
		const raw = storage.getItem(key);
		if (raw === null) return { ...DEFAULT_PREFERENCES };
		// Fields added after a visitor's first save are absent, not corrupt: fill them from defaults.
		return PreferencesSchema.parse({ ...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as object) });
	} catch {
		return { ...DEFAULT_PREFERENCES };
	}
}

export function nextTheme(theme: Theme): Theme {
	const index = THEMES.indexOf(theme);
	return THEMES[(index + 1) % THEMES.length] ?? 'system';
}

export function createPreferencesStore({
	storage,
	key = PREFERENCES_STORAGE_KEY
}: PreferencesDependencies): PreferencesStore {
	const api = createStore<Preferences>()(() => load(storage, key));
	const store = fromZustand(api);

	api.subscribe((state) => {
		try {
			storage.setItem(key, JSON.stringify(state));
		} catch {
			// Quota or privacy-mode failures are non-fatal; the in-memory state still applies.
		}
	});

	return {
		get: () => store.get(),
		subscribe: (run) => store.subscribe(run),
		setTheme: (theme) => {
			store.update((state) => ({ ...state, theme }));
		},
		cycleTheme: () => {
			store.update((state) => ({ ...state, theme: nextTheme(state.theme) }));
		},
		setMotion: (motion) => {
			store.update((state) => ({ ...state, motion }));
		},
		toggleGrid: () => {
			store.update((state) => ({ ...state, grid: !state.grid }));
		}
	};
}

/** Reflects preferences onto `<html>` so CSS can key off `[data-theme]`, `[data-motion]`, `[data-grid]`. */
export function applyPreferences(root: HTMLElement, preferences: Preferences): void {
	root.dataset.theme = preferences.theme;
	root.dataset.motion = preferences.motion;
	root.dataset.grid = preferences.grid ? 'on' : 'off';
}
