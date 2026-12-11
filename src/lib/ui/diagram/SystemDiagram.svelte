<!--
	A Live Systems plate: the diagram drawn on a drafting grid, a strip of plain facts, and the same
	system as a numbered list of steps. The list is the accessible and narrow-screen reading; the SVG
	is one image with a description. Packets travel the edges only while the plate is on screen and
	only when neither the visitor's OS nor their preference on this site asks for less motion.
-->
<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import {
		layoutDiagram,
		neighbourhood,
		type Diagram,
		type EdgeKind
	} from '#lib/domain/diagram.ts';
	import { usePreferences } from '#lib/di/context.ts';

	interface Props {
		diagram: Diagram;
		/** Shown as `/fig.01`; number figures in reading order. */
		figure?: number;
	}

	let { diagram, figure = 1 }: Props = $props();

	const uid = $props.id();
	const preferences = usePreferences();
	const layout = $derived(layoutDiagram(diagram));
	const labels = $derived(new Map(diagram.nodes.map((node) => [node.id, node.label])));
	const pad = (value: number) => String(value).padStart(2, '0');

	/** Either a node (blast radius) or one step from the list is lit; never both. */
	let lit = $state<{ kind: 'node' | 'edge'; id: string } | null>(null);
	const highlight = $derived.by(() => {
		if (lit === null) return null;
		if (lit.kind === 'node') return neighbourhood(diagram, lit.id);
		const edge = layout.edges.find((candidate) => candidate.id === lit?.id);
		return edge ? { nodes: new Set([edge.from, edge.to]), edges: new Set([edge.id]) } : null;
	});

	let inView = $state(false);
	const userReduced = $derived($preferences.motion === 'reduce');
	const systemReduced = $derived(prefersReducedMotion.current);
	const animate = $derived(inView && !userReduced && !systemReduced);

	function observeVisibility(element: Element): () => void {
		const observer = new IntersectionObserver(([entry]) => {
			inView = entry?.isIntersecting ?? false;
		});
		observer.observe(element);
		return () => {
			observer.disconnect();
		};
	}

	const DASH = {
		call: undefined,
		event: '6 4',
		read: '1 5'
	} as const satisfies Record<EdgeKind, string | undefined>;

	const KIND_TEXT = {
		call: 'call',
		event: 'event',
		read: 'read'
	} as const satisfies Record<EdgeKind, string>;
</script>

