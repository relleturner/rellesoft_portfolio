import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SECURITY_HEADERS, mergeCsp, parseGlobalHeaders } from './headers.ts';

describe('security headers', () => {
	it('_headers matches SECURITY_HEADERS exactly', () => {
		const file = readFileSync(new URL('../../../_headers', import.meta.url), 'utf8');
		expect(parseGlobalHeaders(file)).toEqual(SECURITY_HEADERS);
	});

	it('parseGlobalHeaders ignores comments and non-global blocks', () => {
		const parsed = parseGlobalHeaders(
			['# comment', '/assets/*', '  Cache-Control: immutable', '/*', '  X-Test: yes'].join('\n')
		);
		expect(parsed).toEqual({ 'X-Test': 'yes' });
	});
});

describe('mergeCsp', () => {
	it('adds only the directives the policy does not already set', () => {
		expect(
			mergeCsp(
				"default-src 'self'; base-uri 'self'",
				"frame-ancestors 'none'; base-uri 'none'; object-src 'none'"
			)
		).toBe("default-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'");
	});

	it('matches directive names without case and tolerates stray semicolons', () => {
		expect(mergeCsp("BASE-URI 'self';", "base-uri 'none';")).toBe("BASE-URI 'self'");
		expect(mergeCsp('', "object-src 'none'")).toBe("object-src 'none'");
	});
});
