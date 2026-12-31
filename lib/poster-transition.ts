/** Shared view-transition name for a catalog card image and its detail hero. */
export function posterTransitionName(type: 'movie' | 'tv', id: string | number): string {
	return `poster-${type}-${id}`;
}
