'use client';

import { ViewTransition, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { posterTransitionName } from '@/lib/poster-transition';

/** Names the loading hero so the clicked card can morph before detail data arrives. */
export function HeroTransitionShell({ children }: { children: ReactNode }) {
	const pathname = usePathname();
	const match = pathname.match(/^\/(movie|tv)\/([^/]+)/);
	const name = match ? posterTransitionName(match[1] as 'movie' | 'tv', match[2]) : undefined;

	if (!name) return children;

	return (
		<ViewTransition name={name} share="morph" default="none">
			{children}
		</ViewTransition>
	);
}
