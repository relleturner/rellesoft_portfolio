<!-- A write-up fixture that uses every case-study component the way a project file would. -->

<script>
	import Facts from '#lib/ui/case/Facts.svelte';
	import Figure from '#lib/ui/case/Figure.svelte';
	import Margin from '#lib/ui/case/Margin.svelte';
	import PullQuote from '#lib/ui/case/PullQuote.svelte';
</script>

## First section

<Margin label="Note">A short aside with a [link](https://example.com).</Margin>

The paragraph the note belongs to.

<PullQuote cite="A reader, in a test">
Nothing asks the agent to do anything.
</PullQuote>

<PullQuote repeats>The paragraph the note belongs to.</PullQuote>

<Facts label="In numbers" facts={[{ value: '3', label: 'agents' }, { value: '0', label: 'models launched' }]} />

## Second section

<Figure figure={2} caption="A plate still to come" ratio="4/3" />

<Figure figure={3} caption="A pulled plate" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="A single pixel" width={1} height={1} credit="Fixture image" />
