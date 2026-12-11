// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	/** Replaced at build time by Vite (`define` in vite.config.ts). */
	const __BUILD__: { readonly sha: string; readonly date: string };

	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
