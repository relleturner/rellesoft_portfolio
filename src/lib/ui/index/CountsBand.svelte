<script lang="ts">
	import type { IndexCounts } from '#lib/domain/project-index.ts';

	interface Props {
		counts: IndexCounts;
	}

	let { counts }: Props = $props();

	const figures = $derived([
		{ value: counts.total, label: 'projects in the index' },
		{ value: counts.agentic, label: 'built agentically' },
		{ value: counts.live, label: 'active right now' },
		{ value: counts.shipped, label: 'shipped and finished' }
	]);
</script>

<section class="band" aria-label="The index in numbers">
	<dl class="shell cols gap-y-10 py-16 lg:py-24 print:py-6">
		{#each figures as figure (figure.label)}
			<div class="col-span-2 flex flex-col md:col-span-3 lg:col-span-3">
				<dt class="order-2 mt-3 font-mono text-xs text-muted">{figure.label}</dt>
				<dd
					class="riso-overprint order-1 text-[clamp(4rem,10vw,9rem)] leading-[0.82] font-bold stretch-condensed tabular-nums print:text-5xl"
					data-ink={String(figure.value).padStart(2, '0')}
				>
					{String(figure.value).padStart(2, '0')}
				</dd>
			</div>
		{/each}
	</dl>
</section>
