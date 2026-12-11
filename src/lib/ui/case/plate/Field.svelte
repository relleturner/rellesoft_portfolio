<!--
	One halftone field: concentric discs or turned stripes, each band filled with the plate's dot
	screen at its tint level (`{id}-{ink}{level}`, declared by Plate). Level 0 is bare paper.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { PlateField } from '#lib/domain/plate.ts';

	interface Props {
		id: string;
		ink: 'k' | 'a';
		field: PlateField;
		width: number;
		height: number;
	}

	let { id, ink, field: of, width, height }: Props = $props();

	const span = $derived(Math.hypot(width, height));
</script>

{#if of.shape === 'disc'}
	{#each of.bands as band, index (index)}
		{#if band.level > 0}
			<circle cx={of.cx} cy={of.cy} r={band.r} fill="url(#{id}-{ink}{band.level})" />
		{:else}
			<circle cx={of.cx} cy={of.cy} r={band.r} class="fill-canvas" />
		{/if}
	{/each}
{:else}
	<g transform="rotate({of.angle} {width / 2} {height / 2}) translate({width / 2} 0)">
		{#each of.bands as band, index (index)}
			{#if band.level > 0}
				<rect
					x={band.x}
					y={height / 2 - span / 2}
					width={band.width}
					height={span}
					fill="url(#{id}-{ink}{band.level})"
				/>
			{/if}
		{/each}
	</g>
{/if}
