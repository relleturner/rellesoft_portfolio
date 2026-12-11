import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { MemoryStorage } from '#lib/adapters/storage/memory-storage.ts';
import { defineDiagram } from '#lib/domain/diagram.ts';
import { createPreferencesStore } from '#lib/features/preferences/preferences.ts';
import DiagramHarness from '#lib/testing/DiagramHarness.svelte';

const diagram = defineDiagram({
	id: 'toy',
	title: 'Toy pipeline',
	description: 'A source feeds a sink through a queue.',
	layers: [
		{ id: 'in', label: 'In' },
		{ id: 'mid', label: 'Mid' },
		{ id: 'out', label: 'Out' }
	],
	nodes: [
		{ id: 'source', label: 'Source', layer: 'in' },
		{ id: 'queue', label: 'Queue', detail: 'durable', layer: 'mid' },
		{ id: 'sink', label: 'Sink', layer: 'out' }
	],
	edges: [
		{ from: 'source', to: 'queue', kind: 'event', label: 'enqueue' },
		{ from: 'queue', to: 'sink', kind: 'read' }
	],
	facts: [{ value: '2', label: 'hops' }]
});

async function setup(motion: 'system' | 'reduce' = 'system') {
	const preferences = createPreferencesStore({ storage: new MemoryStorage() });
	preferences.setMotion(motion);
	return { preferences, screen: await render(DiagramHarness, { diagram, preferences }) };
}

describe('SystemDiagram', () => {
	it('is one described image plus a readable list of steps', async () => {
		await setup();
		await expect.element(page.getByRole('img', { name: 'Toy pipeline' })).toBeInTheDocument();
		const steps = page
			.getByRole('list', { name: 'Toy pipeline, step by step' })
			.getByRole('listitem');
		await expect.element(steps.nth(0)).toMatchTextContent(/Source → Queue/);
		await expect.element(steps.nth(0)).toMatchTextContent(/enqueue · event$/);
		await expect.element(steps.nth(1)).toMatchTextContent(/Queue → Sink\s*read$/);
		expect(steps.all()).toHaveLength(2);
	});

	it('shows its facts as a description list', async () => {
		await setup();
		await expect.element(page.getByText('hops')).toBeInTheDocument();
	});

	it('sends packets along every edge when motion is allowed', async () => {
		const { screen } = await setup('system');
		await expect
			.poll(() => screen.container.querySelectorAll('[data-packet]').length)
			.toBe(diagram.edges.length);
	});

	it('keeps packets still under reduced motion, and the button resumes them', async () => {
		const { preferences, screen } = await setup('reduce');
		await expect.element(page.getByRole('button', { name: '[play motion]' })).toBeInTheDocument();
		expect(screen.container.querySelectorAll('[data-packet]')).toHaveLength(0);

		await page.getByRole('button', { name: '[play motion]' }).click();
		expect(preferences.get().motion).toBe('system');
		await expect
			.poll(() => screen.container.querySelectorAll('[data-packet]').length)
			.toBe(diagram.edges.length);
	});

	it('lights the edge a reader points at in the list, and dims the rest', async () => {
		const { screen } = await setup();
		const edge = (id: string) => screen.container.querySelector(`[data-edge="${id}"]`);
		await userEvent.hover(page.getByRole('listitem').filter({ hasText: 'Source → Queue' }));
		await expect.poll(() => edge('source->queue')?.classList.contains('stroke-accent')).toBe(true);
		expect(edge('queue->sink')?.classList.contains('opacity-25')).toBe(true);
	});
});
