<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		DEFAULT_SORT,
		nextSort,
		sortIndex,
		type IndexEntry,
		type IndexSort,
		type SortKey
	} from '#lib/domain/project-index.ts';
	import { withViewTransition } from '#lib/ui/motion.ts';
	import StatusMark from '#lib/ui/StatusMark.svelte';
	import TagBadge from '#lib/ui/TagBadge.svelte';

	interface Props {
		entries: readonly IndexEntry[];
		/** Names the table for assistive technology; the visible heading lives on the page. */
		label: string;
	}

	let { entries, label }: Props = $props();

	let sort = $state<IndexSort>(DEFAULT_SORT);
	const rows = $derived(sortIndex(entries, sort));

	const COLUMNS = [
		{ key: 'number', text: 'No.', width: 'w-1/12' },
		{ key: 'title', text: 'Project', width: 'w-5/12' },
		{ key: null, text: 'Stack', width: 'w-3/12' },
		{ key: 'year', text: 'Year', width: 'w-1/12' },
		{ key: 'status', text: 'Status', width: 'w-2/12' }
	] as const satisfies readonly { key: SortKey | null; text: string; width: string }[];

	function sortBy(key: SortKey): void {
		withViewTransition(() => {
			sort = nextSort(sort, key);
		});
	}

	const href = (entry: IndexEntry) => resolve('/work/[slug]', { slug: entry.project.slug });
</script>

<!-- Wide screens: the sortable table. -->
<table class="hidden w-full table-fixed border-collapse text-left md:table print:table">
	<caption class="sr-only">{label}, sortable by column</caption>
	<colgroup>
		{#each COLUMNS as column (column.text)}
			<col class={column.width} />
		{/each}
	</colgroup>
	<thead class="border-b-2 border-ink font-mono text-xs text-muted uppercase">
		<tr>
			{#each COLUMNS as column (column.text)}
				<th
					scope="col"
					class="py-3 pr-4 font-normal"
					aria-sort={column.key !== null && column.key === sort.key ? sort.direction : undefined}
				>
					{#if column.key === null}
						{column.text}
					{:else}
						{@const key = column.key}
						<button
							type="button"
							class="inline-flex items-center gap-1 uppercase hover:text-ink print:hidden"
							onclick={() => {
								sortBy(key);
							}}
						>
							{column.text}
							<span aria-hidden="true" class="w-3 text-accent">
								{#if sort.key === key}{sort.direction === 'ascending' ? '↑' : '↓'}{/if}
							</span>
						</button>
						<!-- Chromium drops form controls from a <thead> it repeats on later pages. -->
						<span class="hidden print:inline">{column.text}</span>
					{/if}
				</th>
			{/each}
		</tr>
	</thead>
	<tbody>
		{#each rows as entry (entry.project.slug)}
			<tr class="index-row group relative border-b border-line align-baseline">
				<td class="py-5 pr-4 font-mono text-sm text-muted tabular-nums">{entry.number}</td>
				<td class="py-5 pr-4">
					<span class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
						<a
							href={href(entry)}
							class="text-xl font-medium stretch-wide after:absolute after:inset-0 focus-visible:outline-none"
						>
							{entry.project.title}
						</a>
						{#each entry.project.tags as tag (tag)}
							<TagBadge {tag} />
						{/each}
					</span>
					<span class="mt-1 line-clamp-2 hidden text-sm text-muted lg:block print:block">
						{entry.project.summary}
					</span>
				</td>
				<td class="py-5 pr-4 font-mono text-xs text-muted">
					{entry.project.stack.length > 0 ? entry.project.stack.slice(0, 3).join(' · ') : '—'}
				</td>
				<td class="py-5 pr-4 font-mono text-sm tabular-nums">{entry.project.year}</td>
				<td class="py-5 font-mono text-xs"><StatusMark status={entry.project.status} /></td>
			</tr>
		{/each}
	</tbody>
</table>

<!-- Narrow screens: the same rows as a list, in catalogue order. -->
<ol class="border-t border-ink md:hidden print:hidden" aria-label={label}>
	{#each entries as entry (entry.project.slug)}
		<li class="index-row group relative border-b border-line py-4">
			<div class="flex items-baseline gap-3">
				<span class="font-mono text-xs text-muted tabular-nums">{entry.number}</span>
				<a
					href={href(entry)}
					class="text-lg font-medium stretch-wide after:absolute after:inset-0 focus-visible:outline-none"
				>
					{entry.project.title}
				</a>
				{#each entry.project.tags as tag (tag)}
					<TagBadge {tag} />
				{/each}
			</div>
			<p class="mt-1 flex flex-wrap gap-x-3 pl-8 font-mono text-xs text-muted">
				<span class="tabular-nums">{entry.project.year}</span>
				<StatusMark status={entry.project.status} />
			</p>
		</li>
	{/each}
</ol>

<style>
	/* Row wipe: the accent fills left to right on hover or keyboard focus, then text inverts. */
	.index-row {
		background-image: linear-gradient(var(--color-acid), var(--color-acid));
		background-repeat: no-repeat;
		background-size: 0% 100%;
		transition: background-size 140ms var(--ease-snap);
	}
	.index-row:hover,
	.index-row:focus-within {
		background-size: 100% 100%;
	}
	.index-row:is(:hover, :focus-within) :global(*) {
		color: var(--color-on-acid);
	}
	.index-row:focus-within {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
</style>
