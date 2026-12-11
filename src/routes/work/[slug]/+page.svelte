<script lang="ts">
	import ExternalLink from '#lib/ui/ExternalLink.svelte';
	import StatusMark from '#lib/ui/StatusMark.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const Body = $derived(data.Body);
	const project = $derived(data.project);
</script>

<svelte:head>
	<title>{project.title} · RelleSoft</title>
	<meta name="description" content={project.summary} />
</svelte:head>

<article>
	<header class="shell">
		<div class="cols gap-y-8 border-b border-ink pt-12 pb-12 lg:pt-16">
			<div class="relative col-span-4 [--num:clamp(9rem,30vw,22rem)] md:col-span-6 lg:col-span-8">
				{#if data.number}
					<p class="relative z-10 font-mono text-xs tracking-wider text-accent uppercase">
						No. {data.number}
						<span class="text-muted">/ {String(data.of).padStart(2, '0')}</span>
					</p>
					<!--
						The catalogue number as a poster: acid ink, overprinted by the title below. It is an
						ornament (the number is stated in text just above), drawn as generated content so it
						is not part of the document's text.
					-->
					<span
						aria-hidden="true"
						data-num={data.number}
						class="pointer-events-none absolute top-5 -left-[0.03em] riso-ink text-(length:--num) leading-[0.8] font-black tracking-[-0.04em] stretch-condensed tabular-nums select-none before:content-[attr(data-num)] print:hidden"
					></span>
				{/if}
				<h1
					class={[
						'relative text-statement font-black tracking-tight uppercase stretch-wide',
						data.number ? 'mt-[calc(var(--num)*0.5)] print:mt-3' : 'mt-3'
					]}
				>
					{project.title}
				</h1>
				<p class="mt-6 max-w-[40rem] text-xl text-muted">{project.summary}</p>
			</div>

			<dl
				class="col-span-4 grid grid-cols-[6rem_1fr] self-end border-t border-ink font-mono text-xs md:col-span-6 lg:col-span-4"
			>
				<dt class="border-b border-line py-2 text-muted">Year</dt>
				<dd class="border-b border-line py-2 tabular-nums">{project.year}</dd>
				<dt class="border-b border-line py-2 text-muted">Status</dt>
				<dd class="border-b border-line py-2"><StatusMark status={project.status} /></dd>
				{#if project.stack.length > 0}
					<dt class="border-b border-line py-2 text-muted">Stack</dt>
					<dd class="border-b border-line py-2">{project.stack.join(' · ')}</dd>
				{/if}
				{#if project.tags.includes('agentic')}
					<dt class="border-b border-line py-2 text-muted">Built</dt>
					<dd class="border-b border-line py-2">Agentically, with coding agents</dd>
				{/if}
				{#if project.links.length > 0}
					<dt class="py-2 text-muted">Links</dt>
					<dd class="py-2">
						<ul class="flex flex-wrap gap-x-4 gap-y-1">
							{#each project.links as link (link.href)}
								<li><ExternalLink href={link.href}>{link.label} ↗</ExternalLink></li>
							{/each}
						</ul>
					</dd>
				{/if}
			</dl>
		</div>
	</header>

	<div class="shell py-16">
		<div
			class="case-body prose max-w-none prose-themed prose-headings:font-semibold prose-headings:stretch-wide prose-a:underline-offset-4 prose-code:font-normal prose-code:before:content-none prose-code:after:content-none"
		>
			<Body />
		</div>
	</div>
</article>
