import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SECURITY_HEADERS, parseGlobalHeaders } from './headers.ts';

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
