<!--
	`cartridges`: the game jams. Two generic cartridges, leaning apart, each throwing a halftone
	shadow, each with a label window holding its own pixel sprite on a faint grid: a snowman in
	falling snow, a candy pipe over a crate. A foil sheen crosses the label strips, the outlines print
	again in acid off register, and the label strip names the jam and its length.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PLATE_HEIGHT, PLATE_WIDTH, type Plate } from '#lib/domain/plate.ts';
	import { CARTRIDGE, SPRITE_SIZE, type PlateCartridges } from '#lib/domain/plate/cartridges.ts';

	interface Props {
		id: string;
		of: PlateCartridges;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	const w = CARTRIDGE.width / 2;
	const h = CARTRIDGE.height / 2;
	/** A generic cartridge: one corner clipped, a connector tab with its contacts below. */
	const body = `M${-w + 10} ${-h}H${w - 30}L${w} ${-h + 30}V${h - 28}H${w - 26}V${h}H${-w + 26}V${h - 28}H${-w}V${-h + 10}Q${-w} ${-h} ${-w + 10} ${-h}Z`;
	const PIXEL = 12;
	const frame = { x: (-SPRITE_SIZE * PIXEL) / 2, y: -h + 30, size: SPRITE_SIZE * PIXEL };
	const grid = Array.from({ length: SPRITE_SIZE - 1 }, (_, i) => {
		const at = (i + 1) * PIXEL;
		return `M${frame.x + at} ${frame.y}v${frame.size}M${frame.x} ${frame.y + at}h${frame.size}`;
	}).join('');
	const contacts = Array.from(
		{ length: 9 },
		(_, i) => `M${-w + 40 + i * ((CARTRIDGE.width - 80) / 8)} ${h - 20}v14`
	).join('');
	const ridges = Array.from({ length: 4 }, (_, i) => `M${-w + 16} ${-h + 40 + i * 9}h16`).join('');

	const at = (cell: number) => cell * PIXEL;
	const edges = (outline: readonly (readonly [number, number, number, number])[]) =>
		outline
			.map(
				([x1, y1, x2, y2]) =>
					`M${frame.x + at(x1)} ${frame.y + at(y1)}L${frame.x + at(x2)} ${frame.y + at(y2)}`
			)
			.join('');
</script>

<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />

{#each of.cartridges as cartridge, index (index)}
	<g transform="translate({cartridge.x} {cartridge.y}) rotate({cartridge.tilt})">
		<g class={['ink drop', index === 1 && 'd2']}>
			<path d={body} transform="translate(16 18)" fill="url(#{id}-k4)" />
			<path d={body} class="fill-canvas stroke-ink" stroke-width="3" stroke-linejoin="round" />
			<path d={ridges} class="stroke-ink" stroke-width="2" stroke-linecap="round" />
			<path d={contacts} class="stroke-ink" stroke-width="5" />
			<rect
				x={frame.x - 6}
				y={frame.y - 6}
				width={frame.size + 12}
				height={frame.size + 12}
				rx="6"
				fill="url(#{id}-k2)"
				class="stroke-ink"
				stroke-width="2"
			/>
			<path d={grid} class="stroke-ink" stroke-width="0.6" stroke-opacity="0.2" />
			{#each cartridge.pixels as pixel, p (p)}
				<rect
					x={frame.x + at(pixel.x)}
					y={frame.y + at(pixel.y)}
					width={PIXEL}
					height={PIXEL}
					class={pixel.ink === '#'
						? 'fill-ink'
						: pixel.ink === '+'
							? 'blend fill-acid'
							: 'fill-canvas'}
				/>
			{/each}
			<path
				d={edges(cartridge.outline)}
				class="stroke-ink"
				stroke-width="2.5"
				stroke-linecap="square"
			/>
			{#each cartridge.specks as speck, s (s)}
				{#if speck.ink === '+'}
					<rect
						x={frame.x + at(speck.x) + 2}
						y={frame.y + at(speck.y) + 2}
						width={PIXEL - 4}
						height={PIXEL - 4}
						class="blend fill-acid stroke-ink"
						stroke-width="1.5"
					/>
				{:else}
					<rect
						x={frame.x + at(speck.x) + 4}
						y={frame.y + at(speck.y) + 4}
						width={PIXEL - 8}
						height={PIXEL - 8}
						class="fill-ink"
					/>
				{/if}
			{/each}
			<rect
				x={-w + 22}
				y={frame.y + frame.size + 16}
				width={CARTRIDGE.width - 44}
				height="28"
				rx="4"
				class="blend fill-acid stroke-ink"
				stroke-width="2"
			/>
			<text
				x={-w + 34}
				y={frame.y + frame.size + 35}
				font-size="14"
				font-weight="700"
				class="fill-on-acid font-mono"
			>
				{cartridge.label}
			</text>
		</g>
	</g>
	<g
		transform="translate({cartridge.x + plate.register.dx} {cartridge.y +
			plate.register.dy}) rotate({cartridge.tilt})"
	>
		<g class="ink ink-spot blend">
			<path d={body} fill="none" class="stroke-acid" stroke-width="3.5" stroke-linejoin="round" />
		</g>
	</g>
	<g transform="translate({cartridge.x} {cartridge.y}) rotate({cartridge.tilt})">
		<clipPath id="{id}-label{index}">
			<rect
				x={-w + 22}
				y={frame.y + frame.size + 16}
				width={CARTRIDGE.width - 44}
				height="28"
				rx="4"
			/>
		</clipPath>
		<g clip-path="url(#{id}-label{index})" class="foil">
			<g class="sheen">
				<rect
					x="70"
					y="-300"
					width="70"
					height="600"
					transform="rotate(24)"
					fill="url(#{id}-foil)"
				/>
			</g>
		</g>
	</g>
{/each}
