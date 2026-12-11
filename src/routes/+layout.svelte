<script lang="ts">
	import './layout.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { browserStorage } from '#lib/adapters/storage/browser-storage.ts';
	import { providePreferences } from '#lib/di/context.ts';
	import {
		applyPreferences,
		createPreferencesStore
	} from '#lib/features/preferences/preferences.ts';
	import GridOverlay from '#lib/ui/GridOverlay.svelte';
	import GridToggle from '#lib/ui/GridToggle.svelte';
	import PrintButton from '#lib/ui/PrintButton.svelte';
	import ThemeToggle from '#lib/ui/ThemeToggle.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const preferences = providePreferences(createPreferencesStore({ storage: browserStorage() }));

	$effect(() => {
		applyPreferences(document.documentElement, $preferences);
	});

	/** G toggles the grid, unless the visitor is typing or holding a modifier. */
	function onKeydown(event: KeyboardEvent): void {
		if (event.key !== 'g' && event.key !== 'G') return;
		if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
		const target = event.target;
		if (
			target instanceof HTMLElement &&
			(target.isContentEditable || target.closest('input, textarea, select') !== null)
		) {
			return;
		}
		preferences.toggleGrid();
	}

	const inIndex = $derived(page.url.pathname.startsWith('/work'));
</script>

<svelte:window onkeydown={onKeydown} />

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

<a
	href="#main"
	class="sr-only z-50 bg-accent px-3 py-2 text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
>
	Skip to content
</a>

<div class="flex min-h-dvh flex-col">
	<header class="shell">
		<div class="cols items-baseline border-b border-ink py-5">
			<a
				href={resolve('/')}
				class="col-span-2 text-lg font-bold tracking-tight stretch-wide lg:col-span-3"
			>
				RelleSoft
			</a>
			<nav
				aria-label="Primary"
				class="col-span-2 flex items-baseline justify-end gap-5 font-mono text-xs md:col-span-4 lg:col-span-9 print:hidden"
			>
				<a
					href={resolve('/work')}
					class="text-muted hover:text-ink aria-[current=page]:text-ink"
					aria-current={inIndex ? 'page' : undefined}
				>
					Index
				</a>
				<GridToggle />
				<PrintButton />
				<ThemeToggle />
			</nav>
		</div>
	</header>

	<main id="main" class="flex-1">
		{@render children()}
	</main>

	<footer class="shell">
		<div class="cols gap-y-3 border-t border-ink py-6 font-mono text-xs text-muted">
			<span class="col-span-4 md:col-span-2 lg:col-span-3">
				© {__BUILD__.date.slice(0, 4)} RelleSoft
			</span>
			<p class="col-span-4 md:col-span-4 lg:col-span-6">
				<span class="text-ink">Colophon.</span> Set in Archivo and Martian Mono. Typeset by
				SvelteKit, printed by Cloudflare Workers.
				<span class="hidden md:inline print:hidden">
					Press <kbd class="text-ink">G</kbd> to see the grid.
				</span>
			</p>
			<span class="col-span-4 tabular-nums md:col-span-6 lg:col-span-3 lg:text-right">
				Build {__BUILD__.sha} · {__BUILD__.date}
			</span>
		</div>
	</footer>
</div>

<!-- The spine: a running label up the left edge, as on a magazine's back. Decorative. -->
<p
	aria-hidden="true"
	class="pointer-events-none fixed top-1/2 left-2 z-30 hidden -translate-y-1/2 rotate-180 font-mono text-[0.6rem] tracking-[0.3em] text-muted uppercase [writing-mode:vertical-rl] 2xl:block print:hidden"
>
	RelleSoft · Index of work · Issue {__BUILD__.date.slice(0, 4)} · Build {__BUILD__.sha}
</p>

{#if $preferences.grid}
	<GridOverlay />
{/if}
