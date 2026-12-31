'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import useProviderStore from '@/store/providerStore';
import { useEpisodeStore } from '@/store/episodeStore';
import useTVShowStore from '@/store/recentsStore';
import { useHaptics } from '@/hooks/use-haptics';

import { listEmbedProviders, resolveProvider } from './providers';
import { usePlaybackProgress } from './use-playback-progress';
import { PlayerControls } from './player-controls';

interface EpisodeProps {
	episodeId: string;
	id: string;
	movieID?: unknown;
	type: string;
	episodeNumber?: number | string;
	seasonNumber?: number | string;
	/** Media title for the NOW PLAYING caption. Falls back to the watch history. */
	title?: string;
	getNextEp?: () => void;
	isSticky?: boolean;
	onCloseSticky?: () => void;
}

export default function Episode({
	id,
	type,
	seasonNumber,
	episodeNumber,
	title,
	getNextEp,
	isSticky,
	onCloseSticky,
}: EpisodeProps) {
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const haptic = useHaptics();
	const { selectedProvider, lastEmbedProvider, setProvider } = useProviderStore();
	const { setIsPlaying } = useEpisodeStore();
	const { recentlyWatched, updatePlaybackProgress, flushPlaybackProgress } =
		useTVShowStore();

	const numericMediaId = Number(id);
	const numericSeasonNumber =
		typeof seasonNumber === 'number' ? seasonNumber : Number(seasonNumber ?? 0);
	const numericEpisodeNumber =
		typeof episodeNumber === 'number' ? episodeNumber : Number(episodeNumber ?? 0);

	// ── Resume state ─────────────────────────────────────────────────────────
	// `iframeKey` forces the iframe to fully remount when incremented (e.g. on
	// explicit resume or provider switch). `activeResumeSeconds` is the position
	// baked into the URL at the time of the remount.
	const [iframeKey, setIframeKey] = useState(0);
	const [activeResumeSeconds, setActiveResumeSeconds] = useState(0);
	const [hasResumed, setHasResumed] = useState(false);
	// Memoised so the provider object is stable while the selection is: the URL
	// memo and the progress hook both key off it.
	const currentProvider = useMemo(() => resolveProvider(selectedProvider), [selectedProvider]);

	// Migrate persisted selections when a provider is unknown, candidate, or
	// disabled — resolveProvider already fell back to the default.
	useEffect(() => {
		if (currentProvider.id !== selectedProvider) setProvider(currentProvider.id);
	}, [currentProvider.id, selectedProvider, setProvider]);

	// Reset resume chip whenever the user switches providers so they can choose
	// to resume on the new provider too.
	useEffect(() => {
		setHasResumed(false);
	}, [selectedProvider]);

	// Mark playing state so other parts of the UI can react
	useEffect(() => {
		const timer = setTimeout(() => setIsPlaying(true), 100);
		return () => {
			clearTimeout(timer);
			setIsPlaying(false);
		};
	}, [setIsPlaying]);

	// ── Watch item ───────────────────────────────────────────────────────────
	const currentWatchItem = useMemo(
		() =>
			recentlyWatched.find((item) => {
				if (item.mediaId !== numericMediaId || item.mediaType !== type) return false;
				if (type === 'movie') return true;
				return (
					item.seasonNumber === numericSeasonNumber &&
					item.episodeNumber === numericEpisodeNumber
				);
			}),
		[recentlyWatched, numericMediaId, type, numericSeasonNumber, numericEpisodeNumber]
	);

	// The saved position shown in the resume chip (latest from the store)
	const savedPositionSeconds = Math.floor(currentWatchItem?.lastPositionSeconds ?? 0);

	// ── Resume handler ───────────────────────────────────────────────────────
	const handleResume = useCallback(() => {
		if (savedPositionSeconds <= 30) return;
		setActiveResumeSeconds(savedPositionSeconds);
		setHasResumed(true);
		// Increment key → iframe remounts with the new URL containing the resume param
		setIframeKey((k) => k + 1);
	}, [savedPositionSeconds]);

	// ── Build the current provider URL ───────────────────────────────────────
	// Pure string work, and the iframe remount is driven by `iframeKey` on the
	// element, so no memo is needed to keep the embed stable between renders.
	const currentUrl = currentProvider.buildUrl({
		type: type as 'movie' | 'tv',
		id,
		seasonNumber: numericSeasonNumber,
		episodeNumber: numericEpisodeNumber,
		resumeSeconds: activeResumeSeconds,
	});

	// ── Episode navigation ───────────────────────────────────────────────────
	// The episode strip owns the list, so stepping back only rewrites the URL;
	// the strip re-reads it and moves the highlight and the store with it.
	const canGoPrevious = type === 'tv' && numericEpisodeNumber > 1;

	const goPreviousEpisode = useCallback(() => {
		if (!canGoPrevious) return;
		haptic('selection');
		const params = new URLSearchParams(searchParams.toString());
		params.set('season', String(numericSeasonNumber));
		params.set('episode', String(numericEpisodeNumber - 1));
		window.history.replaceState(null, '', `${pathname}?${params.toString()}`);
	}, [
		canGoPrevious,
		haptic,
		numericEpisodeNumber,
		numericSeasonNumber,
		pathname,
		searchParams,
	]);

	const goNextEpisode = useCallback(() => {
		if (!getNextEp) return;
		haptic('selection');
		getNextEp();
	}, [getNextEp, haptic]);

	// ── Captions ──────────────────────────────────────────────────────────────
	const seasonEpisodeLabel =
		type === 'tv' && numericSeasonNumber > 0 && numericEpisodeNumber > 0
			? `S${numericSeasonNumber} E${numericEpisodeNumber}`
			: null;
	const titleLabel = title?.trim();
	// An unplayed film has no watch-history entry, so the prop leads and the
	// store covers every caller that does not pass one.
	const nowPlayingSubject =
		type === 'movie'
			? titleLabel || currentWatchItem?.title?.trim() || currentWatchItem?.showName?.trim() || 'Movie'
			: (currentWatchItem?.episodeName?.trim() ?? null);
	const nowPlayingCaption = seasonEpisodeLabel
		? `Now playing · ${seasonEpisodeLabel}${nowPlayingSubject ? ` · ${nowPlayingSubject}` : ''}`
		: `Now playing · ${type === 'movie' ? nowPlayingSubject : 'Episode'}`;

	// ── Document title ────────────────────────────────────────────────────────
	useEffect(() => {
		const previousTitle = document.title;
		const showLabel = currentWatchItem?.showName?.trim();
		const episodeNameLabel = currentWatchItem?.episodeName?.trim();
		const itemTitle = titleLabel || currentWatchItem?.title?.trim();
		const episodeLabel =
			type === 'tv' && numericSeasonNumber > 0 && numericEpisodeNumber > 0
				? `S${numericSeasonNumber} E${numericEpisodeNumber}`
				: null;
		const subject = showLabel
			? episodeLabel
				? `${showLabel} ${episodeLabel}`
				: showLabel
			: episodeLabel || episodeNameLabel || itemTitle || 'Now playing';
		document.title = `${subject} · Spicy TV`;
		return () => {
			document.title = previousTitle;
		};
	}, [currentWatchItem, titleLabel, type, numericSeasonNumber, numericEpisodeNumber]);

	// ── Progress tracking ────────────────────────────────────────────────────
	usePlaybackProgress({
		id,
		type,
		numericMediaId,
		numericSeasonNumber,
		numericEpisodeNumber,
		provider: currentProvider,
		currentWatchItem,
		updatePlaybackProgress,
		flushPlaybackProgress,
	});

	return (
		<div className="flex flex-col">
			<p className="mb-2 font-mono text-caption uppercase tracking-label text-dim">
				{nowPlayingCaption}
			</p>

			<div className="relative w-full overflow-hidden rounded-sm border border-border bg-background">
				<div className="relative aspect-video max-h-140 min-h-70 w-full">
					<iframe
						key={`${currentProvider.id}-${iframeKey}`}
						ref={iframeRef}
						allowFullScreen
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
						className="absolute inset-0 block size-full bg-transparent"
						src={currentUrl}
						title={`${currentProvider.label} player`}
						loading="eager"
					/>
				</div>
			</div>

			<div className="mt-3">
				<PlayerControls
					providers={listEmbedProviders()}
					selectedProvider={currentProvider.id}
					lastEmbedProvider={lastEmbedProvider}
					onProviderChange={setProvider}
					savedPositionSeconds={savedPositionSeconds}
					onResume={handleResume}
					hasResumed={hasResumed}
					onNextEpisode={goNextEpisode}
					onPreviousEpisode={goPreviousEpisode}
					canGoPrevious={canGoPrevious}
					mediaType={type}
					isSticky={isSticky}
					onCloseSticky={onCloseSticky}
				/>
			</div>
		</div>
	);
}
