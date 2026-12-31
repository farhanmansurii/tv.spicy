'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
	BookmarkSimpleIcon,
	FilmSlateIcon,
	HouseIcon,
	MagnifyingGlassIcon,
	TelevisionIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const TABS = [
	{ href: '/', label: 'Home', icon: HouseIcon },
	{ href: '/movie', label: 'Movies', icon: FilmSlateIcon },
	{ href: '/tv', label: 'TV', icon: TelevisionIcon },
	{ href: '/search', label: 'Search', icon: MagnifyingGlassIcon },
	{ href: '/library', label: 'Library', icon: BookmarkSimpleIcon },
] as const;

function isTabActive(pathname: string, href: string) {
	if (href === '/') return pathname === '/';
	return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileTabBar() {
	const pathname = usePathname();
	const activeIndex = Math.max(
		0,
		TABS.findIndex((tab) => isTabActive(pathname, tab.href))
	);

	if (pathname.startsWith('/auth')) return null;

	return (
		<nav
			data-mobile-tab-bar
			aria-label="Primary"
			className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-background/94 pb-safe lg:hidden"
		>
			<div className="relative mx-auto h-(--bottom-nav-height) max-w-lg px-1">
				<div className="relative grid h-full grid-cols-5">
				<span
					aria-hidden="true"
					className="pointer-events-none absolute top-1.5 left-0 h-8 w-1/5 translate-x-(--tab-shift) rounded-full bg-foreground/[0.08] transition-transform duration-(--duration-ui) ease-entrance motion-reduce:transition-none"
					style={{ '--tab-shift': `${activeIndex * 100}%` } as React.CSSProperties}
				/>
				{TABS.map((tab) => {
					const active = isTabActive(pathname, tab.href);
					const Icon = tab.icon;
					return (
						<Link
							key={tab.href}
							href={tab.href}
							prefetch={false}
							aria-current={active ? 'page' : undefined}
							className={cn(
								'relative z-10 flex min-h-11 flex-col items-center justify-center gap-0.5',
								'text-micro font-medium transition-[color,transform,scale] duration-(--duration-press) ease-out',
								'active:scale-97 motion-reduce:active:scale-100',
								active ? 'text-foreground' : 'text-dim'
							)}
						>
							<Icon size={20} weight={active ? 'fill' : 'regular'} aria-hidden="true" />
							<span>{tab.label}</span>
						</Link>
					);
				})}
				</div>
			</div>
		</nav>
	);
}
