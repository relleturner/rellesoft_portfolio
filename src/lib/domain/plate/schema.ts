/**
 * `schema`: Portfolio v2, split down the middle. On the left, the post's document schema as the
 * studio declared it; on the right, the blog it rendered: four cards under a row of category
 * filters. Categories were the navigation (Projects was the blog filtered to `projects`), so that
 * field, that filter and the three project posts carrying it are the spot ink. One query crosses
 * between them. No names, no logos.
 */
import { between, count, round1, type Box, type MotifInput } from './shared.ts';

/** The post type's fields, in the studio's order, with their types. */
export const SCHEMA_FIELDS = [
	{ name: 'title', type: 'string' },
	{ name: 'slug', type: 'slug' },
	{ name: 'author', type: 'reference' },
	{ name: 'mainImage', type: 'image' },
	{ name: 'categories', type: 'array' },
	{ name: 'publishedAt', type: 'datetime', required: true },
	{ name: 'body', type: 'blockContent' }
] as const;

export const SCHEMA_LAYOUT = {
	document: { x: 208, y: 100, width: 292, height: 400 },
	cards: { x: 620, y: 148, width: 174, height: 168, gap: 16 },
	filters: { x: 620, y: 100 }
} as const;

interface SchemaPost {
	/** Whether the post is filed under `projects`: three write-ups were, the essay was not. */
	readonly project: boolean;
	/** The card's image, a small halftone: a tint level, and a disc set on it. */
	readonly image: {
		readonly level: number;
		readonly cx: number;
		readonly cy: number;
		readonly r: number;
	};
	/** Title lines, 0–1 of the card. */
	readonly title: readonly number[];
}

export interface PlateSchema {
	readonly posts: readonly SchemaPost[];
	readonly box: Box;
}

export function schema({ next, ink }: MotifInput): PlateSchema {
	const essay = count(next, 0, 3);
	const posts = Array.from({ length: 4 }, (_, index): SchemaPost => ({
		project: index !== essay,
		image: {
			level: count(next, 2, Math.max(2, ink.key - 1)),
			cx: round1(between(next, 0.25, 0.75) * 100) / 100,
			cy: round1(between(next, 0.3, 0.7) * 100) / 100,
			r: round1(between(next, 0.18, 0.34) * 100) / 100
		},
		title: [between(next, 0.65, 0.95), between(next, 0.3, 0.7)].map((t) => round1(t * 100) / 100)
	}));
	const { document, cards } = SCHEMA_LAYOUT;
	return {
		posts,
		box: {
			x: document.x,
			y: document.y,
			width: cards.x + 2 * cards.width + cards.gap + 12 - document.x,
			height: document.height + 12
		}
	};
}
