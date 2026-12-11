<!--
	`browser`: Portfolio v1, the one-page site, in a generic browser window with no address in it.
	A sticky black navigation bar with its four links (one underlined in acid) and a dark-mode
	switch; below it the home hero, the about section's deck of flip cards with one caught mid-turn,
	and the project tiles running out of view by the scrollbar. Archived work, so the inks are faded.
-->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PLATE_HEIGHT, PLATE_WIDTH, type Plate } from '#lib/domain/plate.ts';
	import { BROWSER, type PlateBrowser } from '#lib/domain/plate/browser.ts';

	interface Props {
		id: string;
		of: PlateBrowser;
		plate: Plate;
	}

	let { id, of, plate }: Props = $props();

	const w = BROWSER.width / 2;
	const h = BROWSER.height / 2;
	const top = -h + BROWSER.chrome;
	const right = w - 16;
	/** The page's four sections, as its navigation names them. */
	const LINKS = [
		{ label: 'HOME', x: -40 },
		{ label: 'ABOUT', x: 26 },
		{ label: 'PROJECTS', x: 100 },
		{ label: 'CONTACT', x: 196 }
	] as const;
	const CHAR = 6.7;

	const cards = $derived(
		[0, 1, 2].map((index) => {
			const x = -w + 30 + index * 140;
			const y = 20;
			const width = 120;
			const height = 104;
			if (index !== of.flip.card) return { x, y, width, height, flipped: false, polygon: '' };
			// Caught mid-turn: narrowed by the turn, its far edge leaning back in perspective.
			const turn = Math.PI * of.flip.turn;
			const half = (width / 2) * Math.abs(Math.cos(turn));
			const lean = 9 * Math.sin(turn);
			const cx = x + width / 2;
			const polygon = [
				[cx - half, y + lean],
				[cx + half, y - lean],
				[cx + half, y + height + lean],
				[cx - half, y + height - lean]
			]
				.map(([px, py]) => `${(px ?? 0).toFixed(1)},${(py ?? 0).toFixed(1)}`)
				.join(' ');
			return { x, y, width, height, flipped: of.flip.turn > 0.5, polygon };
		})
	);
</script>

<rect width={PLATE_WIDTH} height={PLATE_HEIGHT} fill="url(#{id}-k1)" class="ink ink-key" />

