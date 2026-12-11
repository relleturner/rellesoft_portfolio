<script lang="ts">
	import type { ProjectTag } from '#lib/domain/project.ts';

	interface Props {
		tag: ProjectTag;
	}

	let { tag }: Props = $props();

	/** Exhaustive by construction: adding a tag without a label is a type error. */
	const LABELS = {
		agentic: { text: 'Agentic', title: 'Built agentically, with coding agents' }
	} as const satisfies Record<ProjectTag, { text: string; title: string }>;

	const label = $derived(LABELS[tag]);
</script>

<span
	class="rounded-full px-2 py-0.5 text-[0.6rem] leading-none font-bold tracking-wider aero-gloss uppercase stretch-expanded"
	title={label.title}
	data-tag={tag}
>
	{label.text}
</span>
