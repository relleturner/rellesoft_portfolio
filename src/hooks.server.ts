import { sequence, type Handle } from '@sveltejs/kit/hooks';
import { apexDecision, apexRedirect } from '#lib/edge/apex.ts';
import { mergeCsp, SECURITY_HEADERS } from '#lib/security/headers.ts';

/**
 * RepO₂'s old addresses on the apex (ADR 0005). The front page is rendered here rather than
 * prerendered precisely so that this hook sees `/?share-link` requests; every other page is
 * still a static asset, and a request for one never reaches the Worker.
 */
const apex: Handle = async ({ event, resolve }) => {
	const decision = apexDecision(event.url);
	if (decision.kind === 'redirect') return apexRedirect(decision.location);
	const response = await resolve(event);
	if (decision.kind === 'serve-or-redirect' && response.status === 404) {
		return apexRedirect(decision.location);
	}
	return response;
};

/** Worker-rendered responses (404s, anything not prerendered) get the same headers as assets. */
const securityHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		const existing = response.headers.get(name);
		if (name === 'Content-Security-Policy' && existing !== null) {
			response.headers.set(name, mergeCsp(existing, value));
		} else {
			response.headers.set(name, value);
		}
	}
	return response;
};

export const handle = sequence(apex, securityHeaders);
