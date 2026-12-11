<!--
	`card`: an original trading card, printed as a proof: a halftone shadow, a rounded card, a name
	bar, an art window holding its own small duotone, stat bars, rule lines and a set number, the
	outline printed again in acid off register, and a foil sheen on the card alone. No real game's
	frame.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PLATE_HEIGHT, PLATE_WIDTH, type Plate, type PlateSource } from '#lib/domain/plate.ts';
	import {
		CARD_ART_HEIGHT,
		CARD_ART_WIDTH,
		CARD_HEIGHT,
		CARD_WIDTH,
		type PlateCard
	} from '#lib/domain/plate/card.ts';
	import Field from './Field.svelte';

	interface Props {
		id: string;
		of: PlateCard;
		plate: Plate;
		source: PlateSource;
	}

	let { id, of, plate, source }: Props = $props();

	const centre = { x: PLATE_WIDTH / 2, y: PLATE_HEIGHT / 2 };
	const card = { x: -CARD_WIDTH / 2, y: -CARD_HEIGHT / 2 };
</script>

<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />
<g transform="translate({centre.x} {centre.y}) rotate({of.tilt})">
	<g class="ink drop card-in">
		<rect
			x={card.x + 18}
			y={card.y + 20}
			width={CARD_WIDTH}
			height={CARD_HEIGHT}
			rx="22"
			fill="url(#{id}-k4)"
		/>
		<rect
			x={card.x}
			y={card.y}
			width={CARD_WIDTH}
			height={CARD_HEIGHT}
			rx="22"
			class="fill-canvas stroke-ink"
			stroke-width="3"
		/>
		<rect
			x={card.x + 14}
			y={card.y + 14}
			width={CARD_WIDTH - 28}
			height={CARD_HEIGHT - 28}
			rx="12"
			fill="none"
			class="stroke-ink"
			stroke-width="1.2"
		/>

		<rect x="-144" y="-212" width="288" height="34" rx="6" class="blend fill-acid" />
		<rect x="-144" y="-212" width="288" height="34" rx="6" fill="none" class="stroke-ink" />
		<text x="-134" y="-189" font-size="17" font-weight="700" class="fill-on-acid font-mono">
			{source.slug.toUpperCase()}
		</text>
		{#if source.number !== undefined}
			<text x="134" y="-190" font-size="12" text-anchor="end" class="fill-on-acid font-mono">
				No. {source.number}
			</text>
		{/if}

		<g transform="translate(-144 -168)">
			<clipPath id="{id}-art">
				<rect width={CARD_ART_WIDTH} height={CARD_ART_HEIGHT} />
			</clipPath>
			<g clip-path="url(#{id}-art)">
				<rect width={CARD_ART_WIDTH} height={CARD_ART_HEIGHT} class="fill-canvas" />
				<Field {id} ink="k" field={of.art.key} width={CARD_ART_WIDTH} height={CARD_ART_HEIGHT} />
				<g
					transform="translate({(plate.register.dx / 3).toFixed(1)} {(
						plate.register.dy / 3
					).toFixed(1)})"
					class="blend"
				>
					<Field {id} ink="a" field={of.art.spot} width={CARD_ART_WIDTH} height={CARD_ART_HEIGHT} />
				</g>
			</g>
			<rect
				width={CARD_ART_WIDTH}
				height={CARD_ART_HEIGHT}
				fill="none"
				class="stroke-ink"
				stroke-width="1.5"
			/>
		</g>

		<rect
			x="-144"
			y="38"
			width="288"
			height="22"
			fill="none"
			class="stroke-ink"
			stroke-width="0.8"
		/>
		<text x="-136" y="53" font-size="10" class="fill-ink font-mono">
			SET {source.number ?? '00'}/{String(source.of ?? 0).padStart(2, '0')} · {source.year}
		</text>
		<path d="M128 43l6 6-6 6-6-6z" class="blend fill-acid stroke-ink" stroke-width="0.8" />

		{#each of.stats as stat, index (index)}
			<rect
				x="-144"
				y={74 + index * 22}
				width="40"
				height="9"
				class="fill-ink"
				fill-opacity="0.7"
			/>
			<rect
				x="-92"
				y={74 + index * 22}
				width={(236 * stat).toFixed(1)}
				height="9"
				class="blend fill-acid"
			/>
			<rect
				x="-92"
				y={74 + index * 22}
				width="236"
				height="9"
				fill="none"
				class="stroke-ink"
				stroke-width="0.8"
			/>
		{/each}

		{#each [0.94, 0.88, 0.6] as line, index (index)}
			<rect
				x="-144"
				y={170 + index * 11}
				width={288 * line}
				height="3"
				class="fill-ink"
				fill-opacity="0.35"
			/>
		{/each}
		<text x="-144" y="216" font-size="9" class="fill-ink font-mono">RS·{plate.run}</text>
		<text x="144" y="216" font-size="9" text-anchor="end" class="fill-ink font-mono">
			{source.year}
		</text>
	</g>

	<g transform="translate({plate.register.dx} {plate.register.dy})">
		<rect
			x={card.x}
			y={card.y}
			width={CARD_WIDTH}
			height={CARD_HEIGHT}
			rx="22"
			fill="none"
			stroke-width="3"
			class="ink ink-spot blend stroke-acid"
		/>
	</g>

	<clipPath id="{id}-card">
		<rect x={card.x} y={card.y} width={CARD_WIDTH} height={CARD_HEIGHT} rx="22" />
	</clipPath>
	<g clip-path="url(#{id}-card)" class="foil">
		<g class="sheen">
			<rect
				x="-120"
				y="-320"
				width="150"
				height="640"
				transform="rotate(24)"
				fill="url(#{id}-foil)"
			/>
		</g>
	</g>
</g>
