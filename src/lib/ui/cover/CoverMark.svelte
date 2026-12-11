<!--
	Mark Mono on the cover, drawn from the brand geometry rather than fetched. It prints the way the
	masthead does: the face stamps in column by column, the extrusion is plotted back from the face
	one hatch line at a time, and the spot-ink pass lands off register by the masthead's own offset,
	because it is the same sheet and the same run. Decorative: the masthead names the site.
-->
<script lang="ts">
	import { num } from '#lib/brand/mark.ts';
	import { plotMark } from './plot.ts';

	interface Props {
		/** Drawn height in `em` of the masthead, so the mark scales with it. */
		height: number;
		class?: string;
	}

	let { height, class: className = '' }: Props = $props();

	/** Edge of one cell, and so the length of every hatch line (the extrusion is one cell deep). */
	const UNIT = 6;
	/** The acid pass's misregistration in `em`: riso-overprint's own (layout.css). */
	const REGISTRATION = [0.04, 0.028] as const;

	const plot = plotMark(undefined, UNIT);
	const uid = $props.id();
	const clip = `${uid}-extrusion`;

	const frame = $derived.by(() => {
		const { x, y, width, height: tall } = plot.bounds;
		// The box must also hold the off-register pass, which is set in `em` of the masthead:
		// solve for the units per em that make the box exactly `height` em tall.
		const [rx, ry] = REGISTRATION;
		const perEm = tall / (height - ry);
		const dx = rx * perEm;
		const dy = ry * perEm;
		return {
			viewBox: [x, y, width + dx, tall + dy].map((value) => num(value)).join(' '),
			ghost: `translate(${num(dx)} ${num(dy)})`
		};
	});
</script>

<svg
	viewBox={frame.viewBox}
	height="{height}em"
	class={['cover-mark', className]}
	aria-hidden="true"
	focusable="false"
>
	<defs>
		<clipPath id={clip}>
			<path d={plot.extrusion} />
		</clipPath>
	</defs>
	<g fill="none" stroke="currentColor" stroke-dasharray={UNIT} clip-path="url(#{clip})">
		{#each plot.passes as pass, index (index)}
			<g class="pass">
				<path d={pass.tops} stroke-width="0.6" />
				<path d={pass.sides} stroke-width="0.8" />
			</g>
		{/each}
	</g>
	<g fill="currentColor">
		{#each plot.columns as column, index (index)}
			<path class="column" d={column} />
		{/each}
	</g>
	<g class="drift">
		<g class="ghost">
			<path d={plot.face} transform={frame.ghost} />
		</g>
	</g>
</svg>

<style>
	.cover-mark {
		overflow: visible;
		/* The same drum speckle as the masthead's ink. */
		mask-image: var(--speckle);
		mask-size: 240px;
	}
	.ghost {
		fill: var(--color-acid);
		mix-blend-mode: var(--ink-blend);
	}

	/*
	 * The build-in. Timings come from the cover (`--t-*`), so the mark keeps time with the masthead.
	 * Declared only when motion is welcome: under the OS setting or the site's own pause the mark is
	 * simply printed, and print gets the finished sheet.
	 */
	@media screen and (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='reduce'])) .cover-mark {
			animation: grain 1200ms steps(1, end) backwards;
		}
		:global(:root:not([data-motion='reduce'])) .column {
			animation: stamp 90ms steps(1, end) backwards;
			animation-delay: var(--t-stamp, 0ms);
			animation-delay: calc(var(--t-stamp, 0ms) + (sibling-index() - 1) * 48ms);
		}
		:global(:root:not([data-motion='reduce'])) .pass {
			animation: extrude 460ms var(--ease-snap) backwards;
			animation-delay: var(--t-extrude, 0ms);
			animation-delay: calc(var(--t-extrude, 0ms) + (sibling-index() - 1) * 26ms);
		}
		:global(:root:not([data-motion='reduce'])) .ghost {
			animation:
				ink-in 140ms linear backwards,
				settle 520ms var(--ease-snap) backwards;
			animation-delay: var(--t-ghost, 0ms), var(--t-settle, 0ms);
		}
		/* As the cover scrolls away, the spot ink drifts further off register, as a long run does. */
		:global(:root:not([data-motion='reduce'])) .drift {
			animation: drift linear both;
			animation-timeline: scroll(root block);
			animation-range: 0 100vh;
		}
	}

	/* The drum speckle shivers while the ink is wet, then holds: five jumps, not a continuous repaint. */
	@keyframes grain {
		from {
			mask-position: 97px 41px;
		}
		20% {
			mask-position: -53px 88px;
		}
		40% {
			mask-position: 31px -67px;
		}
		60% {
			mask-position: -89px -23px;
		}
		80% {
			mask-position: 12px 56px;
		}
		to {
			mask-position: 0 0;
		}
	}
	@keyframes stamp {
		from {
			opacity: 0;
		}
	}
	/* Each hatch line grows from the face back along the depth axis: the letters push into the cube. */
	@keyframes extrude {
		from {
			stroke-dashoffset: 6px;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes ink-in {
		from {
			opacity: 0;
		}
	}
	/* The pass lands a little further out, then the drum pulls it back into its misregistration. */
	@keyframes settle {
		from {
			transform: translate(-4px, 2.5px);
		}
		60% {
			transform: translate(0.8px, -0.4px);
		}
		to {
			transform: none;
		}
	}
	@keyframes drift {
		to {
			translate: 5px 2px;
		}
	}
</style>
