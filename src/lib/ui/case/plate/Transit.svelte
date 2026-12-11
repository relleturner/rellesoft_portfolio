<!--
	`transit`: the LRT visualizer, as a line diagram on a proof. One line in black, one in the spot
	ink (printed off register, as a second pass is), sharing a trunk. Stations are ticks, shared
	stations are capsules across both tracks, and each train is a pip trailing the faint copies an
	interpolated position leaves. The lines draw in, then the stations and trains land; while the
	plate is live, the two trunk trains run past each other, a gentle loop.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PLATE_HEIGHT, PLATE_WIDTH, type Plate } from '#lib/domain/plate.ts';
	import type { PlateTransit } from '#lib/domain/plate/transit.ts';

	interface Props {
		id: string;
		of: PlateTransit;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	const path = (points: readonly (readonly [number, number])[]) =>
		points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${String(x)} ${String(y)}`).join('');
	const black = $derived(of.lines.filter((line) => line.ink === 'k'));
	const spot = $derived(of.lines.filter((line) => line.ink === 'a'));
	const trains = (ink: 'k' | 'a', runs: boolean) =>
		of.trains.filter((train) => train.ink === ink && train.runs === runs);
</script>

{#snippet pip(ink: 'k' | 'a', heading: 1 | -1)}
	{#each [2, 1] as ghost (ghost)}
		<rect
			x={-18 - heading * ghost * 20}
			y="-8"
			width="36"
			height="16"
			rx="8"
			class={ink === 'k' ? 'fill-ink' : 'fill-acid'}
			fill-opacity={ghost === 2 ? 0.18 : 0.4}
		/>
	{/each}
	<rect
		x="-18"
		y="-8"
		width="36"
		height="16"
		rx="8"
		class={ink === 'k' ? 'fill-ink' : 'fill-acid stroke-ink'}
		stroke-width="1.5"
	/>
{/snippet}

<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />

<g class="ink ink-key">
	{#each black as line, index (index)}
		<path
			d={path(line.points)}
			fill="none"
			class="stroke-canvas"
			stroke-width="18"
			stroke-linejoin="round"
		/>
	{/each}
</g>
{#each black as line, index (index)}
	<path
		d={path(line.points)}
		pathLength="1"
		stroke-dasharray="1"
		fill="none"
		class="draw stroke-ink"
		stroke-width="10"
		stroke-linejoin="round"
		stroke-linecap="round"
	/>
{/each}
<g transform="translate({plate.register.dx} {plate.register.dy})">
	{#each spot as line, index (index)}
		<path
			d={path(line.points)}
			pathLength="1"
			stroke-dasharray="1"
			fill="none"
			class="draw d1 blend stroke-acid"
			stroke-width="10"
			stroke-linejoin="round"
			stroke-linecap="round"
		/>
	{/each}
</g>

<g class="stagger d5">
	{#each of.stations as station, index (index)}
		{#if station.kind === 'terminal'}
			<circle
				cx={station.x}
				cy={station.y}
				r="11"
				class="pop fill-canvas stroke-ink"
				stroke-width="3.5"
			/>
		{:else if station.kind === 'shared'}
			<rect
				x={station.x - 7}
				y={station.y - 22}
				width="14"
				height="44"
				rx="7"
				class="pop fill-canvas stroke-ink"
				stroke-width="3"
			/>
		{:else}
			{@const a = ((station.angle + 90) * Math.PI) / 180}
			{@const out = station.ink === 'k' ? -1 : 1}
			<path
				d="M{station.x} {station.y}l{(Math.cos(a) * 16 * out).toFixed(1)} {(
					Math.sin(a) *
					16 *
					out
				).toFixed(1)}"
				class="pop stroke-ink"
				stroke-width="4"
				stroke-linecap="round"
			/>
		{/if}
	{/each}
</g>

<g class="stagger d7">
	{#each trains('k', false) as train, index (index)}
		<g transform="translate({train.x} {train.y})">
			<g class="pop">{@render pip('k', train.heading)}</g>
		</g>
	{/each}
	{#each trains('k', true) as train, index (index)}
		<g transform="translate({train.x} {train.y})">
			<g class="pop"><g class="loop run east">{@render pip('k', 1)}</g></g>
		</g>
	{/each}
</g>
<g transform="translate({plate.register.dx} {plate.register.dy})">
	<g class="stagger d8">
		{#each trains('a', false) as train, index (index)}
			<g transform="translate({train.x} {train.y})">
				<g class="pop">{@render pip('a', train.heading)}</g>
			</g>
		{/each}
		{#each trains('a', true) as train, index (index)}
			<g transform="translate({train.x} {train.y})">
				<g class="pop"><g class="loop run west">{@render pip('a', -1)}</g></g>
			</g>
		{/each}
	</g>
</g>

<style>
	/*
	 * A trunk train runs the trunk's length less its ends, `RUN` in domain/plate/transit.ts (336),
	 * fading in at one end and out at the other.
	 */
	@media (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='reduce']) .press[data-inked]:not([data-still])) .run {
			animation: run 9s linear 1.4s infinite;
		}
		:global(:root:not([data-motion='reduce']) .press[data-inked]:not([data-still])) .west {
			animation-name: run-west;
			animation-delay: 5.9s;
		}
	}
	@keyframes run {
		from {
			opacity: 0;
			transform: translateX(0);
		}
		10%,
		90% {
			opacity: 1;
		}
		to {
			opacity: 0;
			transform: translateX(336px);
		}
	}
	@keyframes run-west {
		from {
			opacity: 0;
			transform: translateX(0);
		}
		10%,
		90% {
			opacity: 1;
		}
		to {
			opacity: 0;
			transform: translateX(-336px);
		}
	}
</style>
