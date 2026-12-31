/**
 * Provider registry — compact data declarations only.
 *
 * To add, hide, or remove an ordinary provider, edit this file and nothing
 * else. Statuses:
 *  'enabled'   — offered in the manual source selector
 *  'candidate' — integrated or researched, hidden pending browser confirmation
 *  'disabled'  — hidden because broken/blocked/retired; reason required
 *
 * HTTP reachability alone does not promote a provider to 'enabled'. Promotion
 * requires a browser check from the application origin or an explicit
 * product-owner decision to launch with `playback: 'pending'`.
 */

import type { ProviderDefinition } from './types';
import {
	customEmbedUrls,
	pathEmbedUrls,
	queryResume,
	standardEmbedUrls,
	withQuery,
	encodeSegment as enc,
} from './url-builders';

export const DIRECT_PROVIDER_ID = 'direct';
export const DEFAULT_PROVIDER_ID = DIRECT_PROVIDER_ID;

/** Site brand accent (`--brand: #f0b429`) without the leading hash. */
const SITE_THEME = 'f0b429';

const DIRECT_QUERY = {
	theme: SITE_THEME,
	autoPlay: 'true',
	autoNext: 'true',
	poster: 'true',
	title: 'false',
	chromecast: 'true',
	sub: 'en',
};

export const PROVIDER_DEFINITIONS: ProviderDefinition[] = [
	// ── Direct (default) ─────────────────────────────────────────────────────

	{
		id: DIRECT_PROVIDER_ID,
		label: 'Direct',
		status: 'enabled',
		kind: 'direct',
		rank: 1,
		urls: customEmbedUrls(
			'https://vidcore.to',
			(id) => withQuery(`https://vidcore.to/movie/${enc(id)}`, DIRECT_QUERY),
			(id, s, e) =>
				withQuery(`https://vidcore.to/tv/${enc(id)}/${enc(s)}/${enc(e)}`, {
					...DIRECT_QUERY,
					nextButton: 'true',
				})
		),
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'pending',
		},
	},

	// ── New embed servers ────────────────────────────────────────────────────

	{
		id: 'beamcube',
		label: 'Beamcube',
		status: 'enabled',
		kind: 'embed',
		rank: 2,
		urls: customEmbedUrls(
			'https://embed.beamcube.top',
			(id) =>
				withQuery(`https://embed.beamcube.top/embed/movie/${enc(id)}`, {
					autoplay: '1',
					sub: 'en',
					color: SITE_THEME,
					next: '0',
					episodes: '0',
				}),
			(id, s, e) =>
				withQuery(`https://embed.beamcube.top/embed/tv/${enc(id)}/${enc(s)}/${enc(e)}`, {
					autoplay: '1',
					sub: 'en',
					color: SITE_THEME,
					next: '0',
					episodes: '0',
				})
		),
		resume: queryResume('start'),
		progress: { origin: 'https://embed.beamcube.top', adapter: 'beamcube' },
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'pending',
		},
	},
	{
		id: 'vidbolt',
		label: 'VidBolt',
		status: 'enabled',
		kind: 'embed',
		rank: 3,
		urls: standardEmbedUrls('https://vidbolt.xyz'),
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'pending',
		},
	},
	{
		id: 'vidsrc',
		label: 'VidSrc',
		status: 'enabled',
		kind: 'embed',
		rank: 4,
		urls: standardEmbedUrls('https://vsembed.su'),
		resume: queryResume('startAt'),
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'pending',
		},
	},
	{
		id: 'vidy',
		label: 'Vidy',
		status: 'enabled',
		kind: 'embed',
		rank: 5,
		urls: pathEmbedUrls('https://www.vidy.st'),
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'pending',
		},
	},
	{
		id: 'vidrock',
		label: 'Vidrock',
		status: 'enabled',
		kind: 'embed',
		rank: 6,
		urls: pathEmbedUrls('https://vidrock.net'),
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'blocked',
			tvRoute: 'blocked',
			playback: 'pending',
		},
	},
	{
		id: 'vidlink',
		label: 'VidLink',
		status: 'enabled',
		kind: 'embed',
		rank: 7,
		urls: pathEmbedUrls('https://vidlink.pro'),
		resume: queryResume('startAt'),
		progress: { origin: 'https://vidlink.pro', adapter: 'vidlink' },
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'confirmed',
		},
	},
	{
		id: 'superembed',
		label: 'SuperEmbed',
		status: 'enabled',
		kind: 'embed',
		rank: 8,
		urls: customEmbedUrls(
			'https://multiembed.mov',
			(id) => `https://multiembed.mov/?video_id=${enc(id)}&tmdb=1`,
			(id, s, e) =>
				`https://multiembed.mov/?video_id=${enc(id)}&tmdb=1&s=${enc(s)}&e=${enc(e)}`
		),
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'blocked',
			tvRoute: 'blocked',
			playback: 'pending',
		},
	},

	// ── Existing embed servers kept after the 2026-12-31 health check ────────

	{
		id: 'vidfast',
		label: 'Vidfast',
		status: 'enabled',
		kind: 'embed',
		rank: 9,
		// vidfast.net now redirects to vidfast.vc (observed 2026-07-14); embed
		// the final domain directly so the postMessage origin matches.
		urls: pathEmbedUrls('https://vidfast.vc'),
		resume: queryResume('t'),
		progress: { origin: 'https://vidfast.vc', adapter: 'vidsrc-family' },
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'confirmed',
		},
	},
	{
		id: 'vidzee',
		label: 'VidZee',
		status: 'enabled',
		kind: 'embed',
		rank: 10,
		urls: standardEmbedUrls('https://player.vidzee.wtf'),
		resume: queryResume('startAt'),
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'confirmed',
		},
	},
	{
		id: 'vidapi',
		label: 'VidAPI',
		status: 'enabled',
		kind: 'embed',
		rank: 11,
		// Docs describe startAt/resumeAt and PLAYER_EVENT progress payloads, but
		// also domain whitelisting — confirm third-party framing during browser QA.
		urls: standardEmbedUrls('https://vidapi.ru'),
		resume: queryResume('startAt'),
		progress: { origin: 'https://vidapi.ru', adapter: 'vidsrc-family' },
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'pending',
		},
	},
	{
		id: 'cinesrc',
		label: 'CineSrc',
		status: 'enabled',
		kind: 'embed',
		rank: 12,
		urls: customEmbedUrls(
			'https://cinesrc.st',
			(id) =>
				withQuery(`https://cinesrc.st/embed/movie/${enc(id)}`, {
					autoplay: 'true',
					seek: '10',
					prioritize: 'true',
					color: '#f0b429',
				}),
			(id, s, e) =>
				withQuery(`https://cinesrc.st/embed/tv/${enc(id)}`, {
					s: String(s),
					e: String(e),
					autoplay: 'true',
					autonext: 'false',
					autoskip: 'true',
					seek: '10',
					prioritize: 'true',
					color: '#f0b429',
				})
		),
		resume: queryResume('t'),
		progress: { origin: 'https://cinesrc.st', adapter: 'cinesrc' },
		verification: {
			checkedAt: '2026-12-31',
			movieRoute: 'reachable',
			tvRoute: 'reachable',
			playback: 'confirmed',
		},
	},

	// ── Disabled (documented but never offered) ──────────────────────────────

	{
		id: 'autoembed',
		label: 'AutoEmbed',
		status: 'disabled',
		kind: 'embed',
		rank: 40,
		disabledReason: 'Configured host failed DNS verification on 2026-07-14.',
		urls: standardEmbedUrls('https://player.autoembed.cc'),
		progress: { origin: 'https://player.autoembed.cc', adapter: 'vidsrc-family' },
	},
	{
		id: 'rivestream',
		label: 'Rivestream',
		status: 'disabled',
		kind: 'embed',
		rank: 41,
		disabledReason: 'Provider domain failed DNS verification on 2026-07-14.',
		urls: customEmbedUrls(
			'https://rivestream.org',
			(id) => `https://rivestream.org/embed?type=movie&id=${enc(id)}`,
			(id, s, e) =>
				`https://rivestream.org/embed?type=tv&id=${enc(id)}&season=${enc(s)}&episode=${enc(e)}`
		),
	},
	{
		id: 'toustream',
		label: 'TouStream',
		status: 'disabled',
		kind: 'embed',
		rank: 42,
		disabledReason: 'Cloudflare response blocks third-party framing (verified 2026-07-14).',
		urls: customEmbedUrls(
			'https://toustream.xyz',
			(id) => `https://toustream.xyz/tou/movies/${enc(id)}`,
			(id, s, e) => `https://toustream.xyz/tou/tv/${enc(id)}/${enc(s)}/${enc(e)}`
		),
		resume: queryResume('startAt'),
	},
];

