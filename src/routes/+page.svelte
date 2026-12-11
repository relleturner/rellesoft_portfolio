<script lang="ts">
	import { resolve } from '$app/paths';
	import { countIndex } from '#lib/domain/project-index.ts';
	import Cover from '#lib/ui/cover/Cover.svelte';
	import CountsBand from '#lib/ui/index/CountsBand.svelte';
	import ProjectIndex from '#lib/ui/index/ProjectIndex.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>RelleSoft</title>
	<meta name="description" content="Systems, tools and games by RelleSoft, indexed." />
</svelte:head>

<Cover entries={data.index} />

<section class="shell pt-16 pb-24" aria-labelledby="contents-heading">
	<div class="flex items-end justify-between gap-6 border-b border-ink pb-3">
		<h2
			id="contents-heading"
			class="text-5xl leading-none font-black tracking-tight uppercase stretch-expanded md:text-7xl"
		>
			Contents
		</h2>
		<a href={resolve('/work')} class="font-mono text-xs text-accent hover:underline">
			Full index →
		</a>
	</div>
	<ProjectIndex entries={data.index} label="Projects" />
</section>

<CountsBand counts={countIndex(data.index)} />
