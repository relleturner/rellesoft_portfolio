<!--
	The signal strip along the foot of the cover: every project in the index, its number, status
	and year, running past like a wire-service ticker. It repeats what the index below says, so it
	is hidden from assistive technology, and it moves only while the cover is live (on screen, tab
	visible, motion welcome). Hovering it holds it still. The pause control beside it stops all of
	the site's motion and is remembered.
-->
<script lang="ts">
	import type { IndexEntry } from '#lib/domain/project-index.ts';
	import StatusMark from '#lib/ui/StatusMark.svelte';

	interface Props {
		entries: readonly IndexEntry[];
		/** The visitor asked this site for less motion. */
		paused: boolean;
		onToggle: () => void;
	}

	let { entries, paused, onToggle }: Props = $props();
</script>

<div class="strip-tape band print:hidden">
	<div class="shell flex items-center gap-4">
		<div class="ticker min-w-0 flex-1 overflow-hidden" aria-hidden="true">
			<!-- Two identical runs, so the loop closes without a seam. -->
			<div class="track flex w-max">
				{#each [0, 1] as run (run)}
					<ul
						class="flex shrink-0 items-baseline font-mono text-[0.68rem] tracking-wider uppercase"
					>
						{#each entries as entry (entry.project.slug)}
							<li class="flex items-baseline gap-2 py-2.5 pl-8 whitespace-nowrap">
								<span class="text-accent tabular-nums">{entry.number}</span>
								<span class="font-sans text-xs font-bold stretch-expanded">
									{entry.project.title}
								</span>
								<StatusMark status={entry.project.status} />
								<span class="text-muted tabular-nums">{entry.project.year}</span>
							</li>
						{/each}
					</ul>
				{/each}
			</div>
		</div>
		<button
			type="button"
			class="toggle shrink-0 font-mono text-xs text-muted hover:text-ink"
			aria-pressed={paused}
			onclick={onToggle}
		>
			{paused ? '[play motion]' : '[pause motion]'}
		</button>
	</div>
</div>

<style>
	.ticker {
		mask-image: linear-gradient(90deg, transparent, #000 2rem, #000 calc(100% - 2rem), transparent);
	}

	@media screen and (prefers-reduced-motion: no-preference) {
		/* The tape feeds in once the cover has printed. */
		:global(:root:not([data-motion='reduce'])) .strip-tape {
			animation: feed 620ms var(--ease-snap) backwards;
			animation-delay: var(--t-strip, 0ms);
		}
		/* The loop is always declared and only runs while the cover is live. */
		:global(:root:not([data-motion='reduce'])) .track {
			animation: run 48s linear infinite paused;
		}
		:global(:root:not([data-motion='reduce']) [data-live]) .track {
			animation-play-state: running;
		}
		:global(:root:not([data-motion='reduce'])) .ticker:hover .track {
			animation-play-state: paused;
		}
	}
	/* Nothing to pause when the system already keeps everything still. */
	@media (prefers-reduced-motion: reduce) {
		.toggle {
			display: none;
		}
	}

	@keyframes feed {
		from {
			transform: translateX(-100%);
		}
	}
	@keyframes run {
		to {
			transform: translateX(-50%);
		}
	}
</style>
