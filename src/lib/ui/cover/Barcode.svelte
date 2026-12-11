<!--
	The build sha as a barcode, one bar per character. While the cover is live a scan line reads it,
	and each character of the sha in the caption lights as the line crosses its bar. The barcode is
	decorative and encodes nothing a scanner could read; the caption carries the sha as text.
-->
<script lang="ts">
	import { barcode } from '#lib/domain/barcode.ts';
	import { SCAN_DURATION, readKeyframes, scanLineKeyframes, scanPlan } from './scan.ts';

	interface Props {
		value: string;
		/** Printed before the value in the caption. */
		prefix: string;
		/** Read the barcode now: on screen, tab visible, motion welcome. */
		live?: boolean;
	}

	let { value, prefix, live = false }: Props = $props();
	const code = $derived(barcode(value));
	const plan = $derived(scanPlan(value));

	let line = $state<SVGRectElement>();
	const lights: HTMLElement[] = $state([]);

	/** The first read waits for the bars to print (Cover's `--t-barcode` plus the print). */
	const FIRST_READ = 1900;

	$effect(() => {
		if (!live || line === undefined) return;
		const now = Number(document.timeline.currentTime ?? 0);
		const timing = {
			duration: SCAN_DURATION,
			iterations: Infinity,
			delay: Math.max(0, FIRST_READ - now),
			fill: 'backwards' as const
		};
		const animations = [
			line.animate(scanLineKeyframes(plan), timing),
			...plan.reads.flatMap((read, index) => {
				const light = lights[index];
				return light
					? [light.animate(readKeyframes(read), { ...timing, pseudoElement: '::before' })]
					: [];
			})
		];
		// One clock for the line and every light, so a character lights as the line crosses it.
		for (const animation of animations) animation.startTime = now;
		return () => {
			for (const animation of animations) animation.cancel();
		};
	});
</script>

<figure class="inline-flex flex-col gap-1 bg-canvas p-2 ring-1 ring-ink" data-barcode>
	<svg
		viewBox="0 0 {code.width} 24"
		class="h-12 w-auto overflow-hidden"
		preserveAspectRatio="none"
		aria-hidden="true"
	>
		<g class="bars">
			{#each code.bars as bar (bar.x)}
				<rect x={bar.x} y="0" width={bar.width} height="24" class="fill-ink" />
			{/each}
		</g>
		{#if live}
			<rect bind:this={line} class="scan" x="0" y="-2" width="0.7" height="28" data-scan />
		{/if}
	</svg>
	<figcaption class="font-mono text-[0.6rem] leading-none tracking-wider tabular-nums">
		{prefix}
		<span class="whitespace-nowrap">
			{#each plan.reads as read, index (index)}<span class="read" bind:this={lights[index]}>
					{read.char}
				</span>{/each}
		</span>
	</figcaption>
</figure>

<style>
	.scan {
		fill: var(--color-acid);
		mix-blend-mode: var(--ink-blend);
	}
	.read {
		position: relative;
	}
	/* The light under each character: invisible until the scan line crosses its bar. */
	.read::before {
		content: '';
		position: absolute;
		inset: -0.2em -0.05em;
		background: var(--color-acid);
		mix-blend-mode: var(--ink-blend);
		opacity: 0;
	}

	/* The bars print left to right, after the masthead has. */
	@media screen and (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='reduce'])) .bars {
			animation: print 520ms var(--ease-snap) backwards;
			animation-delay: var(--t-barcode, 0ms);
		}
	}
	@media print {
		.read::before {
			display: none;
		}
	}

	@keyframes print {
		from {
			clip-path: inset(0 100% 0 0);
		}
		to {
			clip-path: inset(0);
		}
	}
</style>
