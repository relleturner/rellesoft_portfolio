<script lang="ts">
	import { usePreferences } from '#lib/di/context.ts';

	const preferences = usePreferences();
	const label = $derived(`Theme: ${$preferences.theme}`);
</script>

<button
	type="button"
	class="font-mono text-xs text-muted hover:text-ink"
	aria-label="{label}. Activate to change."
	onclick={() => {
		preferences.cycleTheme();
	}}
>
	[{$preferences.theme}]
</button>
