<!--
	The hero plate: a two-ink halftone generated from the project's record (see domain/plate.ts),
	with the catalogue number as a giant acid numeral overprinting it, registration marks, a
	printer's colour bar and the slug line. All of it is ornament, so the whole plate is hidden from
	assistive technology; the page states the same facts in text.

	It prints once, when first on screen: black goes down, the acid pass drops into (near) register,
	a roller sweeps the sheet, the numeral lands. Transform and opacity only (and stroke-dash, to
	draw a line in). Without motion, without script, or on paper, the plate is simply there,
	finished.

	A record that names a subject (`plate: { motif: … }`) prints it over the same furniture: each
	motif is a component in `./plate/`, built from the shared build-in classes declared below
	(`ink`, `drop`, `pop`, `rise`, `draw`, with delays `d1`–`d8` and `stagger`). A motif with a
	gentle loop marks it `loop`; it runs only while the plate is on screen, the tab is visible and
	motion is welcome (`data-live`), and never on paper.
-->
<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { usePreferences } from '#lib/di/context.ts';
	import {
		PLATE_HEIGHT,
		PLATE_PITCH,
		PLATE_WIDTH,
		TINTS,
		plateFor,
		type PlateScreen,
		type PlateSource
	} from '#lib/domain/plate.ts';
	import Browser from './plate/Browser.svelte';
	import Cartridges from './plate/Cartridges.svelte';
	import City from './plate/City.svelte';
	import Field from './plate/Field.svelte';
	import MarkProof from './plate/MarkProof.svelte';
	import Schema from './plate/Schema.svelte';
	import SignalField from './plate/SignalField.svelte';
	import TradingCard from './plate/TradingCard.svelte';
	import Transit from './plate/Transit.svelte';
	import World from './plate/World.svelte';

	interface Props {
		source: PlateSource;
		/** Prints a gloss "Agentic" sticker on the plate. */
		agentic?: boolean;
	}

	let { source, agentic = false }: Props = $props();

	const uid = $props.id();
	const preferences = usePreferences();
	const plate = $derived(plateFor(source));
	const subject = $derived(plate.subject);
	const still = $derived($preferences.motion === 'reduce' || prefersReducedMotion.current);
	/** Motifs with a gentle loop: RepO₂'s pulses and the LRT's trains. */
	const loops = $derived(subject?.motif === 'signal' || subject?.motif === 'transit');

	/** Set once the plate has printed. Never unset: a plate does not un-print when scrolled away. */
	let inked = $state(false);
	/** Whether the plate is on screen now, and whether the tab is visible: a loop needs both. */
	let seen = $state(false);
	let shown = $state(true);
	const live = $derived(loops && inked && seen && shown && !still);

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
		if (!loops) {
			return () => {
				observer.disconnect();
			};
		}

		// A loop also needs to know when the plate leaves the screen and when the tab is hidden.
		const watch = new IntersectionObserver(([entry]) => {
			seen = entry?.isIntersecting === true;
		});
		watch.observe(element);
		const visibility = () => {
			shown = document.visibilityState === 'visible';
		};
		visibility();
		document.addEventListener('visibilitychange', visibility);
		return () => {
			observer.disconnect();
			watch.disconnect();
			document.removeEventListener('visibilitychange', visibility);
		};
	}

	const half = PLATE_PITCH / 2;
	const levels = TINTS.map((tint, level) => ({ level, r: tint * PLATE_PITCH })).slice(1);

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
	data-motif={subject?.motif ?? 'seeded'}
	data-inked={inked ? '' : undefined}
	data-live={live ? '' : undefined}
	data-still={still ? '' : undefined}
	{@attach press}
