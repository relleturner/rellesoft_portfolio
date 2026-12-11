<!-- Provides the preferences context Plate reads, the way the root layout does. -->
<script lang="ts">
	import type { PlateSource } from '#lib/domain/plate.ts';
	import { providePreferences } from '#lib/di/context.ts';
	import type { PreferencesStore } from '#lib/features/preferences/preferences.ts';
	import Plate from '#lib/ui/case/Plate.svelte';

	interface Props {
		source: PlateSource;
		preferences: PreferencesStore;
	}

	let { source, preferences }: Props = $props();

	// svelte-ignore state_referenced_locally
	providePreferences(preferences);
</script>

<Plate {source} />
