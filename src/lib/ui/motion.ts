import { flushSync } from 'svelte';

/** True unless the visitor asked for less motion, here (preferences) or in their OS. */
export function motionAllowed(root: HTMLElement = document.documentElement): boolean {
	return (
		root.dataset.motion !== 'reduce' && !matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

/**
 * Apply a state change inside a same-document View Transition when motion is allowed, so elements
 * named with `view-transition-name: match-element` glide to their new places. Without support or
 * with reduced motion the change simply applies.
 */
export function withViewTransition(update: () => void): void {
	if (typeof document.startViewTransition !== 'function' || !motionAllowed()) {
		update();
		return;
	}
	document.startViewTransition(() => {
		update();
		flushSync();
	});
}
