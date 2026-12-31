/**
 * Beamcube postMessage adapter.
 * Payloads use `player: 'beamcube'` and report `time` / `duration` in seconds.
 * Origin filtering happens before this adapter runs.
 */

import { coercePayload, type ProgressAdapter } from './types';

const EVENTS = new Set(['play', 'pause', 'seeked', 'ended', 'time', 'episode']);

export const parseBeamcube: ProgressAdapter = (data, { numericMediaId, type, season, episode }) => {
	const payload = coercePayload(data);
	if (!payload || payload.player !== 'beamcube') return null;

	const rawEvent = String(payload.event ?? '');
	if (!EVENTS.has(rawEvent)) return null;

	const currentTime = Number(payload.time ?? 0);
	const duration = Number(payload.duration ?? 0);
	if (!Number.isFinite(currentTime) || !Number.isFinite(duration)) return null;

	const messageSeason = Number(payload.season);
	const messageEpisode = Number(payload.episode);

	return {
		eventName: rawEvent === 'time' ? 'timeupdate' : rawEvent,
		mediaId: numericMediaId,
		currentTime,
		duration,
		progress: duration > 0 ? (currentTime / duration) * 100 : 0,
		season: type === 'tv' ? (Number.isFinite(messageSeason) ? messageSeason : season) : null,
		episode: type === 'tv' ? (Number.isFinite(messageEpisode) ? messageEpisode : episode) : null,
	};
};
