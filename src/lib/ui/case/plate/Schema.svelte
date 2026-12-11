<!--
	`schema`: Portfolio v2, split in two. On the left, the post's document schema, a field to a row
	with its type; on the right, the blog it rendered, four cards under a row of category filters.
	The categories field, the `projects` filter and the three project posts carry the spot ink, and
	one query crosses from the schema to the filters. No names and no logos.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PLATE_HEIGHT, PLATE_WIDTH, type Plate } from '#lib/domain/plate.ts';
	import { SCHEMA_FIELDS, SCHEMA_LAYOUT, type PlateSchema } from '#lib/domain/plate/schema.ts';

	interface Props {
		id: string;
		of: PlateSchema;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	const { document: doc, cards, filters } = SCHEMA_LAYOUT;
	const HEADER = 48;
	const ROW = 46;
	const rows = SCHEMA_FIELDS.map((field, index) => ({
		...field,
		y: doc.y + HEADER + 10 + index * ROW
	}));
	const categories = rows.find((row) => row.name === 'categories');
	const from = { x: doc.x + doc.width, y: (categories?.y ?? 0) + ROW / 2 };
	const to = { x: filters.x - 8, y: filters.y + 12 };
	const query = `M${from.x} ${from.y}C${from.x + 64} ${from.y} ${to.x - 64} ${to.y} ${to.x} ${to.y}`;
	const CHIPS = [
		{ label: 'ALL', width: 44, active: false },
		{ label: 'projects', width: 84, active: true },
		{ label: '', width: 64, active: false },
		{ label: '', width: 50, active: false }
	] as const;
	const chips = CHIPS.reduce<{ x: number; chip: (typeof CHIPS)[number] }[]>((placed, chip) => {
		const last = placed.at(-1);
		placed.push({ x: last ? last.x + last.chip.width + 10 : filters.x, chip });
		return placed;
	}, []);
	const cardAt = (index: number) => ({
		x: cards.x + (index % 2) * (cards.width + cards.gap),
		y: cards.y + Math.floor(index / 2) * (cards.height + cards.gap)
	});
	const IMAGE = { inset: 10, height: 84 } as const;
	/** Type on the acid row is set in the ink that reads on acid, in either colour scheme. */
	const ink = (name: string) => (name === 'categories' ? 'fill-on-acid' : 'fill-ink');
</script>

<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />

<g class="ink drop">
	<rect
		x={doc.x + 16}
		y={doc.y + 18}
		width={doc.width}
		height={doc.height}
		rx="12"
		fill="url(#{id}-k4)"
	/>
	<rect
		x={doc.x}
		y={doc.y}
		width={doc.width}
		height={doc.height}
		rx="12"
		class="fill-canvas stroke-ink"
		stroke-width="3"
	/>
	<path
		d="M{doc.x} {doc.y + HEADER}V{doc.y + 12}Q{doc.x} {doc.y} {doc.x + 12} {doc.y}H{doc.x +
			doc.width -
			12}Q{doc.x + doc.width} {doc.y} {doc.x + doc.width} {doc.y + 12}V{doc.y + HEADER}Z"
		class="fill-ink"
	/>
	<text
		x={doc.x + 20}
		y={doc.y + 30}
		font-size="16"
		font-weight="700"
		class="fill-canvas font-mono"
	>
		post
	</text>
	<text
		x={doc.x + doc.width - 20}
		y={doc.y + 30}
		font-size="11"
		text-anchor="end"
		class="fill-canvas font-mono"
	>
		document
	</text>
	{#if categories}
		<rect
			x={doc.x + 10}
			y={categories.y + 5}
			width={doc.width - 20}
			height={ROW - 10}
			rx="6"
			class="blend fill-acid"
		/>
	{/if}
</g>
<g class="stagger d2">
	{#each rows as row, index (row.name)}
		{@const pill = row.type.length * 6.4 + 18}
		<g class="ink">
			{#if index > 0}
				<path
					d="M{doc.x + 14} {row.y}H{doc.x + doc.width - 14}"
					class="stroke-ink"
					stroke-width="1"
					stroke-opacity="0.25"
				/>
			{/if}
			<text x={doc.x + 22} y={row.y + 28} font-size="13" class={[ink(row.name), 'font-mono']}>
				{row.name}{'required' in row ? '*' : ''}
			</text>
			<rect
				x={doc.x + doc.width - 18 - pill}
				y={row.y + 12}
				width={pill}
				height="22"
				rx="11"
				fill="none"
				class={row.name === 'categories' ? 'stroke-on-acid' : 'stroke-ink'}
				stroke-width="1.3"
			/>
			<text
				x={doc.x + doc.width - 18 - pill / 2}
				y={row.y + 27}
				font-size="10.5"
				text-anchor="middle"
				class={[ink(row.name), 'font-mono']}
			>
				{row.type}
			</text>
		</g>
	{/each}
</g>
<g transform="translate({plate.register.dx} {plate.register.dy})">
	<g class="ink ink-spot blend">
		<rect
			x={doc.x}
			y={doc.y}
			width={doc.width}
			height={doc.height}
			rx="12"
			fill="none"
			class="stroke-acid"
			stroke-width="3.5"
		/>
	</g>
</g>

<path
	d={query}
	pathLength="1"
	stroke-dasharray="1"
	fill="none"
	class="draw d4 stroke-ink"
	stroke-width="2.2"
	stroke-linecap="round"
/>
<g class="ink d6">
	<path
		d="M{to.x - 9} {to.y - 6}L{to.x} {to.y}L{to.x - 9} {to.y + 6}"
		fill="none"
		class="stroke-ink"
		stroke-width="2.2"
		stroke-linecap="round"
		stroke-linejoin="round"
	/>
	<text x={to.x - 22} y={to.y - 10} font-size="11" text-anchor="end" class="fill-ink font-mono">
		GROQ
	</text>
</g>

<g class="stagger d3">
	{#each chips as { x, chip } (x)}
		<g class="pop">
			<rect {x} y={filters.y} width={chip.width} height="24" rx="12" class="fill-canvas" />
			<rect
				{x}
				y={filters.y}
				width={chip.width}
				height="24"
				rx="12"
				class={chip.active ? 'blend fill-acid stroke-ink' : 'fill-canvas stroke-ink'}
				stroke-width="1.5"
			/>
			{#if chip.label}
				<text
					x={x + chip.width / 2}
					y={filters.y + 16}
					font-size="11"
					text-anchor="middle"
					class={chip.active ? 'fill-on-acid font-mono' : 'fill-ink font-mono'}
				>
					{chip.label}
				</text>
			{:else}
				<rect
					x={x + 14}
					y={filters.y + 10}
					width={chip.width - 28}
					height="4"
					rx="2"
					class="fill-ink"
					fill-opacity="0.4"
				/>
			{/if}
		</g>
	{/each}
</g>

<g class="stagger d5">
	{#each of.posts as post, index (index)}
		{@const card = cardAt(index)}
		{@const image = {
			x: card.x + IMAGE.inset,
			y: card.y + IMAGE.inset,
			width: cards.width - 2 * IMAGE.inset
		}}
		<g class="pop">
			<rect
				x={card.x + 10}
				y={card.y + 12}
				width={cards.width}
				height={cards.height}
				rx="10"
				fill="url(#{id}-k3)"
			/>
			<rect
				x={card.x}
				y={card.y}
				width={cards.width}
				height={cards.height}
				rx="10"
				class="fill-canvas stroke-ink"
				stroke-width="2"
			/>
			<rect
				x={image.x}
				y={image.y}
				width={image.width}
				height={IMAGE.height}
				rx="4"
				fill="url(#{id}-k{post.image.level})"
				class="stroke-ink"
				stroke-width="1.2"
			/>
			<circle
				cx={image.x + post.image.cx * image.width}
				cy={image.y + post.image.cy * IMAGE.height}
				r={post.image.r * IMAGE.height}
				class="blend fill-acid"
			/>
			<rect
				x={card.x + 12}
				y={card.y + 106}
				width={(post.title[0] ?? 0.8) * (cards.width - 24)}
				height="8"
				rx="2"
				class="fill-ink"
			/>
			<rect
				x={card.x + 12}
				y={card.y + 120}
				width={(post.title[1] ?? 0.5) * (cards.width - 24)}
				height="8"
				rx="2"
				class="fill-ink"
			/>
			<rect
				x={card.x + 12}
				y={card.y + 137}
				width="52"
				height="4"
				rx="2"
				class="fill-ink"
				fill-opacity="0.4"
			/>
			<rect
				x={card.x + 12}
				y={card.y + 148}
				width={post.project ? 58 : 40}
				height="11"
				rx="5.5"
				class={post.project ? 'blend fill-acid stroke-ink' : 'fill-canvas stroke-ink'}
				stroke-width="1.2"
			/>
		</g>
	{/each}
</g>
