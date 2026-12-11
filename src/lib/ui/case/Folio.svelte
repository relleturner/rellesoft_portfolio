<!--
	The foot of an issue: turn the page to the one before or after, in catalogue order. At either
	end the empty side leads back to the index rather than wrapping round. The catalogue number in
	the middle is the folio.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { IssuePosition, IssueRef } from '#lib/domain/issue.ts';

	interface Props {
		issue: IssuePosition | undefined;
	}

	let { issue }: Props = $props();

	const of = (count: number) => String(count).padStart(2, '0');
	const href = (slug: string) => resolve('/work/[slug]', { slug });
</script>

{#snippet turn(to: IssueRef, direction: 'prev' | 'next')}
	<a
		href={href(to.slug)}
		rel={direction}
		class={['group block', direction === 'next' && 'md:text-right']}
		data-turn={direction}
	>
		<span class="block font-mono text-xs tracking-wider text-muted uppercase tabular-nums">
			{#if direction === 'prev'}
				<span aria-hidden="true">←</span> Previous · No. {to.number}
			{:else}
				Next · No. {to.number} <span aria-hidden="true">→</span>
			{/if}
		</span>
		<span
			class="mt-2 inline text-[clamp(1.75rem,4vw,3.25rem)] leading-[0.95] font-black uppercase stretch-condensed group-hover:bg-acid group-hover:text-on-acid group-focus-visible:bg-acid group-focus-visible:text-on-acid"
		>
			{to.title}
		</span>
	</a>
{/snippet}

{#snippet home(align: 'start' | 'end')}
	<a
		href={resolve('/work')}
		class={[
			'group block font-mono text-xs tracking-wider text-muted uppercase',
			align === 'end' && 'md:text-right'
		]}
	>
		{#if align === 'start'}<span aria-hidden="true">←</span>{/if}
		<span class="group-hover:text-ink">Back to the index</span>
		{#if align === 'end'}<span aria-hidden="true">→</span>{/if}
	</a>
{/snippet}

<nav aria-label="Turn the page" class="shell print:hidden">
	<div class="cols items-end gap-y-10 border-t-4 border-ink pt-6 pb-20">
		<div class="col-span-4 md:col-span-3 lg:col-span-5">
			{#if issue?.previous}
				{@render turn(issue.previous, 'prev')}
			{:else}
				{@render home('start')}
			{/if}
		</div>

		{#if issue}
			<p
				class="hidden text-center font-mono text-xs text-muted tabular-nums lg:col-span-2 lg:block"
			>
				<span class="block text-3xl font-black text-ink stretch-condensed">{issue.number}</span>
				of {of(issue.of)}
			</p>
		{/if}

		<div class="col-span-4 md:col-span-3 lg:col-span-5">
			{#if issue?.next}
				{@render turn(issue.next, 'next')}
			{:else}
				{@render home('end')}
			{/if}
		</div>
	</div>
</nav>
