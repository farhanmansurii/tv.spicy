'use client';

import * as React from 'react';
import { Avatar as AvatarPrimitive } from 'radix-ui';

import { DitherAvatar } from '@/components/ui/dither-avatar';
import { cn } from '@/lib/utils';

function Avatar({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Root>) {
	return (
		<AvatarPrimitive.Root
			data-slot="avatar"
			className={cn('relative flex size-10 shrink-0 overflow-hidden rounded-full', className)}
			{...props}
		/>
	);
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
	return (
		<AvatarPrimitive.Image
			data-slot="avatar-image"
			className={cn('aspect-square size-full', className)}
			{...props}
		/>
	);
}

function AvatarFallback({
	className,
	tone = 'default',
	children,
	...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback> & { tone?: 'default' | 'raised' }) {
	return (
		<AvatarPrimitive.Fallback
			data-slot="avatar-fallback"
			data-tone={tone}
			className={cn(
				'flex size-full items-center justify-center overflow-hidden rounded-full',
				tone === 'raised' ? 'bg-brand-foreground' : 'bg-muted',
				className
			)}
			{...props}
		>
			{typeof children === 'string' ? <DitherAvatar seed={children} /> : children}
		</AvatarPrimitive.Fallback>
	);
}

export { Avatar, AvatarImage, AvatarFallback };
