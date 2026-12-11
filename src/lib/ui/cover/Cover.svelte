<!--
	The home page as an issue cover: an overprinted masthead, a standfirst, cover lines taken from
	the index itself, a gloss sticker with the real counts, and a barcode printed from the build.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { countIndex, type IndexEntry } from '#lib/domain/project-index.ts';
	import Barcode from './Barcode.svelte';

	interface Props {
		entries: readonly IndexEntry[];
	}

	let { entries }: Props = $props();

	const counts = $derived(countIndex(entries));
	const lines = $derived(entries.slice(0, 3));
	const issue = __BUILD__.date.slice(0, 4);
	const pad = (value: number) => String(value).padStart(2, '0');
	/** The cover line is the summary's first sentence, so it stays a line. */
	const firstSentence = (text: string) => /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;
</script>

<section class="relative isolate shell overflow-x-clip" aria-labelledby="masthead">
	<div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 print:hidden">
		<span class="absolute top-28 right-[6%] size-28 animate-float aero-orb md:size-44"></span>
		<span
			class="absolute right-[2%] bottom-24 hidden size-16 animate-float aero-orb [animation-delay:-2.5s] lg:block"
		></span>
		<span
			class="absolute top-[52%] left-[38%] hidden size-12 animate-float aero-orb [animation-delay:-4s] lg:block"
		></span>
	</div>

	<div class="relative border-b-4 border-ink pt-6 pb-10">
		<p
			class="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-ink pb-2 font-mono text-[0.68rem] tracking-wider uppercase"
		>
			<span>Issue {issue} · No. {pad(counts.total)}</span>
			<span class="hidden md:inline">Systems · Tools · Games</span>
			<span class="tabular-nums">Build {__BUILD__.sha}</span>
		</p>

		<h1
			id="masthead"
			class="riso-overprint mt-4 text-[clamp(4.25rem,18.6vw,19.5rem)] leading-[0.78] font-black tracking-[-0.035em] uppercase stretch-condensed"
			data-ink="RelleSoft"
		>
			RelleSoft
		</h1>

		<div class="mt-10 cols gap-y-10">
			<p
				class="col-span-4 text-2xl leading-snug font-medium text-balance stretch-wide md:col-span-6 lg:col-span-5"
			>
				Systems, tools and games.
				<span class="text-muted">Classic code and agentic work, indexed inside.</span>
			</p>

			<ol
				class="col-span-4 space-y-4 md:col-span-4 lg:col-span-4 lg:col-start-7"
				aria-label="In this issue"
			>
				{#each lines as entry (entry.project.slug)}
					<li class="grid grid-cols-[2.5rem_1fr] items-baseline border-t border-ink pt-2">
						<span class="font-mono text-xs tabular-nums">{entry.number}</span>
						<a href={resolve('/work/[slug]', { slug: entry.project.slug })} class="group block">
							<span
								class="text-lg leading-tight font-bold uppercase stretch-expanded group-hover:bg-acid group-hover:text-on-acid"
							>
								{entry.project.title}
							</span>
							<span class="mt-1 block text-sm text-muted">
								{firstSentence(entry.project.summary)}
							</span>
						</a>
					</li>
				{/each}
			</ol>

			<div
				class="col-span-4 flex items-end justify-between gap-6 md:col-span-2 md:flex-col md:items-end lg:col-span-2 lg:col-start-11"
			>
				<p
					class="grid size-32 shrink-0 -rotate-12 place-items-center rounded-full text-center leading-tight aero-gloss"
				>
					<span>
						<span class="block text-3xl font-black stretch-condensed tabular-nums">
							{pad(counts.total)}
						</span>
						<span class="block text-[0.6rem] font-bold tracking-wider uppercase stretch-expanded">
							projects
						</span>
						<span class="block text-[0.6rem] font-bold tracking-wider uppercase stretch-expanded">
							{pad(counts.agentic)} agentic
						</span>
					</span>
				</p>
				<Barcode value={__BUILD__.sha} caption="RELLESOFT.COM {__BUILD__.sha}" />
			</div>
		</div>
	</div>
</section>
