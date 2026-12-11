<!--
	`city`: mpls-dashboard. A generic street grid in plan, its blocks in soft halftone and its parks
	in the spot ink, under a frosted panel: a greeting strip, then five counters floating on their
	shadows, each with its own glyph, a seven-day mark and unlit segments. The plate states no
	figures, and the grid is no real city's.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Plate } from '#lib/domain/plate.ts';
	import { CITY_CARD, CITY_PANEL, type CityStat, type PlateCity } from '#lib/domain/plate/city.ts';

	interface Props {
		id: string;
		of: PlateCity;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	/** Line glyphs, centred on 0 0, about 20 across: one per stat. */
	const GLYPHS: Record<CityStat, string> = {
		crimes: 'M0-9l8 3v5c0 5-4 8-8 10-4-2-8-5-8-10v-5z',
		'311': 'M-9-7h18v11h-9l-5 5v-5h-4z',
		police: 'M0-9l2.6 5.4 5.9.9-4.3 4.1 1 5.9L0 4.5l-5.2 2.8 1-5.9-4.3-4.1 5.9-.9z',
		fires: 'M0-10c4 5 7 8 7 12a7 7 0 0 1-14 0c0-3 2-5 3-7 1 3 2 4 3 4 0-3-1-6 1-9z',
		permits: 'M-9 9v-11l7-5v16M-2 9v-8h10v8M-11 9h22'
	};

	/** A seven-segment digit, every segment unlit: a counter with no figure on it. */
	const DIGIT = { width: 18, height: 34, stroke: 4 } as const;
	const segments = (x: number, y: number) => {
		const { width: w, height: h, stroke: t } = DIGIT;
		const mid = y + h / 2 - t / 2;
		return [
			[x + t, y, w - 2 * t, t],
			[x + w - t, y + t, t, h / 2 - 1.5 * t],
			[x + w - t, mid + t, t, h / 2 - 1.5 * t],
			[x + t, y + h - t, w - 2 * t, t],
			[x, mid + t, t, h / 2 - 1.5 * t],
			[x, y + t, t, h / 2 - 1.5 * t],
			[x + t, mid, w - 2 * t, t]
		] as const;
	};
</script>

<g class="ink ink-key">
	{#each of.blocks as block, index (index)}
		{#if !block.park}
			<rect
				x={block.x}
				y={block.y}
				width={block.width}
				height={block.height}
				fill="url(#{id}-k{block.level})"
			/>
		{/if}
	{/each}
</g>
<g transform="translate({plate.register.dx} {plate.register.dy})">
	<g class="ink ink-spot blend">
		{#each of.blocks as block, index (index)}
			{#if block.park}
				<rect
					x={block.x}
					y={block.y}
					width={block.width}
					height={block.height}
					fill="url(#{id}-a4)"
				/>
			{/if}
		{/each}
	</g>
</g>

<g class="ink drop">
	<rect
		x={CITY_PANEL.x}
		y={CITY_PANEL.y}
		width={CITY_PANEL.width}
		height={CITY_PANEL.height}
		rx="20"
		class="fill-canvas stroke-ink"
		fill-opacity="0.86"
		stroke-width="2.5"
	/>
	<rect
		x={CITY_PANEL.x + 21}
		y={CITY_PANEL.y + 22}
		width={CITY_PANEL.width - 42}
		height="46"
		rx="10"
		fill="none"
		class="stroke-ink"
		stroke-width="1.5"
	/>
	<circle
		cx={CITY_PANEL.x + 46}
		cy={CITY_PANEL.y + 45}
		r="9"
		class="blend fill-acid stroke-ink"
		stroke-width="1.5"
	/>
	<rect
		x={CITY_PANEL.x + 66}
		y={CITY_PANEL.y + 36}
		width="150"
		height="8"
		rx="2"
		class="fill-ink"
	/>
	<rect
		x={CITY_PANEL.x + 66}
		y={CITY_PANEL.y + 50}
		width="96"
		height="5"
		rx="2"
		class="fill-ink"
		fill-opacity="0.45"
	/>
	<text
		x={CITY_PANEL.x + CITY_PANEL.width - 38}
		y={CITY_PANEL.y + 50}
		font-size="12"
		text-anchor="end"
		class="fill-ink font-mono"
	>
		PAST 7 DAYS
	</text>
</g>
<g transform="translate({plate.register.dx} {plate.register.dy})">
	<g class="ink ink-spot blend">
		<rect
			x={CITY_PANEL.x}
			y={CITY_PANEL.y}
			width={CITY_PANEL.width}
			height={CITY_PANEL.height}
			rx="20"
			fill="none"
			class="stroke-acid"
			stroke-width="3"
		/>
	</g>
</g>

<g class="stagger d3">
	{#each of.cards as card (card.stat)}
		{@const left = card.x + (card.stat === 'permits' ? 44 : 20)}
		<g class="pop">
			<rect
				x={card.x + card.lift}
				y={card.y + card.lift}
				width={CITY_CARD.width}
				height={CITY_CARD.height}
				rx="12"
				fill="url(#{id}-k4)"
			/>
			<rect
				x={card.x}
				y={card.y}
				width={CITY_CARD.width}
				height={CITY_CARD.height}
				rx="12"
				class="fill-canvas stroke-ink"
				stroke-width="2"
			/>
			<path
				d={GLYPHS[card.stat]}
				transform="translate({card.x + 26} {card.y + 26})"
				fill="none"
				class="stroke-ink"
				stroke-width="1.8"
				stroke-linejoin="round"
				stroke-linecap="round"
			/>
			<rect
				x={card.x + 46}
				y={card.y + 20}
				width="88"
				height="6"
				rx="2"
				class="fill-ink"
				fill-opacity="0.75"
			/>
			<rect
				x={card.x + 46}
				y={card.y + 31}
				width="56"
				height="4"
				rx="2"
				class="fill-ink"
				fill-opacity="0.35"
			/>
			<text
				x={card.x + CITY_CARD.width - 16}
				y={card.y + 29}
				font-size="11"
				text-anchor="end"
				class="fill-ink font-mono"
			>
				7D
			</text>
			{#if card.stat === 'permits'}
				<text
					x={card.x + 20}
					y={card.y + 86}
					font-size="30"
					font-weight="700"
					class="fill-ink font-mono"
				>
					$
				</text>
			{/if}
			{#each [0, 1, 2] as digit (digit)}
				{#each segments(left + digit * (DIGIT.width + 7), card.y + 56) as [x, y, w, h], index (index)}
					<rect {x} {y} width={w} height={h} rx="1.5" fill="url(#{id}-k3)" />
				{/each}
			{/each}
			<rect
				x={card.x + 20}
				y={card.y + 106}
				width={CITY_CARD.width - 40}
				height="7"
				rx="3.5"
				class="blend fill-acid"
			/>
		</g>
	{/each}
</g>
