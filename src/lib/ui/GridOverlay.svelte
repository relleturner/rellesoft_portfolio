<!--
	The 12-column grid, drawn with the same `shell` + `cols` utilities as the page, so it can only
	ever show the grid the layout actually uses. Decorative: hidden from assistive technology.
-->
<div
	aria-hidden="true"
	class="pointer-events-none fixed inset-0 z-50 print:hidden"
	data-grid-overlay
>
	<div class="shell cols h-full">
		{#each { length: 12 }, column (column)}
			<div
				class={[
					'h-full border-x border-accent/25 bg-accent/[0.06]',
					column >= 4 && 'hidden md:block',
					column >= 6 && 'md:hidden lg:block'
				]}
			></div>
		{/each}
	</div>
</div>