/**
 * Fail fast on malformed declarations. Throws with every problem listed so a
 * bad edit is caught in development/tests, before it reaches users.
 */
export function validateRegistry(definitions: ProviderDefinition[]): void {
	const problems: string[] = [];
	const ids = new Set<string>();
	const ranks = new Set<number>();

	for (const def of definitions) {
		if (ids.has(def.id)) problems.push(`duplicate id "${def.id}"`);
		ids.add(def.id);

		if (ranks.has(def.rank)) problems.push(`duplicate rank ${def.rank} ("${def.id}")`);
		ranks.add(def.rank);

		if (def.kind !== 'direct' && def.kind !== 'embed') {
			problems.push(`"${def.id}" kind must be "direct" or "embed"`);
		}
		if (!/^https:\/\/[^/]+$/.test(def.urls.origin)) {
			problems.push(
				`"${def.id}" origin must be a bare HTTPS origin, got "${def.urls.origin}"`
			);
		}
		if (def.status === 'disabled' && !def.disabledReason) {
			problems.push(`disabled provider "${def.id}" is missing disabledReason`);
		}
		if (def.status === 'enabled' && !def.verification) {
			problems.push(`enabled provider "${def.id}" is missing verification metadata`);
		}
		if (def.progress && !/^https:\/\/[^/]+$/.test(def.progress.origin)) {
			problems.push(`"${def.id}" progress origin must be a bare HTTPS origin`);
		}
	}

	const enabledDirect = definitions.filter((d) => d.status === 'enabled' && d.kind === 'direct');
	if (enabledDirect.length !== 1) {
		problems.push('exactly one enabled Direct provider is required');
	}

	if (!definitions.some((d) => d.id === DEFAULT_PROVIDER_ID && d.status === 'enabled')) {
		problems.push(`default provider "${DEFAULT_PROVIDER_ID}" must exist and be enabled`);
	}

	if (problems.length > 0) {
		throw new Error(`Provider registry is invalid:\n - ${problems.join('\n - ')}`);
	}
}
