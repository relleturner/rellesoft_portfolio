<!--
	A numbered figure for a write-up, captioned like the diagrams (`/fig.02`). Give it an image
	(`src`, `alt`, and the image's `width` and `height`, so the page never jumps as it loads), or
	any content as children. With neither, it prints a placeholder plate in the right proportions,
	so a write-up can be laid out before its imagery exists.

	Usage (mdsvex):
		<Figure figure={2} caption="The Garden at dusk" src={garden} alt="…" width={1600} height={900} />
		<Figure figure={3} caption="The admin dashboard" ratio="16/9" />
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Ratio = '16/9' | '4/3' | '3/2' | '1/1' | '21/9' | '9/16';

	interface Common {
		/** Shown as `/fig.02`. Number figures in reading order, counting diagrams too. */
		figure?: number;
		caption: string;
		/** Small mono line under the figure: a source, a date, a credit. */
		credit?: string;
		/** `content` keeps to the measure; `wide` (the default) breaks out across the sheet. */
		size?: 'content' | 'wide';
		children?: Snippet;
	}
	interface WithImage extends Common {
		src: string;
		alt: string;
		width: number;
		height: number;
		ratio?: never;
	}
	interface WithoutImage extends Common {
		src?: undefined;
		/** Shape of the placeholder plate while there is no image. */
		ratio?: Ratio;
	}
	type Props = WithImage | WithoutImage;

	let props: Props = $props();
	const size = $derived(props.size ?? 'wide');
	const pad = (value: number) => String(value).padStart(2, '0');

	const ASPECT = {
		'16/9': 'aspect-video',
		'4/3': 'aspect-[4/3]',
		'3/2': 'aspect-[3/2]',
		'1/1': 'aspect-square',
		'21/9': 'aspect-[21/9]',
		'9/16': 'aspect-[9/16] max-h-[80vh] mx-auto'
	} as const satisfies Record<Ratio, string>;
</script>

<figure class="case-figure not-prose my-14" data-size={size}>
	<figcaption class="flex items-baseline gap-4 border-t border-ink pt-3">
		<span class="font-mono text-xs text-accent tabular-nums">
			/fig{props.figure === undefined ? '' : `.${pad(props.figure)}`}
		</span>
		<span class="text-lg font-medium stretch-wide">{props.caption}</span>
	</figcaption>

	<div class="crop-marks mt-6">
		{#if props.src !== undefined}
			<img
				src={props.src}
				alt={props.alt}
				width={props.width}
				height={props.height}
				loading="lazy"
				decoding="async"
				class="block h-auto w-full border border-line"
			/>
		{:else if props.children}
			{@render props.children()}
		{:else}
			<div
				class={[
					'placeholder grid place-items-center border border-dashed border-line-strong',
					ASPECT[props.ratio ?? '16/9']
				]}
				data-placeholder
			>
				<p class="font-mono text-xs tracking-wider text-muted uppercase">
					Plate to come · {props.ratio ?? '16/9'}
				</p>
			</div>
		{/if}
	</div>

	{#if props.credit}
		<p class="mt-3 font-mono text-xs text-muted">{props.credit}</p>
	{/if}
</figure>

<style>
	/* A drafting grid, as under the diagrams: the plate is set, the picture not yet pulled. */
	.placeholder {
		background-color: color-mix(in oklch, var(--color-surface) 40%, transparent);
		background-image:
			linear-gradient(var(--color-line) 0.5px, transparent 0.5px),
			linear-gradient(90deg, var(--color-line) 0.5px, transparent 0.5px);
		background-size: 24px 24px;
	}
	/* Out of the measure, across the sheet (and into the margin, where the sheet has one). */
	:global(.case-body) > .case-figure[data-size='wide'] {
		grid-column: full;
	}
	@media print {
		.case-figure {
			break-inside: avoid;
		}
	}
</style>
