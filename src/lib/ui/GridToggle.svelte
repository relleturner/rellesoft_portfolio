<script lang="ts">
	import { usePreferences } from '#lib/di/context.ts';

	const preferences = usePreferences();
</script>

<button
	type="button"
	class="font-mono text-xs text-muted hover:text-ink aria-pressed:text-accent"
	aria-pressed={$preferences.grid}
	aria-keyshortcuts="G"
	title="Show the 12-column grid (G)"
	onclick={() => {
		preferences.toggleGrid();
	}}
>
	[grid]
</button>
