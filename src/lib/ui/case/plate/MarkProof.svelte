<!--
	`mark`: this site, as its own mark, printed the way the cover prints it. The face stamps in
	column by column, the extrusion is plotted back from it one hatch line at a time, the spot pass
	lands off register, and a halftone shadow lies under it all. The geometry is the cover's
	(`plotMark`), so it is the brand's own.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PLATE_HEIGHT, PLATE_WIDTH, type Plate } from '#lib/domain/plate.ts';
	import { MARK_UNIT, type PlateMark } from '#lib/domain/plate/mark.ts';
	import { plotMark } from '#lib/ui/cover/plot.ts';

	interface Props {
		id: string;
		of: PlateMark;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	const plot = plotMark(undefined, MARK_UNIT);
</script>

<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />

<g transform="translate({of.x} {of.y})">
	<g class="ink">
		<path d={plot.face} transform="translate({of.shadow.dx} {of.shadow.dy})" fill="url(#{id}-k4)" />
		<path
			d={plot.extrusion}
			transform="translate({of.shadow.dx} {of.shadow.dy})"
			fill="url(#{id}-k4)"
		/>
	</g>
	<clipPath id="{id}-extrusion">
		<path d={plot.extrusion} />
	</clipPath>
	<path d={plot.extrusion} class="ink fill-canvas" />
	<g fill="none" class="stroke-ink" stroke-dasharray={MARK_UNIT} clip-path="url(#{id}-extrusion)">
		{#each plot.passes as pass, index (index)}
			<g class="extrude">
				<path d={pass.tops} stroke-width="2.2" />
				<path d={pass.sides} stroke-width="3" />
			</g>
		{/each}
	</g>
	<path
		d={plot.extrusion}
		fill="none"
		class="ink stroke-ink"
		stroke-width="1.5"
		stroke-linejoin="round"
	/>
	<g class="stagger d1">
		{#each plot.columns as column, index (index)}
			<path d={column} class="ink fill-ink" />
		{/each}
	</g>
</g>
<g transform="translate({of.x + plate.register.dx} {of.y + plate.register.dy})">
	<g class="ink ink-spot blend">
		<path d={plot.face} class="fill-acid" />
	</g>
</g>

<style>
	.extrude {
		transition: stroke-dashoffset 460ms var(--ease-snap);
		transition-delay: 500ms;
		transition-delay: calc(500ms + (sibling-index() - 1) * 26ms);
	}
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		:global(.press:not([data-inked])) .extrude {
			stroke-dashoffset: 34px;
		}
	}
	:global(.press[data-still]) .extrude {
		transition: none;
	}
	@media print {
		.extrude {
			stroke-dashoffset: 0 !important;
			transition: none !important;
		}
	}
</style>
