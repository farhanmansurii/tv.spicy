/**
 * Public provider API. Callers use only these functions plus the types;
 * registry arrays, URL templates, origins, and parsers stay internal.
 */

import {
	DEFAULT_PROVIDER_ID,
	DIRECT_PROVIDER_ID,
	PROVIDER_DEFINITIONS,
	validateRegistry,
} from './registry';
import type { ProviderDefinition, ProviderMedia, ProviderSummary, ResolvedProvider } from './types';
import { buildUrl } from './url-builders';
import type { ProgressAdapter, ProgressAdapterId } from './progress/types';
import { parseVidlink } from './progress/vidlink';
import { parseVidsrcFamily } from './progress/vidsrc-family';
import { parseCineSrc } from './progress/cinesrc';

export type { ParsedProgressEvent, ProgressAdapter, ProgressContext } from './progress/types';
export type { ProviderMedia, ProviderSummary, ResolvedProvider } from './types';
export { DEFAULT_PROVIDER_ID, DIRECT_PROVIDER_ID } from './registry';

export const PROGRESS_ADAPTERS: Record<ProgressAdapterId, ProgressAdapter> = {
	vidlink: parseVidlink,
	'vidsrc-family': parseVidsrcFamily,
	cinesrc: parseCineSrc,
};

if (process.env.NODE_ENV !== 'production') {
	validateRegistry(PROVIDER_DEFINITIONS);
}

const enabledDefinitions = PROVIDER_DEFINITIONS.filter((d) => d.status === 'enabled').sort(
	(a, b) => a.rank - b.rank
);

function toSummary(def: ProviderDefinition): ProviderSummary {
	return {
		id: def.id,
		label: def.label,
		kind: def.kind,
		hasResume: Boolean(def.resume),
		hasProgress: Boolean(def.progress),
	};
}

function toResolved(def: ProviderDefinition): ResolvedProvider {
	return {
		id: def.id,
		label: def.label,
		kind: def.kind,
		buildUrl: (media: ProviderMedia) => buildUrl(def.urls, def.resume, media),
		...(def.progress ? { progress: def.progress } : {}),
	};
}

/** Providers offered in the manual source selector, in rank order. */
export function listEnabledProviders(): ProviderSummary[] {
	return enabledDefinitions.map(toSummary);
}

/** Embed servers listed in the player server menu. */
export function listEmbedProviders(): ProviderSummary[] {
	return enabledDefinitions.filter((d) => d.kind === 'embed').map(toSummary);
}

/** The default Direct player. */
export function getDirectProvider(): ProviderSummary {
	const def = enabledDefinitions.find((d) => d.id === DIRECT_PROVIDER_ID);
	if (!def) throw new Error('Direct provider is missing from the registry');
	return toSummary(def);
}

/**
 * Resolve a persisted provider ID to an enabled provider. Unknown, candidate,
 * and disabled IDs all fall back to the default provider.
 */
export function resolveProvider(id: string): ResolvedProvider {
	const def =
		enabledDefinitions.find((d) => d.id === id) ??
		enabledDefinitions.find((d) => d.id === DEFAULT_PROVIDER_ID) ??
		enabledDefinitions[0];
	return toResolved(def);
}

/** Build the embed URL for one provider and one media item. */
export function buildProviderUrl(id: string, media: ProviderMedia): string {
	return resolveProvider(id).buildUrl(media);
}

/** Look up the progress adapter for a resolved provider, if it has one. */
export function getProgressAdapter(provider: ResolvedProvider): ProgressAdapter | null {
	if (!provider.progress) return null;
	return PROGRESS_ADAPTERS[provider.progress.adapter] ?? null;
}
