<!-- Provides the preferences context Cover reads, the way the root layout does. -->
<script lang="ts">
	import type { IndexEntry } from '#lib/domain/project-index.ts';
	import { providePreferences } from '#lib/di/context.ts';
	import type { PreferencesStore } from '#lib/features/preferences/preferences.ts';
	import Cover from '#lib/ui/cover/Cover.svelte';

	interface Props {
		entries: readonly IndexEntry[];
		preferences: PreferencesStore;
	}

	let { entries, preferences }: Props = $props();

	// svelte-ignore state_referenced_locally
	providePreferences(preferences);
</script>

<Cover {entries} />
