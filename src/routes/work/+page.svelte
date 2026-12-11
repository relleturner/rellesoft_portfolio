<script lang="ts">
	import { countIndex } from '#lib/domain/project-index.ts';
	import CountsBand from '#lib/ui/index/CountsBand.svelte';
	import ProjectIndex from '#lib/ui/index/ProjectIndex.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Index · RelleSoft</title>
	<meta name="description" content="Every RelleSoft project, numbered and sortable." />
</svelte:head>

<section class="shell">
	<div class="cols gap-y-6 pt-12 pb-12 lg:pt-16">
		<h1
			class="riso-overprint col-span-4 text-display font-black tracking-tighter uppercase stretch-condensed md:col-span-6 lg:col-span-8"
			data-ink="Index"
		>
			Index
		</h1>
		<p class="col-span-4 self-end font-mono text-xs text-muted md:col-span-6 lg:col-span-4">
			Every project, numbered once. Sort by any column; the numbers stay with their rows.
		</p>
	</div>
</section>

<section class="shell pb-24">
	<ProjectIndex entries={data.index} label="All projects" />
</section>

<CountsBand counts={countIndex(data.index)} />
