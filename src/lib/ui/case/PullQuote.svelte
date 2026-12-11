<!--
	A pull quote for a write-up: the line set large and condensed on an acid highlight, with a
	giant overprinted quote mark. `cite` names who said it. When the quote repeats a line already in
	the text (the usual magazine pull quote), set `repeats` so screen readers do not hear it twice.

	Usage (mdsvex):
		<PullQuote cite="Relle, on the observer">
		Nothing in RepO₂ asks an agent to do anything.
		</PullQuote>
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Who said it, and where. Printed as "— cite". */
		cite?: string;
		/** The quote repeats text from the body: show it, but hide it from assistive technology. */
		repeats?: boolean;
		/** `wide` (the default) breaks out across the sheet; `content` keeps to the measure. */
		size?: 'content' | 'wide';
		children: Snippet;
	}

	let { cite, repeats = false, size = 'wide', children }: Props = $props();
</script>

<figure
	class="pull-quote not-prose my-16"
	data-size={size}
	aria-hidden={repeats ? 'true' : undefined}
>
	<span
		aria-hidden="true"
		data-mark="“"
		class="pointer-events-none block h-[0.42em] riso-ink text-[9rem] leading-[0.9] font-black stretch-condensed select-none before:content-[attr(data-mark)]"
	></span>
	<blockquote class="max-w-[56rem] border-t-4 border-ink pt-4">
		<div
			class="text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.08] font-black tracking-tight text-balance uppercase stretch-condensed"
		>
			<span class="highlight">{@render children()}</span>
		</div>
	</blockquote>
	{#if cite}
		<figcaption class="mt-4 font-mono text-xs tracking-wider text-muted uppercase">
			<span aria-hidden="true">—</span>
			{cite}
		</figcaption>
	{/if}
</figure>

<style>
	/* Each line of the quote sits on its own strip of acid, as if run through a highlighter. */
	.highlight {
		background: var(--color-acid);
		color: var(--color-on-acid);
		box-decoration-break: clone;
		padding-inline: 0.12em;
	}
	/* Markdown may wrap the quote in paragraphs; keep them on the highlighter, a break apart. */
	.highlight :global(p) {
		display: inline;
	}
	.highlight :global(p + p)::before {
		content: '\A';
		white-space: pre;
	}
	/* Out of the measure, across the sheet (and into the margin, where the sheet has one). */
	:global(.case-body) > .pull-quote[data-size='wide'] {
		grid-column: full;
	}
	@media print {
		.pull-quote {
			break-inside: avoid;
		}
	}
</style>
