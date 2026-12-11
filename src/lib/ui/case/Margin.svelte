<!--
	A margin note: a short aside to the paragraph that follows it. In the text column on narrow
	screens; on wide screens it hangs in the right margin, level with that paragraph. Keep it to a
	few lines, as it takes no room of its own out there. `label` is a small mono kicker.

	Usage (mdsvex), placed just before the paragraph it annotates:
		<Margin label="Note">The observer never launches a model.</Margin>

		The paragraph the note belongs to…
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		label?: string;
		children: Snippet;
	}

	let { label, children }: Props = $props();
</script>

<aside role="note" class="margin-note not-prose my-6">
	<div class="inner border-l-2 border-acid pl-4 text-sm leading-snug text-muted">
		{#if label}
			<p class="mb-1 font-mono text-[0.68rem] tracking-wider text-accent uppercase">{label}</p>
		{/if}
		<div class="body">{@render children()}</div>
	</div>
</aside>

<style>
	.body :global(p + p) {
		margin-top: 0.5em;
	}
	.body :global(a) {
		color: var(--color-accent);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	@media (min-width: 80rem) {
		:global(.case-body) > .margin-note {
			position: relative;
			height: 0;
			margin: 0;
		}
		:global(.case-body) > .margin-note > .inner {
			position: absolute;
			top: 1.5rem;
			left: calc(100% + 2rem);
			width: 12rem;
		}
	}
	@media (min-width: 96rem) {
		:global(.case-body) > .margin-note > .inner {
			left: calc(100% + 3rem);
			width: 16rem;
		}
	}
	@media print {
		.margin-note {
			break-inside: avoid;
		}
	}
</style>
