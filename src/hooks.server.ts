import type { Handle } from '@sveltejs/kit/hooks';
import { SECURITY_HEADERS } from '#lib/security/headers.ts';

/** Worker-rendered responses (404s, anything not prerendered) get the same headers as assets. */
export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		if (name === 'Content-Security-Policy' && response.headers.has(name)) {
			response.headers.set(name, `${response.headers.get(name) ?? ''}; ${value}`);
		} else {
			response.headers.set(name, value);
		}
	}
	return response;
};
