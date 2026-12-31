import { cn } from '@/lib/utils';

function hashSeed(seed: string) {
	let hash = 2166136261;
	for (let i = 0; i < seed.length; i += 1) {
		hash ^= seed.charCodeAt(i);
		hash = Math.imul(hash, 16777619);
	}
	return hash >>> 0;
}

export function DitherAvatar({
	seed,
	className,
}: {
	seed: string;
	className?: string;
}) {
	const cells: Array<{ x: number; y: number }> = [];
	let hash = hashSeed(seed || 'spicy-tv');

	for (let y = 0; y < 8; y += 1) {
		for (let x = 0; x < 8; x += 1) {
			hash = Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 0;
			if ((hash & 3) !== 0) cells.push({ x, y });
		}
	}

	return (
		<svg
			viewBox="0 0 8 8"
			aria-hidden="true"
			className={cn('size-full', className)}
			shapeRendering="crispEdges"
		>
			<rect width="8" height="8" className="fill-brand-foreground" />
			{cells.map((cell) => (
				<rect
					key={`${cell.x}-${cell.y}`}
					x={cell.x}
					y={cell.y}
					width="1"
					height="1"
					className="fill-brand"
				/>
			))}
		</svg>
	);
}
