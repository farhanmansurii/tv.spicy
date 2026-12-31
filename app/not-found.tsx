import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Home, Search } from 'lucide-react';

export const metadata = {
	title: 'End of Reel | Spicy TV',
	description: 'Nothing is threaded at this address.',
};

export default function NotFound() {
	return (
		<main className="flex min-h-error flex-col justify-center px-gutter pt-8 pb-16">
			<div className="max-w-prose">
				<h1 className="font-display text-display-2 uppercase text-text text-balance">
					Nothing here but dust.
				</h1>

				<p className="mt-4 text-lede text-soft max-w-prose">
					There is no title at this address. It may have left the schedule, or the link
					came apart somewhere in the edit.
				</p>

				<div className="mt-8 flex flex-wrap items-center gap-3">
					<Button asChild variant="default">
						<Link href="/" prefetch={false}>
							<Home className="h-4 w-4" />
							Back to browse
						</Link>
					</Button>
					<Button asChild variant="outline">
						<Link href="/search" prefetch={false}>
							<Search className="h-4 w-4" />
							Search the archive
						</Link>
					</Button>
				</div>
			</div>
		</main>
	);
}
