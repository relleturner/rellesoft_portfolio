<!--
	`world`: Doorhunter's World. Islands in isometric on a halftone sea, each throwing a dot-screen
	shadow, their two near faces printed in two tints of black. Doors stand on them, ajar, the spot
	ink showing through each doorway; one island flies the flag an application leaves. The islands
	drop in, then the doors rise.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PLATE_HEIGHT, PLATE_WIDTH, type Plate } from '#lib/domain/plate.ts';
	import type { PlateWorld } from '#lib/domain/plate/world.ts';

	interface Props {
		id: string;
		of: PlateWorld;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	const points = (polygon: readonly (readonly [number, number])[]) =>
		polygon.map(([x, y]) => `${String(x)},${String(y)}`).join(' ');
</script>

<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />
<g class="ink ink-key">
	{#each of.swell as line, index (index)}
		<polyline
			points={points(line)}
			fill="none"
			class="stroke-ink"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-opacity="0.5"
		/>
	{/each}
</g>

<g class="stagger">
	{#each of.islands as island, index (index)}
		<g class="drop">
			<polygon
				points={points(island.silhouette)}
				transform="translate(16 18)"
				fill="url(#{id}-k4)"
			/>
			<polygon
				points={points(island.right)}
				fill="url(#{id}-k6)"
				class="stroke-ink"
				stroke-width="2"
				stroke-linejoin="round"
			/>
			<polygon
				points={points(island.left)}
				fill="url(#{id}-k3)"
				class="stroke-ink"
				stroke-width="2"
				stroke-linejoin="round"
			/>
			<polygon
				points={points(island.top)}
				class="fill-canvas stroke-ink"
				stroke-width="2.5"
				stroke-linejoin="round"
			/>
		</g>
	{/each}
</g>

<g transform="translate({plate.register.dx} {plate.register.dy})">
	<g class="ink ink-spot blend">
		{#each of.islands as island, index (index)}
			<polygon
				points={points(island.top)}
				fill="none"
				class="stroke-acid"
				stroke-width="3"
				stroke-linejoin="round"
			/>
		{/each}
	</g>
</g>

<g class="stagger d5">
	{#each of.islands as island, index (index)}
		{#each island.doors as door, at (at)}
			<g class="rise">
				<polygon points={points(door.frame)} class="blend fill-acid" />
				<polygon
					points={points(door.frame)}
					fill="none"
					class="stroke-ink"
					stroke-width="2.5"
					stroke-linejoin="round"
				/>
				<polygon
					points={points(door.leaf)}
					class="fill-canvas stroke-ink"
					stroke-width="2"
					stroke-linejoin="round"
				/>
			</g>
		{/each}
		{#if island.flag}
			<g class="rise">
				<polyline
					points={points(island.flag.pole)}
					class="stroke-ink"
					stroke-width="2.5"
					stroke-linecap="round"
				/>
				<polygon
					points={points(island.flag.pennant)}
					class="blend fill-acid stroke-ink"
					stroke-width="2"
					stroke-linejoin="round"
				/>
			</g>
		{/if}
	{/each}
</g>
