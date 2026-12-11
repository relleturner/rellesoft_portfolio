/**
 * Response headers applied to every response. Static assets get them from
 * `_headers` (project root) (Workers static assets); worker-rendered responses get them from
 * `hooks.server.ts`. `headers.spec.ts` fails if the two drift apart.
 *
 * Script/style CSP lives in the SvelteKit `csp` config (it needs per-page hashes);
 * this header carries only the directives a `<meta>` CSP cannot express or that are
 * page-independent. Browsers enforce both policies.
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = Object.freeze({
	'Content-Security-Policy':
		"frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
	'X-Content-Type-Options': 'nosniff'
});

/** Parses the global (`/*`) block of a Cloudflare `_headers` file. */
export function parseGlobalHeaders(file: string): Record<string, string> {
	const headers: Record<string, string> = {};
	let inGlobal = false;
	for (const line of file.split('\n')) {
		if (line.trim() === '' || line.trimStart().startsWith('#')) continue;
		if (!/^\s/.test(line)) {
			inGlobal = line.trim() === '/*';
			continue;
		}
		if (!inGlobal) continue;
		const separator = line.indexOf(':');
		if (separator === -1) continue;
		headers[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
	}
	return headers;
}
