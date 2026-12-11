<!--
	The hero plate: a two-ink halftone generated from the project's record (see domain/plate.ts),
	with the catalogue number as a giant acid numeral overprinting it, registration marks, a
	printer's colour bar and the slug line. All of it is ornament, so the whole plate is hidden from
	assistive technology; the page states the same facts in text.

	It prints once, when first on screen: black goes down, the acid pass drops into (near) register,
	a roller sweeps the sheet, the numeral lands. Transform and opacity only. Without motion, without
	script, or on paper, the plate is simply there, finished.
-->
<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { usePreferences } from '#lib/di/context.ts';
	import {
		CARD_ART_HEIGHT,
		CARD_ART_WIDTH,
		CARD_HEIGHT,
		CARD_WIDTH,
		PLATE_HEIGHT,
		PLATE_PITCH,
		PLATE_WIDTH,
		TINTS,
		plateFor,
		type PlateCard,
		type PlateField,
		type PlateScreen,
		type PlateSource
	} from '#lib/domain/plate.ts';

	interface Props {
		source: PlateSource;
		/** Prints a gloss "Agentic" sticker on the plate. */
		agentic?: boolean;
	}

	let { source, agentic = false }: Props = $props();

	const uid = $props.id();
	const preferences = usePreferences();
	const plate = $derived(plateFor(source));
	const still = $derived($preferences.motion === 'reduce' || prefersReducedMotion.current);

	/** Set once the plate has printed. Never unset: a plate does not un-print when scrolled away. */
	let inked = $state(false);

	function press(element: Element): () => void {
		if (still) {
			inked = true;
			return () => undefined;
		}
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting !== true) return;
				inked = true;
				observer.disconnect();
			},
			{ threshold: 0.25 }
		);
		observer.observe(element);
		return () => {
			observer.disconnect();
		};
	}

	const half = PLATE_PITCH / 2;
	const levels = TINTS.map((tint, level) => ({ level, r: tint * PLATE_PITCH })).slice(1);
	const centre = { x: PLATE_WIDTH / 2, y: PLATE_HEIGHT / 2 };
	const card = { x: -CARD_WIDTH / 2, y: -CARD_HEIGHT / 2 };

	/** Colour bar: solids and tints of each ink, then the two overprinted. */
	const PATCHES = [
		{ ink: 'k', tint: 1 },
		{ ink: 'k', tint: 0.7 },
		{ ink: 'k', tint: 0.4 },
		{ ink: 'k', tint: 0.15 },
		{ ink: 'a', tint: 1 },
		{ ink: 'a', tint: 0.7 },
		{ ink: 'a', tint: 0.4 },
		{ ink: 'a', tint: 0.15 },
		{ ink: 'ka', tint: 1 }
	] as const;
</script>

