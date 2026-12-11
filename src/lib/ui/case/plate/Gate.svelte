<!--
	`gate`: Gatehouse. A halftone archway on a threshold. The room's transcript runs up to it from
	the left, a chip and a bar per line; the mirror's copy runs away from it on the right, reversed
	like a reflection, its bars in the spot ink. Lines from the house never cross, and the newest
	line waits at the arch under the hold's timer ring, a minute marked in sixty ticks.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PLATE_HEIGHT, PLATE_WIDTH, type Plate } from '#lib/domain/plate.ts';
	import { GATE, type PlateGate } from '#lib/domain/plate/gate.ts';

	interface Props {
		id: string;
		of: PlateGate;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	const inner = GATE.width / 2;
	const outer = inner + GATE.wall;
	const arch = (half: number) =>
		`M${GATE.x - half} ${GATE.base}V${GATE.spring}A${half} ${half} 0 0 1 ${GATE.x + half} ${GATE.spring}V${GATE.base}Z`;
	const wall = `${arch(outer)}${arch(inner)}`;
	const keystone = (() => {
		const top = GATE.spring - outer - 2;
		const foot = GATE.spring - inner + 2;
		return `M${GATE.x - 13} ${top}H${GATE.x + 13}L${GATE.x + 9} ${foot}H${GATE.x - 9}Z`;
	})();

	const RING = 22;
	const ticks = $derived(
		Array.from({ length: 60 }, (_, tick) => {
			const a = (tick / 60) * 2 * Math.PI;
			const reach = tick % 15 === 0 ? 9 : tick % 5 === 0 ? 6 : 3.5;
			const r1 = RING + 5;
			const r2 = r1 + reach;
			const [s, c] = [Math.sin(a), Math.cos(a)];
			return `M${(of.hold.x + s * r1).toFixed(1)} ${(of.hold.y - c * r1).toFixed(1)}L${(of.hold.x + s * r2).toFixed(1)} ${(of.hold.y - c * r2).toFixed(1)}`;
		}).join('')
	);
	const elapsed = $derived.by(() => {
		const a = of.hold.elapsed * 2 * Math.PI;
		const x = of.hold.x + Math.sin(a) * RING;
		const y = of.hold.y - Math.cos(a) * RING;
		return `M${of.hold.x} ${of.hold.y - RING}A${RING} ${RING} 0 ${of.hold.elapsed > 0.5 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
	});

	const bar = $derived(of.margin + of.chip + 10);
	const mirrorChip = $derived(PLATE_WIDTH - of.margin - of.chip);
	const BIRDS = [
		'M-7 1q3.5-6 7 0q3.5-6 7 0',
		'M-6-3l6 5 6-5M0 2v3',
		'M-6 2q4-7 10-3l3-1-2 3q-4 5-11 1z'
	] as const;
</script>

{#snippet chip(x: number, y: number, speaker: PlateGate['lines'][number]['speaker'])}
	{#if speaker.kind === 'visitor'}
		<rect
			{x}
			y={y - 9}
			width={of.chip}
			height="18"
			rx="9"
			class="fill-canvas stroke-ink"
			stroke-width="1.5"
		/>
		<rect
			x={x + 5}
			y={y - 5}
			width="10"
			height="10"
			rx="2"
			fill="url(#{id}-k{speaker.swatch})"
			class="stroke-ink"
			stroke-width="1"
		/>
		<path
			d={BIRDS[speaker.bird]}
			transform="translate({x + 30} {y})"
			fill="none"
			class="stroke-ink"
			stroke-width="1.6"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	{:else if speaker.kind === 'greeter'}
		<rect
			{x}
			y={y - 9}
			width={of.chip}
			height="18"
			rx="9"
			class="blend fill-acid stroke-ink"
			stroke-width="1.5"
		/>
		<path d="M{x + of.chip / 2} {y - 6}l6 6-6 6-6-6z" class="fill-on-acid" />
	{:else}
		<rect {x} y={y - 9} width={of.chip} height="18" rx="9" class="fill-ink" />
		<path d="M{x + of.chip / 2 - 6} {y + 5}v-6l6-5 6 5v6z" class="fill-canvas" />
	{/if}
{/snippet}

<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />

<g class="ink drop">
	<path d={wall} transform="translate(14 16)" fill="url(#{id}-k4)" fill-rule="evenodd" />
	<path d={arch(inner)} class="fill-canvas" />
	<path
		d={wall}
		fill="url(#{id}-k5)"
		fill-rule="evenodd"
		class="stroke-ink"
		stroke-width="3"
		stroke-linejoin="round"
	/>
	<path d={keystone} class="blend fill-acid stroke-ink" stroke-width="2" stroke-linejoin="round" />
	<path
		d="M{GATE.x - outer - 40} {GATE.base}H{GATE.x + outer + 40}"
		class="stroke-ink"
		stroke-width="3"
		stroke-linecap="round"
	/>
</g>
<g transform="translate({plate.register.dx} {plate.register.dy})">
	<g class="ink ink-spot blend">
		<path d={arch(outer)} fill="none" class="stroke-acid" stroke-width="4" />
	</g>
</g>

<g class="stagger d2">
	{#each of.lines as line, index (index)}
		<g class="ink">
			{@render chip(of.margin, line.y, line.speaker)}
			<rect
				x={bar}
				y={line.y - 3}
				width={(line.length * of.longest).toFixed(1)}
				height="6"
				rx="3"
				class="fill-ink"
				fill-opacity={line.speaker.kind === 'house' ? 0.45 : 0.85}
			/>
		</g>
	{/each}
</g>

<g class="stagger d5">
	{#each of.lines as line, index (index)}
		{#if line.mirrored}
			{@const length = line.length * of.longest}
			<g class="ink">
				{@render chip(mirrorChip, line.y, line.speaker)}
				<rect
					x={(mirrorChip - 10 - length).toFixed(1)}
					y={line.y - 4}
					width={length.toFixed(1)}
					height="8"
					rx="4"
					fill="none"
					class="stroke-ink"
					stroke-width="1.2"
				/>
			</g>
		{/if}
	{/each}
</g>
<g transform="translate({plate.register.dx / 2} {plate.register.dy / 2})">
	<g class="ink ink-spot blend">
		{#each of.lines as line, index (index)}
			{#if line.mirrored}
				{@const length = line.length * of.longest}
				<rect
					x={(mirrorChip - 10 - length).toFixed(1)}
					y={line.y - 4}
					width={length.toFixed(1)}
					height="8"
					rx="4"
					class="fill-acid"
				/>
			{/if}
		{/each}
	</g>
</g>

<g class="ink d6">
	{#if of.lines.at(-1)}
		{@const held = of.lines.at(-1)}
		<path
			d="M{bar + (held?.length ?? 0) * of.longest + 8} {of.hold.y}H{of.hold.x - RING - 16}"
			class="stroke-ink"
			stroke-width="1.5"
			stroke-dasharray="2 5"
			stroke-linecap="round"
		/>
	{/if}
	<circle
		cx={of.hold.x}
		cy={of.hold.y}
		r={RING}
		class="fill-canvas stroke-ink"
		stroke-width="1.5"
	/>
	<path d={ticks} class="stroke-ink" stroke-width="1.2" stroke-linecap="round" />
	<circle cx={of.hold.x} cy={of.hold.y} r="3" class="fill-ink" />
</g>
<path
	d={elapsed}
	pathLength="1"
	stroke-dasharray="1"
	fill="none"
	class="draw d7 blend stroke-acid"
	stroke-width="7"
	stroke-linecap="round"
/>
