import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router";

import { useSession } from "@/features/auth/use-session";
import { usePageTitle } from "@/lib/use-page-title";

import BrandIcon from "../BrandIcon";
import UserMenu from "../UserMenu";

import SidebarNav from "./SidebarNav";
import MobileNav from "./MobileNav";

import { navItems } from "./nav-items";

// Shared authenticated application layout.
export default function AppLayout() {
	// Retrieve the authenticated user.
	const { user } = useSession();

	// Read the current route.
	const { pathname } = useLocation();

	// Keep a reference to the main content landmark.
	const mainRef = useRef(null);

	// Remember the initial route without moving focus on mount.
	const previousPathRef = useRef(pathname);

	// Move directly to the content without changing the route or URL.
	function skipToMain(event) {
		const main = mainRef.current;

		if (!main) return;

		event.preventDefault();

		main.focus({ preventScroll: true });

		main.scrollIntoView({ block: "start" });
	}

	// Move focus to the main content after mobile navigation.
	function focusMainContent() {
		mainRef.current?.focus({
			preventScroll: true,
		});
	}

	// Match the current route to its navigation label.
	const pageTitle =
		pathname === "/settings"
			? "Settings"
			: (navItems.find((item) => item.to === pathname)?.label ??
				"Workspace");

	// Synchronize the browser title with the current page.
	usePageTitle(pageTitle);

	// Move focus after a real pathname change.
	useEffect(() => {
		// Ignore the initial render and unchanged paths.
		if (previousPathRef.current === pathname) return;

		previousPathRef.current = pathname;

		const main = mainRef.current;

		if (!main) return;

		const activeElement = document.activeElement;

		// Preserve modal and menu focus restoration,
		// including closing animations.
		const popup = document.querySelector(
			'[role="dialog"], [role="alertdialog"], [role="menu"]',
		);

		const popupTrigger = activeElement?.closest(
			'[aria-haspopup="dialog"], [aria-haspopup="menu"]',
		);

		// Never interrupt popup restoration or existing content focus.
		if (popup || popupTrigger || main.contains(activeElement)) {
			return;
		}

		// Focus the new page without changing the URL or scroll position.
		main.focus({ preventScroll: true });
	}, [pathname]);

	return (
		<div className="min-h-svh bg-background text-foreground md:grid md:grid-cols-[4.5rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]">
			{/* Reveal the skip link when it receives keyboard focus. */}
			<a
				href="#main-content"
				onClick={skipToMain}
				className="fixed top-3 left-3 z-50 -translate-y-[200%] rounded-md bg-background px-4 py-2 text-sm font-medium text-foreground shadow-md focus:translate-y-0 focus:outline-2 focus:outline-offset-2 focus:outline-ring">
				Skip to main content
			</a>

			{/* Announce page changes without adding visible content. */}
			<p
				role="status"
				aria-atomic="true"
				className="sr-only">
				{pageTitle}
			</p>

			{/* Compact desktop and tablet sidebar. */}
			<aside className="hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-svh md:min-h-0 md:flex-col">
				{/* Navigate to the dashboard through the brand link. */}
				<Link
					to="/"
					aria-label="PlanBoard dashboard"
					className="flex h-14 shrink-0 items-center justify-center gap-2.5 border-b border-sidebar-border px-4 focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2 lg:justify-start">
					<BrandIcon className="size-8" />

					<span className="sr-only text-lg font-semibold tracking-tight lg:not-sr-only">
						PlanBoard
					</span>
				</Link>

				{/* Scrollable sidebar navigation. */}
				<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
					<SidebarNav compact />
				</div>
			</aside>

			{/* Main application container. */}
			<div className="flex min-w-0 flex-col">
				{/* Compact sticky workspace header. */}
				<header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 md:px-6">
					{/* Mobile navigation trigger. */}
					<MobileNav onNavigateComplete={focusMainContent} />

					{/* Navigate to the dashboard from the mobile header. */}
					<Link
						to="/"
						aria-label="PlanBoard dashboard"
						className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden">
						<BrandIcon className="size-8" />

						<span className="truncate font-semibold tracking-tight">
							PlanBoard
						</span>
					</Link>

					{/* Display the current workspace page. */}
					<span className="hidden text-sm font-semibold md:inline">
						{pageTitle}
					</span>

					{/* Authenticated user menu. */}
					<div className="ml-auto flex shrink-0 items-center">
						<UserMenu user={user} />
					</div>
				</header>

				{/* Responsive workspace content. */}
				<main
					id="main-content"
					ref={mainRef}
					tabIndex={-1}
					className="min-w-0 flex-1 scroll-mt-14 p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:p-6">
					<div className="mx-auto w-full max-w-7xl">
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
}
