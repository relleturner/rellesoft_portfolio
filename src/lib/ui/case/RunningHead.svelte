<!--
	The running head: where this issue sits in the index, and the issues either side of it. The
	catalogue number here is the readable one; the giant numeral on the plate is its ornament.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { IssuePosition } from '#lib/domain/issue.ts';

	interface Props {
		issue: IssuePosition | undefined;
	}

	let { issue }: Props = $props();

	const of = (count: number) => String(count).padStart(2, '0');
	const href = (slug: string) => resolve('/work/[slug]', { slug });
</script>

<nav
	aria-label="Issue"
	class="flex items-baseline justify-between gap-4 border-b border-ink py-2.5 font-mono text-[0.68rem] tracking-wider uppercase print:hidden"
>
	<p class="flex items-baseline gap-2">
		<a href={resolve('/work')} class="text-muted hover:text-ink">Index</a>
		<span aria-hidden="true" class="text-muted">/</span>
		{#if issue}
			<span class="text-accent tabular-nums" aria-current="page">
				No. {issue.number}
				<span class="text-muted">/ {of(issue.of)}</span>
			</span>
		{:else}
			<span class="text-accent" aria-current="page">Draft</span>
		{/if}
	</p>

	{#if issue && (issue.previous ?? issue.next) !== undefined}
		<ul class="flex items-baseline gap-4 tabular-nums">
			{#if issue.previous}
				<li>
					<a href={href(issue.previous.slug)} rel="prev" class="hover:text-accent">
						<span aria-hidden="true">←</span>
						<span class="sr-only">Previous issue:</span>
						No. {issue.previous.number}<span class="sr-only">, {issue.previous.title}</span>
					</a>
				</li>
			{/if}
			{#if issue.next}
				<li>
					<a href={href(issue.next.slug)} rel="next" class="hover:text-accent">
						<span class="sr-only">Next issue:</span>
						No. {issue.next.number}<span class="sr-only">, {issue.next.title}</span>
						<span aria-hidden="true">→</span>
					</a>
				</li>
			{/if}
		</ul>
	{/if}
</nav>
