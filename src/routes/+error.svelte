<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} · rellesoft</title>
</svelte:head>

<section class="py-24">
	<p class="font-mono text-sm text-muted">{page.status}</p>
	<h1 class="mt-2 text-3xl font-semibold tracking-tight">
		{page.status === 404 ? 'Nothing lives at this address.' : 'Something broke.'}
	</h1>
	<p class="mt-6">
		<a class="text-accent underline-offset-4 hover:underline" href={resolve('/')}>
			Back to the front page
		</a>
	</p>
</section>
