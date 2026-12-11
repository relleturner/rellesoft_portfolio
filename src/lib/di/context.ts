import { createContext } from 'svelte';
import type { PreferencesStore } from '#lib/features/preferences/preferences.ts';

/** Client-side DI: typed context accessors, provided once by the root layout. */
export const [usePreferences, providePreferences] = createContext<PreferencesStore>();
