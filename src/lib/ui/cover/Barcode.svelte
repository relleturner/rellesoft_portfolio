<script lang="ts">
	import { barcode } from '#lib/domain/barcode.ts';

	interface Props {
		value: string;
		caption: string;
	}

	let { value, caption }: Props = $props();
	const code = $derived(barcode(value));
</script>

<figure class="inline-flex flex-col gap-1 bg-canvas p-2 ring-1 ring-ink">
	<svg
		viewBox="0 0 {code.width} 24"
		class="h-12 w-auto"
		preserveAspectRatio="none"
		aria-hidden="true"
	>
		{#each code.bars as bar (bar.x)}
			<rect x={bar.x} y="0" width={bar.width} height="24" class="fill-ink" />
		{/each}
	</svg>
	<figcaption class="font-mono text-[0.6rem] leading-none tracking-wider tabular-nums">
		{caption}
	</figcaption>
</figure>
