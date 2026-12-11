<!--
	A case study, set as one issue of the index: a running head, the generated hero plate, the title,
	a specification sheet that sticks in the margin on wide screens, the write-up, and a folio that
	turns the page to the issues either side.
-->
<script lang="ts">
	import Folio from '#lib/ui/case/Folio.svelte';
	import { turnPagesInOrder } from '#lib/ui/case/page-turn.ts';
	import Plate from '#lib/ui/case/Plate.svelte';
	import ReadingBar from '#lib/ui/case/ReadingBar.svelte';
	import RunningHead from '#lib/ui/case/RunningHead.svelte';
	import SpecSheet from '#lib/ui/case/SpecSheet.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const Body = $derived(data.Body);
	const project = $derived(data.project);
	const issue = $derived(data.issue);

	turnPagesInOrder(() => data.issue?.sequence ?? []);
</script>

<svelte:head>
	<title>{project.title} · RelleSoft</title>
	<meta name="description" content={project.summary} />
</svelte:head>

<ReadingBar />

<article class="case-sheet">
	<header class="shell">
		<RunningHead {issue} />

		<div class="pt-14 lg:pt-16 print:pt-6">
			{#key project.slug}
				<Plate
					source={{ ...project, number: issue?.number, of: issue?.of }}
					agentic={project.tags.includes('agentic')}
				/>
			{/key}
		</div>

		<div class="border-b border-ink pt-10 pb-12 lg:pt-12 print:pt-4 print:pb-6">
			<h1
				class="max-w-[22ch] text-[clamp(2.5rem,6.4vw,6.5rem)] leading-[0.92] font-black tracking-tight text-balance uppercase stretch-wide"
			>
				{project.title}
			</h1>
			<p class="mt-6 max-w-[42rem] text-xl text-pretty text-muted">{project.summary}</p>
		</div>
	</header>

	<div class="shell">
		<div class="sheet py-12 lg:py-16">
			<SpecSheet {project} contents={data.contents} />
			<div
				class="sheet-body case-body prose mt-14 max-w-none prose-themed xl:mt-0 prose-headings:font-semibold prose-headings:stretch-wide prose-a:underline-offset-4 prose-code:font-normal prose-code:before:content-none prose-code:after:content-none"
			>
				<Body />
			</div>
		</div>
	</div>

	<Folio {issue} />
</article>

<style>
	/*
	 * Wide screens: the specification sheet takes the left margin and the measure moves over to
	 * meet it, leaving a right margin for notes. Anything that breaks out of the measure (figures,
	 * diagrams, pull quotes) spans the measure and that margin.
	 */
	@media (min-width: 80rem) {
		.sheet {
			display: grid;
			grid-template-columns: 17rem minmax(0, 1fr);
			column-gap: 3rem;
		}
		.sheet-body {
			grid-template-columns:
				[full-start content-start] minmax(0, 40rem)
				[content-end] minmax(0, 1fr)
				[full-end];
		}
	}

	/* Turning the page: the sheet slides off one way and the next slides in from the other. */
	.case-sheet {
		view-transition-name: case-sheet;
	}
	:global(::view-transition-old(case-sheet)),
	:global(::view-transition-new(case-sheet)) {
		animation-duration: 260ms;
		animation-timing-function: var(--ease-snap);
		animation-fill-mode: both;
	}
	:global(:root[data-turn='forward']::view-transition-old(case-sheet)) {
		animation-name: case-turn-away-left;
	}
	:global(:root[data-turn='forward']::view-transition-new(case-sheet)) {
		animation-name: case-turn-in-right;
	}
	:global(:root[data-turn='back']::view-transition-old(case-sheet)) {
		animation-name: case-turn-away-right;
	}
	:global(:root[data-turn='back']::view-transition-new(case-sheet)) {
		animation-name: case-turn-in-left;
	}
	@keyframes -global-case-turn-away-left {
		to {
			opacity: 0;
			transform: translateX(-6%);
		}
	}
	@keyframes -global-case-turn-away-right {
		to {
			opacity: 0;
			transform: translateX(6%);
		}
	}
	@keyframes -global-case-turn-in-right {
		from {
			opacity: 0;
			transform: translateX(6%);
		}
	}
	@keyframes -global-case-turn-in-left {
		from {
			opacity: 0;
			transform: translateX(-6%);
		}
	}
	@media print {
		.case-sheet {
			view-transition-name: none;
		}
	}
</style>
