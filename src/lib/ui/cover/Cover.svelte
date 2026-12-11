<!--
	The home page as an issue cover that prints itself. The masthead and the mark lock up as one
	line. The black pass is on the sheet from the first frame; then the acid drum rolls across and
	its pass lands off register, the mark stamps in and extrudes, the cover lines and the sticker
	follow, and the barcode prints. After that only three things move, and only while the cover is
	live: the barcode's scan line, the signal strip and the orbs.

	Everything is text and SVG rendered on the server. The build-in is CSS on decorative layers and
	needs no script; script only decides when the cover is live, and ticks the sticker's counts.
-->
<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { prefersReducedMotion } from 'svelte/motion';
	import { resolve } from '$app/paths';
	import { usePreferences } from '#lib/di/context.ts';
	import { countIndex, type IndexEntry } from '#lib/domain/project-index.ts';
	import Barcode from './Barcode.svelte';
	import CoverMark from './CoverMark.svelte';
	import SignalStrip from './SignalStrip.svelte';
	import { countAt } from './scan.ts';

	interface Props {
		entries: readonly IndexEntry[];
	}

	let { entries }: Props = $props();

	const preferences = usePreferences();

	const counts = $derived(countIndex(entries));
	const lines = $derived(entries.slice(0, 3));
	const issue = __BUILD__.date.slice(0, 4);
	const pad = (value: number) => String(value).padStart(2, '0');
	/** The cover line is the summary's first sentence, so it stays a line. */
	const firstSentence = (text: string) => /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;

	// Live: on screen, in a visible tab, and neither the OS nor this site asks for less motion.
	let inView = $state(false);
	let visible = $state(true);
	const userReduced = $derived($preferences.motion === 'reduce');
	const allowed = $derived(!userReduced && !prefersReducedMotion.current);
	const live = $derived(inView && visible && allowed);

	const watch: Attachment = (element) => {
		const observer = new IntersectionObserver(([entry]) => {
			inView = entry?.isIntersecting ?? false;
		});
		observer.observe(element);
		const onVisibility = () => {
			visible = document.visibilityState === 'visible';
		};
		onVisibility();
		document.addEventListener('visibilitychange', onVisibility);
		return () => {
			observer.disconnect();
			document.removeEventListener('visibilitychange', onVisibility);
		};
	};

	/**
	 * Tick a count up from zero as the sticker lands, but only if it has not landed yet: a number
	 * the visitor has already read is never rewound.
	 */
	function tickUp(target: number): Attachment<HTMLElement> {
		return (element) => {
			if (!allowed) return;
			const landing = element.closest('[data-sticker]')?.getAnimations()[0]?.effect;
			const delay = landing?.getTiming().delay ?? 0;
			const elapsed = Number(landing?.getComputedTiming().localTime ?? Infinity);
			const wait = delay - elapsed;
			if (!(wait > 0)) return;

			const final = element.textContent;
			const duration = 720;
			const begin = performance.now() + wait;
			let frame = 0;
			element.textContent = pad(0);
			const step = (now: number) => {
				const progress = (now - begin) / duration;
				element.textContent = pad(countAt(target, progress));
				if (progress < 1) frame = requestAnimationFrame(step);
			};
			frame = requestAnimationFrame(step);
			return () => {
				cancelAnimationFrame(frame);
				element.textContent = final;
			};
		};
	}
</script>

<section
	class="cover relative isolate overflow-x-clip"
	aria-labelledby="masthead"
	data-live={live ? '' : undefined}
	{@attach watch}
