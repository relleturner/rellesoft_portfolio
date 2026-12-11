import { onNavigate } from '$app/navigation';
import { turnDirection } from '#lib/domain/issue.ts';
import { motionAllowed } from '#lib/ui/motion.ts';

/**
 * Turn the page between case studies: a navigation from one issue to another runs inside a View
 * Transition, and `data-turn` on the root says which way, so the sheet slides out to the left
 * going forward and to the right going back. Navigations to anywhere else, and visitors who asked
 * for less motion, are left alone. Call during component initialisation.
 */
export function turnPagesInOrder(sequence: () => readonly string[]): void {
	onNavigate((navigation) => {
		if (typeof document.startViewTransition !== 'function' || !motionAllowed()) return;
		const issue = (place: typeof navigation.from) =>
			place?.route.id === '/work/[slug]' ? place.params?.slug : undefined;
		const direction = turnDirection(sequence(), issue(navigation.from), issue(navigation.to));
		if (direction === undefined) return;

		const root = document.documentElement;
		return new Promise<void>((resolve) => {
			root.dataset.turn = direction;
			const transition = document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
			void transition.finished.finally(() => {
				delete root.dataset.turn;
			});
		});
	});
}
