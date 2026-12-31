/**
 * Provider module tests. Run with:
 *   npx tsx --test components/features/media/episode/providers/providers.test.ts
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
	buildProviderUrl,
	DEFAULT_PROVIDER_ID,
	DIRECT_PROVIDER_ID,
	listEnabledProviders,
	PROGRESS_ADAPTERS,
	resolveProvider,
} from './index';
import { PROVIDER_DEFINITIONS, validateRegistry } from './registry';
import { buildUrl, queryResume, standardEmbedUrls, withQuery } from './url-builders';
import type { ProviderDefinition } from './types';

const movie = { type: 'movie' as const, id: '27205' };
const tv = { type: 'tv' as const, id: '1399', seasonNumber: 1, episodeNumber: 1 };

// ── Registry validation ──────────────────────────────────────────────────────

test('current registry is valid', () => {
	validateRegistry(PROVIDER_DEFINITIONS);
});

function def(overrides: Partial<ProviderDefinition>): ProviderDefinition {
	return {
		id: 'x',
		label: 'X',
		status: 'candidate',
		kind: 'embed',
		rank: 99,
		urls: standardEmbedUrls('https://example.com'),
		...overrides,
	};
}

test('validation rejects duplicate ids', () => {
	assert.throws(
		() => validateRegistry([...PROVIDER_DEFINITIONS, def({ id: 'vidfast', rank: 999 })]),
		/duplicate id/
	);
});

test('validation rejects duplicate ranks', () => {
	assert.throws(
		() => validateRegistry([...PROVIDER_DEFINITIONS, def({ rank: 1 })]),
		/duplicate rank/
	);
});

test('validation rejects disabled providers without a reason', () => {
	assert.throws(
		() => validateRegistry([...PROVIDER_DEFINITIONS, def({ status: 'disabled' })]),
		/disabledReason/
	);
});

test('validation rejects non-HTTPS or non-bare origins', () => {
	assert.throws(
		() =>
			validateRegistry([
				...PROVIDER_DEFINITIONS,
				def({ urls: standardEmbedUrls('http://example.com') }),
			]),
		/HTTPS origin/
	);
	assert.throws(
		() =>
			validateRegistry([
				...PROVIDER_DEFINITIONS,
				def({ urls: standardEmbedUrls('https://example.com/embed') }),
			]),
		/HTTPS origin/
	);
});

test('validation rejects enabled providers without verification', () => {
	assert.throws(
		() => validateRegistry([...PROVIDER_DEFINITIONS, def({ status: 'enabled' })]),
		/verification/
	);
});

// ── Selector list ────────────────────────────────────────────────────────────

test('enabled providers are rank-sorted with Direct first', () => {
	const list = listEnabledProviders();
	assert.equal(list[0].id, 'direct');
	assert.equal(list[0].kind, 'direct');
	assert.deepEqual(
		list.map((p) => p.id),
		[
			'direct',
			'beamcube',
			'vidbolt',
			'vidsrc',
			'vidy',
			'vidrock',
			'vidlink',
			'superembed',
			'vidfast',
			'vidzee',
			'vidapi',
			'cinesrc',
		]
	);
});

test('candidate and disabled providers never appear in selector results', () => {
	const visible = new Set(listEnabledProviders().map((p) => p.id));
	for (const d of PROVIDER_DEFINITIONS) {
		if (d.status !== 'enabled') assert.ok(!visible.has(d.id), `${d.id} should be hidden`);
	}
});

// ── Resolution ───────────────────────────────────────────────────────────────

test('unknown and disabled ids resolve to the default', () => {
	assert.equal(DEFAULT_PROVIDER_ID, 'direct');
	assert.equal(DIRECT_PROVIDER_ID, 'direct');
	for (const id of ['nope', 'rivestream', 'toustream', 'vidking', 'videasy', '']) {
		assert.equal(resolveProvider(id).id, 'direct');
	}
	assert.equal(resolveProvider('vidlink').id, 'vidlink');
	assert.equal(resolveProvider('direct').kind, 'direct');
});

// ── URL building ─────────────────────────────────────────────────────────────

test('movie and tv builders encode identifiers', () => {
	assert.equal(
		buildProviderUrl('vidlink', { type: 'movie', id: 'a/b?c' }),
		'https://vidlink.pro/movie/a%2Fb%3Fc'
	);
});

test('direct uses vidcore movie and tv routes with the site theme', () => {
	assert.equal(
		buildProviderUrl('direct', { type: 'movie', id: '550' }),
		'https://vidcore.to/movie/550?theme=f0b429&autoPlay=true&autoNext=true&poster=true&title=false&chromecast=true&sub=en'
	);
	assert.equal(
		buildProviderUrl('direct', {
			type: 'tv',
			id: '1396',
			seasonNumber: 1,
			episodeNumber: 1,
		}),
		'https://vidcore.to/tv/1396/1/1?theme=f0b429&autoPlay=true&autoNext=true&poster=true&title=false&chromecast=true&sub=en&nextButton=true'
	);
});

test('new embed servers use the verified movie and tv patterns', () => {
	const movieId = { type: 'movie' as const, id: '550' };
	const episode = { type: 'tv' as const, id: '1396', seasonNumber: 1, episodeNumber: 1 };
	assert.equal(
		buildProviderUrl('beamcube', movieId),
		'https://embed.beamcube.top/embed/movie/550?autoplay=1&sub=en&color=f0b429&next=0&episodes=0'
	);
	assert.equal(
		buildProviderUrl('beamcube', episode),
		'https://embed.beamcube.top/embed/tv/1396/1/1?autoplay=1&sub=en&color=f0b429&next=0&episodes=0'
	);
	assert.equal(
		buildProviderUrl('beamcube', { ...episode, resumeSeconds: 90.8 }),
		'https://embed.beamcube.top/embed/tv/1396/1/1?autoplay=1&sub=en&color=f0b429&next=0&episodes=0&start=90'
	);
	assert.equal(buildProviderUrl('vidbolt', movieId), 'https://vidbolt.xyz/embed/movie/550');
	assert.equal(buildProviderUrl('vidbolt', episode), 'https://vidbolt.xyz/embed/tv/1396/1/1');
	assert.equal(buildProviderUrl('vidsrc', movieId), 'https://vsembed.su/embed/movie/550');
	assert.equal(buildProviderUrl('vidsrc', episode), 'https://vsembed.su/embed/tv/1396/1/1');
	assert.equal(buildProviderUrl('vidy', movieId), 'https://www.vidy.st/movie/550');
	assert.equal(buildProviderUrl('vidy', episode), 'https://www.vidy.st/tv/1396/1/1');
	assert.equal(buildProviderUrl('vidrock', movieId), 'https://vidrock.net/movie/550');
	assert.equal(buildProviderUrl('vidrock', episode), 'https://vidrock.net/tv/1396/1/1');
	assert.equal(buildProviderUrl('vidlink', movieId), 'https://vidlink.pro/movie/550');
	assert.equal(buildProviderUrl('vidlink', episode), 'https://vidlink.pro/tv/1396/1/1');
	assert.equal(
		buildProviderUrl('superembed', movieId),
		'https://multiembed.mov/?video_id=550&tmdb=1'
	);
	assert.equal(
		buildProviderUrl('superembed', episode),
		'https://multiembed.mov/?video_id=1396&tmdb=1&s=1&e=1'
	);
});

test('cinesrc keeps its query-based tv route and resume composes with it', () => {
	const cinesrc = PROVIDER_DEFINITIONS.find((d) => d.id === 'cinesrc')!;
	assert.equal(
		buildUrl(cinesrc.urls, cinesrc.resume, tv),
		'https://cinesrc.st/embed/tv/1399?s=1&e=1&autoplay=true&autonext=false&autoskip=true&seek=10&prioritize=true&color=%23f0b429'
	);
	assert.equal(
		buildUrl(cinesrc.urls, cinesrc.resume, { ...tv, resumeSeconds: 61 }),
		'https://cinesrc.st/embed/tv/1399?s=1&e=1&autoplay=true&autonext=false&autoskip=true&seek=10&prioritize=true&color=%23f0b429&t=61'
	);
});

test('resume is omitted at zero and floored otherwise', () => {
	const urls = standardEmbedUrls('https://example.com');
	const resume = queryResume('startAt');
	assert.equal(
		buildUrl(urls, resume, { ...movie, resumeSeconds: 0 }),
		'https://example.com/embed/movie/27205'
	);
	assert.equal(
		buildUrl(urls, resume, { ...movie, resumeSeconds: 12.7 }),
		'https://example.com/embed/movie/27205?startAt=12'
	);
});

test('tv urls require positive season and episode', () => {
	for (const bad of [
		{ ...tv, seasonNumber: 0 },
		{ ...tv, episodeNumber: -1 },
		{ ...tv, seasonNumber: undefined },
	]) {
		assert.throws(() => buildProviderUrl('cinesrc', bad), /season\/episode/);
	}
	assert.throws(() => buildProviderUrl('direct', { type: 'movie', id: '' }), /media id/);
});

test('withQuery composes with existing query strings', () => {
	assert.equal(withQuery('https://x.test/a?b=1', { c: '2' }), 'https://x.test/a?b=1&c=2');
});

// ── Progress adapters ────────────────────────────────────────────────────────

const ctx = { id: '1399', numericMediaId: 1399, type: 'tv', season: 1, episode: 2 };

test('adapters reject malformed payloads and wrong media ids', () => {
	for (const adapter of Object.values(PROGRESS_ADAPTERS)) {
		assert.equal(adapter('not json {', ctx), null);
		assert.equal(adapter(null, ctx), null);
		assert.equal(adapter({ type: 'OTHER' }, ctx), null);
	}
	assert.equal(
		PROGRESS_ADAPTERS.vidlink(
			{
				type: 'PLAYER_EVENT',
				data: { event: 'timeupdate', mtmdbId: 999, currentTime: 5, duration: 10 },
			},
			ctx
		),
		null
	);
});

test('vidlink adapter reads mtmdbId and derives progress', () => {
	const parsed = PROGRESS_ADAPTERS.vidlink(
		{
			type: 'PLAYER_EVENT',
			data: { event: 'pause', mtmdbId: 1399, currentTime: 30, duration: 120 },
		},
		ctx
	);
	assert.equal(parsed?.progress, 25);
	assert.equal(parsed?.season, 1);
});

test('vidsrc-family adapter accepts both event vocabularies', () => {
	const time = PROGRESS_ADAPTERS['vidsrc-family'](
		JSON.stringify({
			type: 'PLAYER_EVENT',
			data: { event: 'time', tmdbId: 1399, currentTime: 10, duration: 100 },
		}),
		ctx
	);
	assert.equal(time?.eventName, 'timeupdate');
	const ended = PROGRESS_ADAPTERS['vidsrc-family'](
		{
			type: 'PLAYER_EVENT',
			data: { event: 'complete', tmdbId: 1399, currentTime: 100, duration: 100 },
		},
		ctx
	);
	assert.equal(ended?.eventName, 'ended');
	const standard = PROGRESS_ADAPTERS['vidsrc-family'](
		{
			type: 'PLAYER_EVENT',
			data: { event: 'timeupdate', tmdbId: 1399, currentTime: 1, duration: 2 },
		},
		ctx
	);
	assert.equal(standard?.eventName, 'timeupdate');
});

test('beamcube adapter accepts player events and ignores other payloads', () => {
	assert.equal(
		PROGRESS_ADAPTERS.beamcube({ player: 'other', event: 'time', time: 10, duration: 100 }, ctx),
		null
	);
	assert.equal(
		PROGRESS_ADAPTERS.beamcube({ player: 'beamcube', event: 'ready' }, ctx),
		null
	);
	const time = PROGRESS_ADAPTERS.beamcube(
		{ player: 'beamcube', event: 'time', time: 30, duration: 120, season: 1, episode: 2 },
		ctx
	);
	assert.equal(time?.eventName, 'timeupdate');
	assert.equal(time?.progress, 25);
	assert.equal(time?.season, 1);
	assert.equal(time?.episode, 2);
	const ended = PROGRESS_ADAPTERS.beamcube(
		{ player: 'beamcube', event: 'ended', time: 120, duration: 120 },
		ctx
	);
	assert.equal(ended?.eventName, 'ended');
	assert.equal(ended?.progress, 100);
	const episode = PROGRESS_ADAPTERS.beamcube(
		{ player: 'beamcube', event: 'episode', time: 0, duration: 120, season: 2, episode: 3 },
		ctx
	);
	assert.equal(episode?.season, 2);
	assert.equal(episode?.episode, 3);
});
