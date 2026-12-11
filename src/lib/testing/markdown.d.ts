// mdsvex compiles `.md` files to Svelte components; this lets a spec import a markdown fixture.
declare module '*.md' {
	import type { Component } from 'svelte';

	const component: Component;
	export default component;
}
