<!--
	`signal`: RepO₂'s signal field. The black pass is the lattice, each cell a quantized mark; the
	spot pass is each session's halftone glow, printed behind its pulse (the delay), and decoys
	scattered through the lattice (the salt). Thin black rings pulse out of each session: the plate's
	one loop, which runs only while the plate is live.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Plate } from '#lib/domain/plate.ts';
	import type { PlateSignal } from '#lib/domain/plate/signal.ts';

	interface Props {
		id: string;
		of: PlateSignal;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	const size = (level: number) => 5 + level * 4.2;
</script>

<g transform="translate({plate.register.dx + of.delay.dx} {plate.register.dy + of.delay.dy})">
	<g class="ink ink-spot blend">
		{#each of.sessions as session, index (index)}
			{#each session.glow as band, ring (ring)}
				<circle cx={session.x} cy={session.y} r={band.r} fill="url(#{id}-a{band.level})" />
			{/each}
		{/each}
	</g>
</g>

<g class="ink ink-key">
	{#each of.marks as mark, index (index)}
		{#if mark.level === 0}
			<path
				d="M{mark.x - 4} {mark.y}h8M{mark.x} {mark.y - 4}v8"
				class="stroke-ink"
				stroke-width="1.4"
				stroke-opacity="0.55"
			/>
		{:else}
			{@const s = size(mark.level)}
			<rect x={mark.x - s / 2} y={mark.y - s / 2} width={s} height={s} class="fill-ink" />
		{/if}
	{/each}
</g>

<g transform="translate({plate.register.dx} {plate.register.dy})">
	<g class="ink ink-spot blend">
		{#each of.salt as grain, index (index)}
			{@const s = grain.size * of.pitch * 0.6}
			<rect x={grain.x - s / 2} y={grain.y - s / 2} width={s} height={s} class="fill-acid" />
		{/each}
	</g>
</g>

<g class="stagger d4">
	{#each of.sessions as session, index (index)}
		<g class="pop">
			{#each session.rings as r, ring (ring)}
				<circle
					cx={session.x}
					cy={session.y}
					{r}
					fill="none"
					class="stroke-ink"
					stroke-width={ring === 0 ? 2.4 : 1.2}
					stroke-dasharray={ring === 2 ? '3 7' : undefined}
				/>
			{/each}
			<circle
				cx={session.x}
				cy={session.y}
				r="7"
				class="fill-canvas stroke-ink"
				stroke-width="2.4"
			/>
		</g>
	{/each}
</g>

<g>
	{#each of.sessions as session, index (index)}
		<circle
			cx={session.x}
			cy={session.y}
			r={session.rings[1] ?? 40}
			fill="none"
			class="pulse loop stroke-ink"
			stroke-width="1.6"
		/>
	{/each}
</g>

<style>
	.pulse {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='reduce']) .press[data-inked]:not([data-still])) .pulse {
			animation: pulse 3600ms cubic-bezier(0.2, 0, 0.4, 1) infinite;
			animation-delay: 900ms;
			animation-delay: calc(900ms + (sibling-index() - 1) * 700ms);
		}
	}
	@keyframes pulse {
		from {
			opacity: 0.85;
			transform: scale(0.35);
		}
		to {
			opacity: 0;
			transform: scale(1.5);
		}
	}
</style>
