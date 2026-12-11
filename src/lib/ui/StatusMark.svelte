<script lang="ts">
	import type { ProjectSummary } from '#lib/domain/project.ts';

	interface Props {
		status: ProjectSummary['status'];
	}

	let { status }: Props = $props();

	/** Glyph, word and colour together: the colour is never the only signal. */
	const MARKS = {
		active: { glyph: '●', text: 'Active', tone: 'text-ok' },
		experiment: { glyph: '◆', text: 'Experiment', tone: 'text-warn' },
		shipped: { glyph: '■', text: 'Shipped', tone: 'text-ink' },
		'coming-soon': { glyph: '◌', text: 'Coming soon', tone: 'text-muted' },
		archived: { glyph: '○', text: 'Archived', tone: 'text-muted' }
	} as const satisfies Record<Props['status'], { glyph: string; text: string; tone: string }>;

	const mark = $derived(MARKS[status]);
</script>

<span class="inline-flex items-baseline gap-1.5 whitespace-nowrap" data-status={status}>
	<span aria-hidden="true" class={mark.tone}>{mark.glyph}</span>
	{mark.text}
</span>