>
	<div
		class={[
			'frame crop-marks relative col-start-1 row-start-1 aspect-[4/3] md:aspect-[16/9] lg:col-[5/span_8] lg:aspect-[2/1]',
			subject ? 'print:aspect-[2/1]' : 'print:aspect-[3/1]'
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
				{#if subject}
					<linearGradient id="{uid}-foil" x1="0" y1="0" x2="1" y2="0">
						<stop offset="0" class="foil-aero" stop-opacity="0" />
						<stop offset="0.35" class="foil-aero" stop-opacity="0.45" />
						<stop offset="0.5" class="foil-white" stop-opacity="0.8" />
						<stop offset="0.65" class="foil-acid" stop-opacity="0.45" />
						<stop offset="1" class="foil-acid" stop-opacity="0" />
					</linearGradient>
				{/if}
			</defs>
			{#if subject?.motif === 'card'}
				<TradingCard id={uid} of={subject} {plate} {source} />
			{:else if subject?.motif === 'signal'}
				<SignalField id={uid} of={subject} {plate} />
			{:else if subject?.motif === 'world'}
				<World id={uid} of={subject} {plate} />
			{:else if subject?.motif === 'city'}
				<City id={uid} of={subject} {plate} />
			{:else if subject?.motif === 'transit'}
				<Transit id={uid} of={subject} {plate} />
			{:else if subject?.motif === 'cartridges'}
				<Cartridges id={uid} of={subject} {plate} />
			{:else if subject?.motif === 'browser'}
				<Browser id={uid} of={subject} {plate} />
			{:else if subject?.motif === 'schema'}
				<Schema id={uid} of={subject} {plate} />
			{:else if subject?.motif === 'mark'}
				<MarkProof id={uid} of={subject} {plate} />
			{:else}
				<g class="ink ink-key">
					<Field
						id={uid}
						ink="k"
						field={plate.key.field}
						width={PLATE_WIDTH}
						height={PLATE_HEIGHT}
					/>
				</g>
				<g transform="translate({plate.register.dx} {plate.register.dy})">
					<g class="ink ink-spot blend">
						<Field
							id={uid}
							ink="a"
							field={plate.spot.field}
							width={PLATE_WIDTH}
							height={PLATE_HEIGHT}
						/>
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
	.press :global(.blend) {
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

	/*
	 * The build-in classes every motif shares. None of them may sit on an element that also carries
	 * a `transform` attribute: a CSS transform replaces it. Wrap the element in a positioned group.
	 *   ink   fades in;          drop  falls into place;   pop  grows from its centre;
	 *   rise  grows up from its foot;                     draw  strokes itself in (give it
	 *         `pathLength="1"` and `stroke-dasharray="1"`).
	 * `d1`–`d8` hold an element (and its children) back by steps of 110 ms; children of `stagger`
	 * follow one another 45 ms apart where the browser knows `sibling-index()`.
	 */
	.press :global(.sheen) {
		transition: transform 900ms var(--ease-snap) 520ms;
	}
	.press :global(:is(.ink, .drop, .pop, .rise, .draw)),
	.numeral,
	.patch,
	.slug {
		transition:
			opacity 320ms var(--ease-snap),
			transform 460ms var(--ease-snap),
			stroke-dashoffset 900ms var(--ease-snap);
		transition-delay: var(--d, 0ms);
	}
	.press :global(:is(.pop, .rise)) {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.press :global(.rise) {
		transform-origin: 50% 100%;
	}
	.press :global(.d1) {
		--d: 110ms;
	}
	.press :global(.d2) {
		--d: 220ms;
	}
	.press :global(.d3) {
		--d: 330ms;
	}
	.press :global(.d4) {
		--d: 440ms;
	}
	.press :global(.d5) {
		--d: 550ms;
	}
	.press :global(.d6) {
		--d: 660ms;
	}
	.press :global(.d7) {
		--d: 770ms;
	}
	.press :global(.d8) {
		--d: 880ms;
	}
	.press :global(.stagger > *) {
		transition-delay: var(--d, 0ms);
		transition-delay: calc(var(--d, 0ms) + (sibling-index() - 1) * 45ms);
	}
	.press :global(.ink-spot) {
		transition-delay: 140ms;
	}
	.numeral {
		transition-delay: 300ms;
	}
	/* The slug line is text: it wipes in through a clip, never a fade, so its contrast holds on every frame. */
	.slug {
		transition: clip-path 420ms var(--ease-snap) 520ms;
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
		.press:not([data-inked]) :global(:is(.ink, .drop, .pop, .rise)),
		.press:not([data-inked]) .patch {
			opacity: 0;
		}
		.press:not([data-inked]) .slug {
			clip-path: inset(0 100% 0 0);
		}
		.press:not([data-inked]) :global(.ink-key) {
			transform: translateY(-18px);
		}
		.press:not([data-inked]) :global(.ink-spot) {
			transform: translate(64px, -30px);
		}
		.press:not([data-inked]) :global(.drop) {
			transform: translateY(-40px);
		}
		.press:not([data-inked]) :global(.pop) {
			transform: scale(0.3);
		}
		.press:not([data-inked]) :global(.rise) {
			transform: scaleY(0);
		}
		.press:not([data-inked]) :global(.draw) {
			stroke-dashoffset: 1;
		}
		.press:not([data-inked]) :global(.sheen) {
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

	/* A motif's loop holds still unless the plate is on screen, the tab is visible and motion is on. */
	.press :global(.loop) {
		animation-play-state: paused;
	}
	.press[data-live] :global(.loop) {
		animation-play-state: running;
	}

	.press[data-still] :global(:is(.ink, .drop, .pop, .rise, .draw, .sheen)),
	.press[data-still] :is(.numeral, .patch, .slug) {
		transition: none;
	}

	@media print {
		.press :global(:is(.ink, .drop, .pop, .rise, .draw)),
		.press :is(.numeral, .patch, .slug) {
			opacity: 1 !important;
			transform: none !important;
			stroke-dashoffset: 0 !important;
			clip-path: none !important;
			transition: none !important;
		}
		.press :global(.loop) {
			animation: none !important;
		}
		.roller,
		.press :global(.foil) {
			display: none;
		}
	}
</style>