{#snippet screen(id: string, ink: 'k' | 'a', of: PlateScreen)}
	{#each levels as { level, r } (level)}
		<pattern
			id="{id}-{ink}{level}"
			width={PLATE_PITCH}
			height={PLATE_PITCH}
			patternUnits="userSpaceOnUse"
			patternTransform="rotate({of.angle})"
		>
			{#if of.dot === 'round'}
				<circle
					cx={half}
					cy={half}
					r={r.toFixed(2)}
					class={ink === 'k' ? 'key-ink' : 'fill-acid'}
				/>
			{:else if of.dot === 'square'}
				<rect
					x={(half - r * 0.89).toFixed(2)}
					y={(half - r * 0.89).toFixed(2)}
					width={(r * 1.78).toFixed(2)}
					height={(r * 1.78).toFixed(2)}
					class={ink === 'k' ? 'key-ink' : 'fill-acid'}
				/>
			{:else}
				<rect
					x="0"
					y={(half - r * 0.8).toFixed(2)}
					width={PLATE_PITCH}
					height={(r * 1.6).toFixed(2)}
					class={ink === 'k' ? 'key-ink' : 'fill-acid'}
				/>
			{/if}
		</pattern>
	{/each}
{/snippet}

{#snippet field(id: string, ink: 'k' | 'a', of: PlateField, width: number, height: number)}
	{#if of.shape === 'disc'}
		{#each of.bands as band, index (index)}
			{#if band.level > 0}
				<circle cx={of.cx} cy={of.cy} r={band.r} fill="url(#{id}-{ink}{band.level})" />
			{:else}
				<circle cx={of.cx} cy={of.cy} r={band.r} class="fill-canvas" />
			{/if}
		{/each}
	{:else}
		{@const span = Math.hypot(width, height)}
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
{/snippet}

<!--
	An original trading card, printed as a proof: a halftone shadow, a rounded card, a name bar, an
	art window holding its own small duotone, stat bars, rule lines and a set number, the outline
	printed again in acid off register, and a foil sheen on the card alone. No real game's frame.
-->
{#snippet tradingCard(id: string, of: PlateCard)}
	<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />
	<g transform="translate({centre.x} {centre.y}) rotate({of.tilt})">
		<g class="ink card-in">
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
					{@render field(id, 'k', of.art.key, CARD_ART_WIDTH, CARD_ART_HEIGHT)}
					<g
						transform="translate({(plate.register.dx / 3).toFixed(1)} {(
							plate.register.dy / 3
						).toFixed(1)})"
						class="blend"
					>
						{@render field(id, 'a', of.art.spot, CARD_ART_WIDTH, CARD_ART_HEIGHT)}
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
{/snippet}

{#snippet registration(className: string)}
	<svg viewBox="-10 -10 20 20" class={['size-[18px] overflow-visible', className]}>
		<g fill="none" stroke-width="0.9" class="stroke-ink">
			<circle r="5" />
			<path d="M-10 0H10M0 -10V10" />
		</g>
		<g
			transform="translate({(plate.register.dx / 4).toFixed(1)} {(plate.register.dy / 4).toFixed(
				1
			)})"
		>
			<g fill="none" stroke-width="0.9" class="ink ink-spot blend stroke-acid">
				<circle r="5" />
				<path d="M-10 0H10M0 -10V10" />
			</g>
		</g>
	</svg>
{/snippet}

<div
	class="press relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 lg:grid-cols-12 lg:gap-x-6"
	aria-hidden="true"
	data-plate={plate.run}
	data-motif={plate.card ? 'card' : 'seeded'}
	data-inked={inked ? '' : undefined}
	data-still={still ? '' : undefined}
	{@attach press}
>
	<div
		class={[
			'frame crop-marks relative col-start-1 row-start-1 aspect-[4/3] md:aspect-[16/9] lg:col-[5/span_8] lg:aspect-[2/1]',
			plate.card ? 'print:aspect-[2/1]' : 'print:aspect-[3/1]'
		]}
	>
		{@render registration('absolute -top-7 left-1/2 -translate-x-1/2')}
		<svg
			viewBox="0 0 {PLATE_WIDTH} {PLATE_HEIGHT}"
			preserveAspectRatio="xMidYMid slice"
			class="absolute inset-0 size-full border border-line-strong bg-canvas"
		>
			<defs>
				{@render screen(uid, 'k', plate.key)}
				{@render screen(uid, 'a', plate.spot)}
				{#if plate.card}
					<linearGradient id="{uid}-foil" x1="0" y1="0" x2="1" y2="0">
						<stop offset="0" class="foil-aero" stop-opacity="0" />
						<stop offset="0.35" class="foil-aero" stop-opacity="0.45" />
						<stop offset="0.5" class="foil-white" stop-opacity="0.8" />
						<stop offset="0.65" class="foil-acid" stop-opacity="0.45" />
						<stop offset="1" class="foil-acid" stop-opacity="0" />
					</linearGradient>
				{/if}
			</defs>
			{#if plate.card}
				{@render tradingCard(uid, plate.card)}
			{:else}
				<g class="ink ink-key">
					{@render field(uid, 'k', plate.key.field, PLATE_WIDTH, PLATE_HEIGHT)}
				</g>
				<g transform="translate({plate.register.dx} {plate.register.dy})">
					<g class="ink ink-spot blend">
						{@render field(uid, 'a', plate.spot.field, PLATE_WIDTH, PLATE_HEIGHT)}
					</g>
				</g>
			{/if}
			<rect class="roller blend fill-acid" x="-60" y="0" width="28" height={PLATE_HEIGHT} />
		</svg>
		{#if agentic}
			<span
				class="sticker absolute top-4 right-4 rotate-6 rounded-full px-3 py-1.5 text-[0.65rem] leading-none font-bold tracking-wider aero-gloss uppercase stretch-expanded print:hidden"
			>
				Agentic
			</span>
		{/if}
	</div>

	{#if source.number !== undefined}
		<span
			data-num={source.number}
			class="numeral pointer-events-none relative col-start-2 row-start-1 -mb-[0.06em] self-end riso-ink text-[clamp(8rem,40vw,13rem)] leading-[0.8] font-black tracking-[-0.04em] stretch-condensed tabular-nums select-none before:content-[attr(data-num)] md:text-[clamp(11rem,30vw,18rem)] lg:col-[1/span_4] lg:-ml-[0.03em] lg:text-[clamp(14rem,24vw,24rem)] print:text-[9rem]"
		></span>
	{/if}

	<div
		class="col-start-1 mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 lg:col-[5/span_8] print:mt-7"
	>
		<svg viewBox="0 0 {PATCHES.length * 18} 10" class="h-2.5 w-auto shrink-0">
			{#each PATCHES as patch, index (index)}
				<g class="patch">
					{#if patch.ink !== 'a'}
						<rect
							x={index * 18}
							width="16"
							height="10"
							class="fill-ink"
							fill-opacity={patch.tint}
						/>
					{/if}
					{#if patch.ink !== 'k'}
						<rect
							x={index * 18}
							width="16"
							height="10"
							class="blend fill-acid"
							fill-opacity={patch.tint}
						/>
					{/if}
				</g>
			{/each}
		</svg>
		<p
			class="slug font-mono text-[0.62rem] leading-tight tracking-wider text-muted uppercase tabular-nums"
		>
			{plate.slugLine.join(' · ')}
		</p>
		{@render registration('ml-auto hidden md:block')}
	</div>
</div>

<style>
	.key-ink {
		fill: var(--color-ink);
	}
	.blend {
		mix-blend-mode: var(--ink-blend);
	}
	.numeral {
		z-index: 1;
		justify-self: start;
	}
	.roller {
		opacity: 0;
	}
	.foil-aero {
		stop-color: var(--color-aero);
	}
	.foil-white {
		stop-color: oklch(1 0 0);
	}
	.foil-acid {
		stop-color: var(--color-acid);
	}
	.sheen {
		transition: transform 900ms var(--ease-snap) 520ms;
	}
	.ink,
	.numeral,
	.patch,
	.slug {
		transition:
			opacity 320ms var(--ease-snap),
			transform 460ms var(--ease-snap);
	}
	.ink-spot {
		transition-delay: 140ms;
	}
	.numeral {
		transition-delay: 300ms;
	}
	.slug {
		transition-delay: 520ms;
	}
	.patch:nth-child(2) {
		transition-delay: 40ms;
	}
	.patch:nth-child(3) {
		transition-delay: 80ms;
	}
	.patch:nth-child(4) {
		transition-delay: 120ms;
	}
	.patch:nth-child(5) {
		transition-delay: 160ms;
	}
	.patch:nth-child(6) {
		transition-delay: 200ms;
	}
	.patch:nth-child(7) {
		transition-delay: 240ms;
	}
	.patch:nth-child(8) {
		transition-delay: 280ms;
	}
	.patch:nth-child(9) {
		transition-delay: 320ms;
	}

	/*
	 * The unprinted sheet exists only where the plate will certainly print: with script to start
	 * the press and with motion allowed. Everywhere else the starting state never applies.
	 */
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		.press:not([data-inked]) .ink,
		.press:not([data-inked]) .patch,
		.press:not([data-inked]) .slug {
			opacity: 0;
		}
		.press:not([data-inked]) .ink-key {
			transform: translateY(-18px);
		}
		.press:not([data-inked]) .ink-spot {
			transform: translate(64px, -30px);
		}
		.press:not([data-inked]) .card-in {
			transform: translateY(-40px);
		}
		.press:not([data-inked]) .sheen {
			transform: translateX(-380px);
		}
		.press:not([data-inked]) .numeral {
			opacity: 0;
			transform: translateY(0.12em);
		}
		.press[data-inked]:not([data-still]) .roller {
			animation: roll 820ms var(--ease-snap) 40ms both;
		}
	}
	@keyframes roll {
		from {
			opacity: 0.9;
			transform: translateX(0);
		}
		80% {
			opacity: 0.9;
		}
		to {
			opacity: 0;
			transform: translateX(1320px);
		}
	}

	.press[data-still] :is(.ink, .numeral, .patch, .slug, .sheen) {
		transition: none;
	}

	@media print {
		.press :is(.ink, .numeral, .patch, .slug) {
			opacity: 1 !important;
			transform: none !important;
			transition: none !important;
		}
		.roller,
		.foil {
			display: none;
		}
	}
</style>
