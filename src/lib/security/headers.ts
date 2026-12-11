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

/**
 * Adds the directives of `extra` that `policy` does not already set. SvelteKit writes its own
 * policy on Worker-rendered pages, which may already carry `base-uri` and the like; repeating a
 * directive makes the browser log a warning and ignore the repeat.
 */
export function mergeCsp(policy: string, extra: string): string {
	const name = (directive: string): string => directive.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
	const present = new Set(policy.split(';').map(name).filter(Boolean));
	const added = extra
		.split(';')
		.map((directive) => directive.trim())
		.filter((directive) => directive !== '' && !present.has(name(directive)));
	return [policy.trim().replace(/;$/, ''), ...added].filter(Boolean).join('; ');
}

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
