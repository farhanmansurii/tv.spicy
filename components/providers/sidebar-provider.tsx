'use client';

import { SidebarProvider as UISidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar/app-sidebar';
import { Header } from '@/components/layout/header/header';
import { MobileTabBar } from '@/components/layout/mobile-tab-bar';
import Footer from '@/components/layout/footer/footer';

export default function SidebarProvider({ children }: { children: React.ReactNode }) {
	return (
		<UISidebarProvider defaultOpen={false}>
			<a
				href="#main-content"
				className="fixed top-4 left-4 z-50 invisible rounded-sm bg-foreground px-4 py-2.5 text-ui font-semibold text-background focus:visible focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
			>
				Skip to main content
			</a>
			<AppSidebar />
			<div className="flex min-h-screen w-full flex-col">
				<Header />
				<main
					id="main-content"
					tabIndex={-1}
					className="w-full flex-1 outline-none pt-header pb-bottom-nav lg:pb-0"
				>
					{children}
				</main>
				<Footer />
				<MobileTabBar />
			</div>
		</UISidebarProvider>
	);
}