>
	<div class="relative shell">
		<div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 print:hidden">
			<span class="depth depth-near absolute bottom-2 left-[22%]">
				<span class="orb block size-28 aero-orb md:size-44"></span>
			</span>
			<span class="depth depth-mid absolute right-[2%] bottom-24 hidden lg:block">
				<span class="orb orb-late block size-16 aero-orb"></span>
			</span>
			<span class="depth depth-far absolute top-[50%] left-[45%] hidden lg:block">
				<span class="orb orb-later block size-12 aero-orb"></span>
			</span>
		</div>

		<div class="relative pt-6 pb-10 print:border-b-4 print:border-ink">
			<p
				class="issue-strip relative flex flex-wrap justify-between gap-x-6 gap-y-1 pb-2 font-mono text-[0.68rem] tracking-wider uppercase"
			>
				<span class="rise">Issue {issue} · No. {pad(counts.total)}</span>
				<span class="rise hidden md:inline">Systems · Tools · Games</span>
				<span class="rise tabular-nums">Build {__BUILD__.sha}</span>
			</p>

			<div class="press relative mt-4">
				<div class="lockup flex items-end justify-between gap-[0.1em]">
					<h1
						id="masthead"
						class="masthead riso-overprint leading-[0.78] font-black tracking-[-0.035em] uppercase stretch-condensed"
						data-ink="RelleSoft"
					>
						RelleSoft
					</h1>
					<CoverMark height={0.82} class="mb-[0.02em] shrink-0" />
				</div>
				<span class="roller" aria-hidden="true"></span>
			</div>

			<div class="mt-10 cols gap-y-10">
				<p
					class="standfirst col-span-4 text-2xl leading-snug font-medium text-balance stretch-wide md:col-span-6 lg:col-span-5"
				>
					Systems, tools and games.
					<span class="text-muted">Classic code and agentic work, indexed inside.</span>
				</p>

				<ol
					class="col-span-4 space-y-4 md:col-span-4 lg:col-span-4 lg:col-start-7"
					aria-label="In this issue"
				>
					{#each lines as entry (entry.project.slug)}
						<li class="cover-line relative grid grid-cols-[2.5rem_1fr] items-baseline pt-2">
							<span class="font-mono text-xs tabular-nums">{entry.number}</span>
							<a href={resolve('/work/[slug]', { slug: entry.project.slug })} class="group block">
								<span
									class="wipe text-lg leading-tight font-bold uppercase stretch-expanded group-hover:text-on-acid group-focus-visible:text-on-acid"
								>
									{entry.project.title}
								</span>
								<span class="mt-1 block text-sm text-muted">
									{firstSentence(entry.project.summary)}
								</span>
							</a>
						</li>
					{/each}
				</ol>

				<div
					class="col-span-4 flex items-end justify-between gap-6 md:col-span-2 md:flex-col md:items-end lg:col-span-2 lg:col-start-11"
				>
					<p
						class="sticker grid size-32 shrink-0 -rotate-12 place-items-center rounded-full text-center leading-tight aero-gloss"
						data-sticker
					>
						<span class="sr-only">{counts.total} projects, {counts.agentic} agentic</span>
						<span aria-hidden="true">
							<span
								class="block text-3xl font-black stretch-condensed tabular-nums"
								{@attach tickUp(counts.total)}
							>
								{pad(counts.total)}
							</span>
							<span class="block text-[0.6rem] font-bold tracking-wider uppercase stretch-expanded">
								projects
							</span>
							<span class="block text-[0.6rem] font-bold tracking-wider uppercase stretch-expanded">
								<span class="tabular-nums" {@attach tickUp(counts.agentic)}>
									{pad(counts.agentic)}
								</span> agentic
							</span>
						</span>
					</p>
					<Barcode value={__BUILD__.sha} prefix="RELLESOFT.COM" {live} />
				</div>
			</div>
		</div>
	</div>

	<SignalStrip
		{entries}
		paused={userReduced}
		onToggle={() => {
			preferences.setMotion(userReduced ? 'system' : 'reduce');
		}}
	/>
</section>

<style>
	/*
	 * The run sheet: one clock for the whole cover, read by the mark, barcode and strip too.
	 * The black pass is never animated, so the masthead is on the page from the first frame.
	 */
	.cover {
		--t-stamp: 140ms;
		--t-extrude: 560ms;
		--t-roller: 380ms;
		--d-roller: 900ms;
		--t-ghost: 1150ms;
		--t-settle: 1180ms;
		--t-copy: 720ms;
		--t-strip: 960ms;
		--t-sticker: 1260ms;
		--t-barcode: 1380ms;
	}

	/* Masthead and mark fill the measure together at any width: sized from the press, not the viewport. */
	.press {
		container-type: inline-size;
	}
	.lockup {
		font-size: min(calc(100cqi / 5.06), 19.5rem);
	}

	/* Rules are drawn rather than bordered, so they can be ruled in. */
	.issue-strip::after,
	.cover-line::before {
		content: '';
		position: absolute;
		inset-inline: 0;
		/* A border, not a fill: paper drops backgrounds, and the rules must print. */
		border-top: 1px solid var(--color-ink);
		transform-origin: left;
	}
	.issue-strip::after {
		bottom: 0;
	}
	.cover-line::before {
		top: 0;
	}

	/* A cover line's hover: the spot ink wipes in under the title rather than switching on. */
	.wipe {
		background: linear-gradient(var(--color-acid), var(--color-acid)) no-repeat left / 0% 100%;
		transition: background-size 160ms var(--ease-snap);
	}
	:global(.group:is(:hover, :focus-visible)) .wipe {
		background-size: 100% 100%;
	}

	/* The drum: a bar of spot ink that crosses the press and leaves its pass behind it. */
	.roller {
		position: absolute;
		inset-block: -0.5rem;
		left: 0;
		width: 0.75rem;
		pointer-events: none;
		background: var(--color-acid);
		mix-blend-mode: var(--ink-blend);
		opacity: 0;
	}
	.depth-mid {
		--depth: 0.55;
	}
	.depth-far {
		--depth: 0.3;
	}

	@media screen and (prefers-reduced-motion: no-preference) {
		:global(:root:not([data-motion='reduce'])) .issue-strip::after {
			animation: rule 640ms var(--ease-snap) backwards;
		}
		:global(:root:not([data-motion='reduce'])) .rise {
			animation: rise 520ms var(--ease-snap) backwards;
			animation-delay: 60ms;
			animation-delay: calc(sibling-index() * 70ms);
		}
		/* The drum speckle shivers while the ink is wet, then holds: five jumps, not a continuous repaint. */
		:global(:root:not([data-motion='reduce'])) .masthead {
			animation: grain 1200ms steps(1, end) backwards;
		}
		:global(:root:not([data-motion='reduce'])) .roller {
			animation: roll var(--d-roller) linear backwards;
			animation-delay: var(--t-roller);
		}
		/*
		 * The masthead's acid pass (riso-overprint's ::after) is uncovered by the drum as it passes,
		 * then pulled back into register, and drifts further out as the cover scrolls away. The
		 * masthead spans about four fifths of the press, so the wipe takes four fifths of the roll.
		 */
		:global(:root:not([data-motion='reduce'])) .masthead::after {
			animation:
				ink-wipe calc(var(--d-roller) * 0.8) linear backwards,
				ink-settle 520ms var(--ease-snap) backwards,
				ink-drift linear both;
			animation-delay: var(--t-roller), var(--t-settle), 0ms;
			animation-timeline: auto, auto, scroll(root block);
			animation-range:
				normal,
				normal,
				0 100vh;
		}
		:global(:root:not([data-motion='reduce'])) .standfirst {
			animation: rise 600ms var(--ease-snap) backwards;
			animation-delay: var(--t-copy);
		}
		:global(:root:not([data-motion='reduce'])) .cover-line::before {
			animation: rule 560ms var(--ease-snap) backwards;
			animation-delay: calc(var(--t-copy) + 90ms);
			animation-delay: calc(var(--t-copy) + sibling-index() * 90ms);
		}
		:global(:root:not([data-motion='reduce'])) .cover-line > * {
			animation: rise 560ms var(--ease-snap) backwards;
			animation-delay: calc(var(--t-copy) + 180ms);
			animation-delay: calc(var(--t-copy) + 90ms + sibling-index() * 90ms);
		}
		:global(:root:not([data-motion='reduce'])) .sticker {
			animation: slap 560ms cubic-bezier(0.3, 1.5, 0.5, 1) backwards;
			animation-delay: var(--t-sticker);
		}

		/* Idle motion: always declared, running only while the cover is live. */
		:global(:root:not([data-motion='reduce'])) .orb {
			animation: float 7s ease-in-out infinite paused;
		}
		:global(:root:not([data-motion='reduce'])) .orb-late {
			animation-delay: -2.5s;
		}
		:global(:root:not([data-motion='reduce'])) .orb-later {
			animation-delay: -4s;
		}
		.cover[data-live] .orb {
			animation-play-state: running;
		}
		/* The orbs sit at different depths: as the cover scrolls away the near ones travel further. */
		:global(:root:not([data-motion='reduce'])) .depth {
			animation: parallax linear both;
			animation-timeline: scroll(root block);
			animation-range: 0 100vh;
		}
	}

	@keyframes rule {
		from {
			transform: scaleX(0);
		}
	}
	/*
	 * Type rises into place behind a clip, never through a fade: its colour is never mid-way, so
	 * contrast holds on every frame.
	 */
	@keyframes rise {
		from {
			clip-path: inset(100% -5% -20% -5%);
			transform: translateY(0.45em);
		}
		to {
			clip-path: inset(-20% -5% -20% -5%);
		}
	}
	@keyframes roll {
		from {
			opacity: 1;
			transform: translateX(-1rem);
		}
		92% {
			opacity: 1;
		}
		to {
			opacity: 0;
			transform: translateX(100cqi);
		}
	}
	@keyframes grain {
		from {
			mask-position: 97px 41px;
		}
		20% {
			mask-position: -53px 88px;
		}
		40% {
			mask-position: 31px -67px;
		}
		60% {
			mask-position: -89px -23px;
		}
		80% {
			mask-position: 12px 56px;
		}
		to {
			mask-position: 0 0;
		}
	}
	@keyframes ink-wipe {
		from {
			clip-path: inset(-20% 100% -20% -5%);
		}
		to {
			clip-path: inset(-20% -5% -20% -5%);
		}
	}
	@keyframes ink-settle {
		from {
			translate: -0.05em 0.03em;
		}
		60% {
			translate: 0.01em -0.005em;
		}
		to {
			translate: 0 0;
		}
	}
	@keyframes ink-drift {
		to {
			transform: translate(0.1em, 0.05em);
		}
	}
	@keyframes slap {
		from {
			transform: scale(0) rotate(-60deg);
		}
	}
	@keyframes float {
		50% {
			transform: translateY(-10px) rotate(4deg);
		}
	}
	@keyframes parallax {
		to {
			translate: 0 calc(-14rem * var(--depth, 1));
		}
	}
</style>
