<!--
	A strip of plain, checkable facts set as big overprinted numerals, the same voice as a diagram's
	facts. No invented metrics: every value must be one a reader could verify.

	Usage (mdsvex):
		<Facts
			label="RepO₂ in numbers"
			facts={[
				{ value: '3', label: 'coding agents reporting' },
				{ value: '0', label: 'models launched by the observer' }
			]}
		/>
-->
<script lang="ts">
	interface Fact {
		readonly value: string;
		readonly label: string;
	}

	interface Props {
		facts: readonly Fact[];
		/** A small caption over the strip, e.g. "RepO₂ in numbers". */
		label?: string;
	}

	let { facts, label }: Props = $props();
</script>

{#if facts.length > 0}
	<figure class="facts not-prose my-12 border-t border-ink pt-3">
		{#if label}
			<figcaption class="font-mono text-xs tracking-wider text-muted uppercase">{label}</figcaption>
		{/if}
		<dl class="mt-4 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
			{#each facts as fact (fact.label)}
				<div class="flex flex-col">
					<dt class="order-2 mt-1 font-mono text-xs text-muted">{fact.label}</dt>
					<dd
						class="riso-overprint order-1 text-5xl leading-none font-black stretch-condensed tabular-nums"
						data-ink={fact.value}
					>
						{fact.value}
					</dd>
				</div>
			{/each}
		</dl>
	</figure>
{/if}

<style>
	/* Out of the measure, across the sheet (and into the margin, where the sheet has one). */
	:global(.case-body) > .facts {
		grid-column: full;
	}
</style>
