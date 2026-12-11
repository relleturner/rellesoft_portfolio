<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HttpsUrl } from '#lib/domain/project.ts';

	interface Props {
		/** Absolute https URL. Internal links use `resolve()` from `$app/paths` instead. */
		href: HttpsUrl;
		children: Snippet;
	}

	let { href, children }: Props = $props();
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external URLs are not app routes -->
<a {href} rel="external noopener" class="text-accent underline-offset-4 hover:underline">
	{@render children()}
</a>
