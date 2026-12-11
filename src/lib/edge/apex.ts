/**
 * What the apex does with RepO₂'s old addresses. Until 2026-12-11 rellesoft.com was RepO₂'s
 * Garden; it moved to signal.rellesoft.com when this site took the apex. Its share links
 * (`/?gilt&at=…`), link cards (`/og/*`), signal reads (`/api/signal`) and agent pages
 * (`/llms.txt`, `/registry`) are out in the world under the apex, so the apex sends them on.
 *
 * The rules are RepO₂'s own redirect map (repoxygen `docs/SUBDOMAIN.md`, lane C-498), written
 * for a landing page in this site's place. This site plays the landing:
 *
 * 1. `/.well-known/*` and `/cdn-cgi/*` are never redirected (the Matrix Worker and Cloudflare).
 * 2. Anything this site serves wins.
 * 3. `/` (or `/index.html`) with no query, or only tracker keys, is this site's front page.
 * 4. Everything else goes to the same path and raw query on signal.rellesoft.com, `308`, cached
 *    for an hour so a rollback is cheap: `/` with a real query, and every path this site would 404.
 *
 * Only on the apex host: previews, workers.dev and local servers keep their plain 404s.
 */

const APEX_HOST = 'rellesoft.com';
export const SIGNAL_ORIGIN = 'https://signal.rellesoft.com';

/** RepO₂'s tracker rule, verbatim: keys anchored one by one, so `?refref` is not a tracker. */
const TRACKERS_ONLY = /^(?:&|(?:utm_[^=&]*|ref|fbclid|gclid)(?:=[^&]*)?(?:&|$))*$/i;

// The Matrix Worker's and Cloudflare's paths, and SvelteKit's own namespace (a stale chunk
// should 404 here, not wander off to RepO₂).
const NEVER = ['/.well-known/', '/cdn-cgi/', '/_app/'];

/** How the apex treats a request before the site renders it. */
export type ApexDecision =
	/** Serve it; a 404 is a 404. */
	| { readonly kind: 'serve' }
	/** Serve it if the site has it; otherwise send it to RepO₂. */
	| { readonly kind: 'serve-or-redirect'; readonly location: string }
	/** Send it to RepO₂ without rendering anything. */
	| { readonly kind: 'redirect'; readonly location: string };

/** True when a raw query string (with or without its `?`) carries nothing but trackers. */
export function isTrackersOnly(search: string): boolean {
	return TRACKERS_ONLY.test(search.replace(/^\?/, ''));
}

export function apexDecision(url: URL): ApexDecision {
	if (url.hostname !== APEX_HOST) return { kind: 'serve' };
	const { pathname, search } = url;
	if (NEVER.some((prefix) => pathname.startsWith(prefix))) return { kind: 'serve' };
	// The raw path and query, as received: no decoding, no reordering.
	const location = `${SIGNAL_ORIGIN}${pathname}${search}`;
	if ((pathname === '/' || pathname === '/index.html') && !isTrackersOnly(search)) {
		return { kind: 'redirect', location };
	}
	// RepO₂'s old /index.html, with no real query, is the front page here too.
	if (pathname === '/index.html') return { kind: 'redirect', location: `/${search}` };
	return { kind: 'serve-or-redirect', location };
}

/** The redirect itself: permanent in method (`308`), but cached for an hour, not forever. */
export function apexRedirect(location: string): Response {
	return new Response(null, {
		status: 308,
		headers: { location, 'cache-control': 'public, max-age=3600' }
	});
}
