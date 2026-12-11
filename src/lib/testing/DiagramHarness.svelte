<!-- Provides the preferences context SystemDiagram reads, the way the root layout does. -->
<script lang="ts">
	import type { Diagram } from '#lib/domain/diagram.ts';
	import { providePreferences } from '#lib/di/context.ts';
	import type { PreferencesStore } from '#lib/features/preferences/preferences.ts';
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';

	interface Props {
		diagram: Diagram;
		preferences: PreferencesStore;
	}

	let { diagram, preferences }: Props = $props();

	// svelte-ignore state_referenced_locally
	providePreferences(preferences);
</script>

<SystemDiagram {diagram} />
