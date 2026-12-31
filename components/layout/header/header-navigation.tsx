'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { NavigationItem } from './navigation-data';

interface HeaderNavigationProps {
	items: NavigationItem[];
	isActive: (href: string) => boolean;
}

export function HeaderNavigation({ items, isActive }: HeaderNavigationProps) {
	const listRef = useRef<HTMLUListElement>(null);
	const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
	const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
	const activeHref = items.find((item) => isActive(item.href))?.href ?? null;

	useLayoutEffect(() => {
		const list = listRef.current;
		const active = activeHref ? itemRefs.current[activeHref] : null;
		if (!list || !active) {
			setPill(null);
			return;
		}

		const measure = () => {
			const listBox = list.getBoundingClientRect();
			const box = active.getBoundingClientRect();
			setPill({ x: box.left - listBox.left, w: box.width });
		};

		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(list);
		observer.observe(active);
		return () => observer.disconnect();
	}, [activeHref, items]);

	return (
		<ul
			ref={listRef}
			className="relative flex items-center gap-0.5 rounded-full bg-foreground/[0.05] p-1"
		>
			{pill && (
				<span
					aria-hidden="true"
					className="pointer-events-none absolute top-1 bottom-1 left-0 w-(--nav-pill-w) translate-x-(--nav-pill-x) rounded-full bg-foreground/[0.1] transition-transform duration-(--duration-ui) ease-entrance motion-reduce:transition-none"
					style={
						{
							'--nav-pill-w': `${pill.w}px`,
							'--nav-pill-x': `${pill.x}px`,
						} as CSSProperties
					}
				/>
			)}
			{items.map((item) => {
				const active = isActive(item.href);

				return (
					<li key={item.href} className="relative z-10">
						<Link
							ref={(node) => {
								itemRefs.current[item.href] = node;
							}}
							href={item.href}
							prefetch={false}
							aria-current={active ? 'page' : undefined}
							className={cn(
								'relative flex h-9 items-center rounded-full px-3.5',
								'text-ui font-medium tracking-normal',
								'transition-[color,transform,scale] duration-(--duration-press) ease-out active:scale-97 motion-reduce:active:scale-100',
								'select-none',
								active ? 'text-foreground' : 'text-dim can-hover:text-foreground'
							)}
						>
							{item.label}
						</Link>
					</li>
				);
			})}
		</ul>
	);
}