<figure class="plate not-prose my-16" {@attach observeVisibility}>
	<figcaption class="cols items-baseline gap-y-2 border-t border-ink pt-3">
		<span class="col-span-4 font-mono text-xs text-accent md:col-span-1">/fig.{pad(figure)}</span>
		<span class="col-span-4 text-lg font-medium stretch-wide md:col-span-5 lg:col-span-8">
			{diagram.title}
		</span>
	</figcaption>

	{#if diagram.facts.length > 0}
		<dl class="mt-6 cols gap-y-6">
			{#each diagram.facts as fact (fact.label)}
				<div class="col-span-2 flex flex-col md:col-span-2 lg:col-span-3">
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
	{/if}

	<div class="crop-marks mt-10">
		<!-- Scrollable regions must be reachable by keyboard (WCAG 2.1.1, axe scrollable-region-focusable). -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			class="overflow-x-auto border border-line bg-surface/40 print:overflow-visible"
			role="region"
			aria-label="{diagram.title}, diagram (scrolls sideways on small screens)"
			tabindex="0"
		>
			<svg
				viewBox="0 0 {layout.width} {layout.height}"
				class="block w-full min-w-[48rem] print:min-w-0"
				role="img"
				aria-labelledby="{uid}-title"
				aria-describedby="{uid}-desc"
				data-animating={animate}
			>
				<title id="{uid}-title">{diagram.title}</title>
				<desc id="{uid}-desc">{diagram.description}</desc>
				<defs>
					<pattern id="{uid}-grid" width="24" height="24" patternUnits="userSpaceOnUse">
						<path d="M24 0H0V24" fill="none" class="stroke-line" stroke-width="0.5" />
					</pattern>
					<marker
						id="{uid}-arrow"
						viewBox="0 0 8 8"
						refX="8"
						refY="4"
						markerWidth="7"
						markerHeight="7"
						orient="auto-start-reverse"
					>
						<path d="M0 0L8 4L0 8z" class="fill-line-strong" />
					</marker>
				</defs>

				<rect width={layout.width} height={layout.height} fill="url(#{uid}-grid)" />

				{#each layout.layers as layer (layer.id)}
					<text
						x={layer.x}
						y={layout.height === 0 ? 0 : 36}
						text-anchor="middle"
						class="fill-muted font-mono text-[10px] tracking-widest uppercase"
					>
						{layer.label}
					</text>
				{/each}

				{#each layout.edges as edge, index (edge.id)}
					<path
						id="{uid}-e{index}"
						d={edge.path}
						fill="none"
						stroke-width="1.25"
						stroke-dasharray={DASH[edge.kind]}
						stroke-linecap="round"
						marker-end="url(#{uid}-arrow)"
						class={[
							'transition-opacity duration-150',
							highlight?.edges.has(edge.id) ? 'stroke-accent' : 'stroke-line-strong',
							highlight && !highlight.edges.has(edge.id) && 'opacity-25'
						]}
						data-edge={edge.id}
					>
						<title>{edge.step}. {labels.get(edge.from)} → {labels.get(edge.to)}</title>
					</path>
				{/each}

				{#if animate}
					{#each layout.edges as edge, index (edge.id)}
						<circle r="3.5" class="fill-packet" data-packet>
							<animateMotion
								dur="2.4s"
								begin="{((index * 0.37) % 2.4).toFixed(2)}s"
								repeatCount="indefinite"
							>
								<mpath href="#{uid}-e{index}" />
							</animateMotion>
						</circle>
					{/each}
				{/if}

				{#each layout.nodes as node (node.id)}
					<g
						role="presentation"
						class={[
							'transition-opacity duration-150',
							highlight && !highlight.nodes.has(node.id) && 'opacity-40'
						]}
						onpointerenter={() => (lit = { kind: 'node', id: node.id })}
						onpointerleave={() => (lit = null)}
						data-node={node.id}
					>
						<rect
							x={node.x}
							y={node.y}
							width={node.width}
							height={node.height}
							class={[
								'fill-canvas',
								highlight?.nodes.has(node.id) ? 'stroke-accent' : 'stroke-ink'
							]}
							stroke-width="1"
						/>
						<text x={node.x + 12} y={node.y + 24} class="fill-ink text-[13px] font-semibold">
							{node.label}
						</text>
						{#if node.detail}
							<text x={node.x + 12} y={node.y + 42} class="fill-muted font-mono text-[9.5px]">
								{node.detail}
							</text>
						{/if}
					</g>
				{/each}

				{#each layout.edges as edge (edge.id)}
					<g aria-hidden="true">
						<circle
							cx={edge.labelAt.x}
							cy={edge.labelAt.y}
							r="8.5"
							class={[
								'fill-canvas',
								highlight?.edges.has(edge.id) ? 'stroke-accent' : 'stroke-line-strong'
							]}
						/>
						<text
							x={edge.labelAt.x}
							y={edge.labelAt.y}
							text-anchor="middle"
							dominant-baseline="central"
							class="fill-ink font-mono text-[8.5px] tabular-nums"
						>
							{edge.step}
						</text>
					</g>
				{/each}
			</svg>
		</div>
	</div>

	<div
		class="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-xs text-muted"
	>
		<ul class="flex flex-wrap gap-x-5 gap-y-1" aria-label="Line styles">
			{#each Object.entries(DASH) as [kind, dash] (kind)}
				<li class="inline-flex items-center gap-2">
					<svg width="28" height="6" aria-hidden="true">
						<line
							x1="0"
							y1="3"
							x2="28"
							y2="3"
							stroke-width="1.25"
							stroke-dasharray={dash}
							stroke-linecap="round"
							class="stroke-line-strong"
						/>
					</svg>
					{kind}
				</li>
			{/each}
		</ul>
		{#if systemReduced}
			<span class="print:hidden">Packets are still: your system asks for reduced motion.</span>
		{:else}
			<button
				type="button"
				class="hover:text-ink print:hidden"
				aria-pressed={userReduced}
				onclick={() => {
					preferences.setMotion(userReduced ? 'system' : 'reduce');
				}}
			>
				{userReduced ? '[play motion]' : '[pause motion]'}
			</button>
		{/if}
	</div>

	<ol
		class="mt-8 grid gap-x-6 border-t border-line font-mono text-xs md:grid-cols-2 lg:grid-cols-3"
		aria-label="{diagram.title}, step by step"
	>
		{#each layout.edges as edge (edge.id)}
			<li
				class={[
					'flex gap-3 border-b border-line py-2.5',
					highlight?.edges.has(edge.id) && 'text-accent'
				]}
				onpointerenter={() => (lit = { kind: 'edge', id: edge.id })}
				onpointerleave={() => (lit = null)}
				data-step={edge.id}
			>
				<span class="text-muted tabular-nums">{pad(edge.step)}</span>
				<span>
					<span class="font-sans text-sm text-ink">
						{labels.get(edge.from)} → {labels.get(edge.to)}
					</span>
					<span class="block text-muted">
						{[edge.label, KIND_TEXT[edge.kind]].filter(Boolean).join(' · ')}
					</span>
				</span>
			</li>
		{/each}
	</ol>
</figure>
