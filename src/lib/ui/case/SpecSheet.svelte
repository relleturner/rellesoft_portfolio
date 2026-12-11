<!--
	The specification sheet: the record's facts, and the write-up's sections as a numbered contents
	list. On wide screens it sticks in the left margin while the write-up scrolls past, and the
	section in view is marked. The numbers match the /01, /02 the body prints over its headings.
-->
<script lang="ts">
	import type { ProjectSummary } from '#lib/domain/project.ts';
	import type { ContentsEntry } from '#lib/ports/project-repository.ts';
	import ExternalLink from '#lib/ui/ExternalLink.svelte';
	import StatusMark from '#lib/ui/StatusMark.svelte';

	interface Props {
		project: ProjectSummary;
		contents: readonly ContentsEntry[];
	}

	let { project, contents }: Props = $props();

	const uid = $props.id();
	const pad = (value: number) => String(value).padStart(2, '0');

	/** The section being read: the last heading to have passed the top third of the viewport. */
	let current = $state<string | undefined>(undefined);

	function spy(): () => void {
		const headings = contents
			.map((entry) => document.getElementById(entry.id))
			.filter((heading): heading is HTMLElement => heading !== null);
		if (headings.length === 0) return () => undefined;
		const passed = new Set<Element>();
		const observer = new IntersectionObserver(
			(records) => {
				for (const record of records) {
					// Above the band: read. Below it: not yet.
					if (record.boundingClientRect.top < (record.rootBounds?.top ?? 0) + 1) {
						passed.add(record.target);
					} else if (!record.isIntersecting) {
						passed.delete(record.target);
					} else {
						passed.add(record.target);
					}
				}
				current = headings.findLast((heading) => passed.has(heading))?.id;
			},
			{ rootMargin: '0px 0px -66% 0px' }
		);
		for (const heading of headings) observer.observe(heading);
		return () => {
			observer.disconnect();
		};
	}
</script>

<section
	aria-labelledby="{uid}-spec"
	class="spec-sheet cols gap-y-10 font-mono text-xs xl:sticky xl:top-8 xl:block xl:self-start"
	{@attach spy}
>
	<div class="col-span-4 md:col-span-3 lg:col-span-6">
		<h2 id="{uid}-spec" class="border-b border-ink pb-2 tracking-wider text-muted uppercase">
			Specification
		</h2>
		<dl class="grid grid-cols-[6rem_1fr]">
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

	{#if contents.length > 1}
		<nav
			aria-labelledby="{uid}-contents"
			class="col-span-4 md:col-span-3 lg:col-span-6 xl:mt-10 print:hidden"
		>
			<h2 id="{uid}-contents" class="border-b border-ink pb-2 tracking-wider text-muted uppercase">
				Contents
			</h2>
			<ol>
				{#each contents as entry, index (entry.id)}
					<li class="border-b border-line">
						<a
							href="#{entry.id}"
							class="group grid grid-cols-[2.5rem_1fr] py-2 hover:text-ink aria-[current=location]:text-ink"
							aria-current={current === entry.id ? 'location' : undefined}
						>
							<span class="text-accent tabular-nums">/{pad(index + 1)}</span>
							<span
								class="font-sans text-sm text-muted group-hover:text-ink group-aria-[current=location]:font-semibold group-aria-[current=location]:text-ink"
							>
								{entry.text}
							</span>
						</a>
					</li>
				{/each}
			</ol>
		</nav>
	{/if}
</section>
