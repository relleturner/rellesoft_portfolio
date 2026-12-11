import { describe, expect, it } from 'vitest';
import { apexDecision, isTrackersOnly, apexRedirect, SIGNAL_ORIGIN } from './apex.ts';

const at = (path: string, host = 'rellesoft.com'): ReturnType<typeof apexDecision> =>
	apexDecision(new URL(`https://${host}${path}`));

describe('apexDecision', () => {
	it('sends RepO₂ share links on the front page to signal, query byte for byte', () => {
		for (const path of [
			'/?gilt&at=5878120',
			'/?play',
			'/?cream&artscrafts',
			'/?utm_source=hn&cream'
		]) {
			expect(at(path)).toEqual({ kind: 'redirect', location: `${SIGNAL_ORIGIN}${path}` });
		}
	});

	it('keeps the front page for a bare visit or tracker-only queries', () => {
		for (const path of [
			'/',
			'/?utm_source=hn',
			'/?fbclid=x',
			'/?ref=hn',
			'/?UTM_Medium=a&gclid=b'
		]) {
			expect(at(path).kind).toBe('serve-or-redirect');
		}
	});

	it('treats /index.html as the front page: RepO₂’s with a share query, this site’s without', () => {
		expect(at('/index.html?gilt')).toEqual({
			kind: 'redirect',
			location: `${SIGNAL_ORIGIN}/index.html?gilt`
		});
		expect(at('/index.html')).toEqual({ kind: 'redirect', location: '/' });
		expect(at('/index.html?utm_source=hn')).toEqual({
			kind: 'redirect',
			location: '/?utm_source=hn'
		});
	});

	it('lets every other path be served if the site has it, else redirected', () => {
		for (const path of [
			'/og/h0.png?v=2',
			'/api/signal/48h',
			'/llms.txt',
			'/registry',
			'/work/repo2'
		]) {
			expect(at(path)).toEqual({ kind: 'serve-or-redirect', location: `${SIGNAL_ORIGIN}${path}` });
		}
	});

	it('never touches /.well-known, /cdn-cgi or SvelteKit’s /_app', () => {
		expect(at('/.well-known/matrix/server')).toEqual({ kind: 'serve' });
		expect(at('/cdn-cgi/trace')).toEqual({ kind: 'serve' });
		expect(at('/_app/immutable/chunks/gone.js')).toEqual({ kind: 'serve' });
	});

	it('applies on the apex only', () => {
		for (const host of [
			'www.rellesoft.com',
			'rellesoft-portfolio.rellesoft.workers.dev',
			'localhost:4173'
		]) {
			expect(at('/?gilt', host)).toEqual({ kind: 'serve' });
		}
	});
});

describe('isTrackersOnly', () => {
	it('anchors each key, so lookalikes are real queries', () => {
		expect(isTrackersOnly('?ref=hn&')).toBe(true);
		expect(isTrackersOnly('')).toBe(true);
		expect(isTrackersOnly('?refref')).toBe(false);
		expect(isTrackersOnly('?gclidfbclid')).toBe(false);
		expect(isTrackersOnly('?gilt&utm_source=x')).toBe(false);
	});
});

describe('apexRedirect', () => {
	it('is a 308 cached for an hour, so a rollback is cheap', () => {
		const response = apexRedirect(`${SIGNAL_ORIGIN}/?gilt`);
		expect(response.status).toBe(308);
		expect(response.headers.get('location')).toBe(`${SIGNAL_ORIGIN}/?gilt`);
		expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
	});
});
