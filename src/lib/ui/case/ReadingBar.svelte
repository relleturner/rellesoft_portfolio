<!--
	Reading progress as a printer's colour bar along the top of the sheet: the patches print one by
	one as the page is read. It is driven by the scroll position itself (a CSS scroll timeline), so
	it costs no script, and it moves in whole patches, never gliding. Browsers without scroll
	timelines, and paper, simply do not show it. Decorative: the scrollbar already says where you are.
-->
<script lang="ts">
	const PATCHES = [
		{ ink: 'k', tint: 1 },
		{ ink: 'k', tint: 0.75 },
		{ ink: 'k', tint: 0.5 },
		{ ink: 'k', tint: 0.25 },
		{ ink: 'ka', tint: 1 },
		{ ink: 'a', tint: 1 },
		{ ink: 'a', tint: 0.75 },
		{ ink: 'a', tint: 0.5 },
		{ ink: 'a', tint: 0.25 },
		{ ink: 'ka', tint: 0.5 }
	] as const;
</script>

<div class="reading-bar" aria-hidden="true" data-reading-bar>
	<svg viewBox="0 0 {PATCHES.length * 10} 1" preserveAspectRatio="none" class="block size-full">
		{#each PATCHES as patch, index (index)}
			{#if patch.ink !== 'a'}
				<rect x={index * 10} width="9.6" height="1" class="fill-ink" fill-opacity={patch.tint} />
			{/if}
			{#if patch.ink !== 'k'}
				<rect
					x={index * 10}
					width="9.6"
					height="1"
					class="blend fill-acid"
					fill-opacity={patch.tint}
				/>
			{/if}
		{/each}
	</svg>
	<span class="unprinted"></span>
</div>

<style>
	.reading-bar {
		display: none;
	}
	.blend {
		mix-blend-mode: var(--ink-blend);
	}
	@supports (animation-timeline: scroll()) {
		.reading-bar {
			position: fixed;
			inset-inline: 0;
			top: 0;
			z-index: 30;
			display: block;
			height: 5px;
			pointer-events: none;
		}
		/* The patches not yet read lie under a veil of paper; it draws back a patch at a time. */
		.unprinted {
			position: absolute;
			inset: 0;
			background: color-mix(in oklch, var(--color-canvas) 88%, transparent);
			border-bottom: 1px solid var(--color-line);
			transform-origin: right;
			animation: read auto linear both;
			animation-timing-function: steps(10, end);
			animation-timeline: scroll(root block);
		}
	}
	@keyframes read {
		from {
			transform: scaleX(1);
		}
		to {
			transform: scaleX(0);
		}
	}
	@media print {
		.reading-bar {
			display: none;
		}
	}
</style>