<g transform="translate({PLATE_WIDTH / 2} {PLATE_HEIGHT / 2}) rotate({of.tilt})">
	<g class="ink drop">
		<rect
			x={-w + 18}
			y={-h + 20}
			width={BROWSER.width}
			height={BROWSER.height}
			rx="14"
			fill="url(#{id}-k4)"
		/>
		<rect
			x={-w}
			y={-h}
			width={BROWSER.width}
			height={BROWSER.height}
			rx="14"
			class="fill-canvas stroke-ink"
			stroke-width="3"
		/>
		{#each [0, 1, 2] as dot (dot)}
			<circle
				cx={-w + 22 + dot * 18}
				cy={-h + 19}
				r="5.5"
				fill="none"
				class="stroke-ink"
				stroke-width="1.6"
			/>
		{/each}
		<rect
			x={-w + 90}
			y={-h + 8}
			width="400"
			height="22"
			rx="11"
			fill="none"
			class="stroke-ink"
			stroke-width="1.4"
		/>
		<rect
			x={-w + 104}
			y={-h + 17}
			width="86"
			height="4"
			rx="2"
			class="fill-ink"
			fill-opacity="0.4"
		/>
		<path d="M{-w} {top}H{w}" class="stroke-ink" stroke-width="2" />

		<clipPath id="{id}-page">
			<rect
				x={-w + 2}
				y={top}
				width={BROWSER.width - 20}
				height={BROWSER.height - BROWSER.chrome - 2}
			/>
		</clipPath>
		<g clip-path="url(#{id}-page)">
			<g class="stagger d3">
				<rect
					x={-w + 30}
					y={top + 54}
					width={(of.title[0] ?? 1) * 330}
					height="22"
					class="pop fill-ink"
				/>
				<rect
					x={-w + 30}
					y={top + 84}
					width={(of.title[1] ?? 0.6) * 330}
					height="22"
					class="pop fill-ink"
				/>
				<rect
					x={-w + 30}
					y={top + 118}
					width="270"
					height="6"
					rx="3"
					class="pop fill-ink"
					fill-opacity="0.4"
				/>
				<rect
					x={-w + 30}
					y={top + 130}
					width="210"
					height="6"
					rx="3"
					class="pop fill-ink"
					fill-opacity="0.4"
				/>
				<rect
					x={-w + 30}
					y={top + 148}
					width="96"
					height="24"
					rx="12"
					class="pop blend fill-acid stroke-ink"
					stroke-width="1.6"
				/>
				<circle
					cx={w - 120}
					cy={top + 104}
					r="62"
					fill="url(#{id}-k5)"
					class="pop stroke-ink"
					stroke-width="2"
				/>
			</g>

			<g class="stagger d5">
				{#each cards as card, index (index)}
					{#if card.polygon}
						<polygon
							points={card.polygon}
							class={['pop stroke-ink', card.flipped ? 'blend fill-acid' : 'fill-canvas']}
							stroke-width="2"
							stroke-linejoin="round"
						/>
					{:else}
						<g class="pop">
							<rect
								x={card.x}
								y={card.y}
								width={card.width}
								height={card.height}
								rx="8"
								class="fill-canvas stroke-ink"
								stroke-width="2"
							/>
							<circle
								cx={card.x + 26}
								cy={card.y + 28}
								r="14"
								fill="url(#{id}-k3)"
								class="stroke-ink"
								stroke-width="1.2"
							/>
							<rect
								x={card.x + 14}
								y={card.y + 58}
								width="88"
								height="6"
								rx="3"
								class="fill-ink"
								fill-opacity="0.7"
							/>
							<rect
								x={card.x + 14}
								y={card.y + 72}
								width="62"
								height="5"
								rx="2.5"
								class="fill-ink"
								fill-opacity="0.35"
							/>
						</g>
					{/if}
				{/each}
				{#each [0, 1, 2, 3, 4] as line (line)}
					<rect
						x={w - 200}
						y={30 + line * 16}
						width={line === 4 ? 90 : 160}
						height="5"
						rx="2.5"
						class="pop fill-ink"
						fill-opacity="0.35"
					/>
				{/each}
			</g>

			<g class="stagger d6">
				{#each of.tiles as level, index (index)}
					<rect
						x={-w + 30 + index * 196}
						y="146"
						width="180"
						height="96"
						rx="8"
						fill="url(#{id}-k{level})"
						class="pop stroke-ink"
						stroke-width="2"
					/>
				{/each}
			</g>

			<g class="ink d2">
				<rect x={-w} y={top} width={BROWSER.width} height={BROWSER.nav} class="fill-ink" />
				<rect x={-w + 22} y={top + 9} width="16" height="16" class="fill-acid" />
				{#each LINKS as link, index (link.label)}
					<text x={link.x} y={top + 21} font-size="11" class="fill-canvas font-mono">
						{link.label}
					</text>
					{#if index === of.current}
						<rect
							x={link.x}
							y={top + 26}
							width={link.label.length * CHAR}
							height="3"
							class="fill-acid"
						/>
					{/if}
				{/each}
				<circle
					cx={right - 18}
					cy={top + 17}
					r="7"
					fill="none"
					class="stroke-canvas"
					stroke-width="1.6"
				/>
				<path d="M{right - 18} {top + 10}a7 7 0 0 1 0 14z" class="fill-canvas" />
			</g>
		</g>

		<rect
			x={right}
			y={top + 6}
			width="9"
			height={BROWSER.height - BROWSER.chrome - 12}
			rx="4.5"
			fill="none"
			class="stroke-ink"
			stroke-width="1.2"
			stroke-opacity="0.5"
		/>
		<rect
			x={right + 1.5}
			y={top + 8 + of.scroll * (BROWSER.height - BROWSER.chrome - 110)}
			width="6"
			height="90"
			rx="3"
			class="fill-ink"
		/>
	</g>
</g>
<g
	transform="translate({PLATE_WIDTH / 2 + plate.register.dx} {PLATE_HEIGHT / 2 +
		plate.register.dy}) rotate({of.tilt})"
>
	<g class="ink ink-spot blend">
		<rect
			x={-w}
			y={-h}
			width={BROWSER.width}
			height={BROWSER.height}
			rx="14"
			fill="none"
			class="stroke-acid"
			stroke-width="3.5"
		/>
	</g>
</g>
