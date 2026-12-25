import { Link, Outlet, useLocation } from "react-router";

import { useSession } from "@/features/auth/use-session";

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

	// Match the current route to its navigation label.
	const pageTitle =
		pathname === "/settings"
			? "Settings"
			: (navItems.find((item) => item.to === pathname)?.label ??
				"Workspace");

	return (
		<div className="min-h-svh md:grid md:grid-cols-[4.5rem_1fr] lg:grid-cols-[16rem_1fr]">
			{/* Desktop and tablet sidebar */}
			<aside className="hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-svh md:flex-col">
				{/* Navigate to the dashboard through the brand link */}
				<Link
					to="/"
					aria-label="PlanBoard dashboard"
					className="flex h-16 shrink-0 items-center justify-center gap-3 border-b px-4 focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2 lg:justify-start">
					<BrandIcon className="size-9" />

					<span className="sr-only text-lg font-semibold tracking-tight lg:not-sr-only">
						PlanBoard
					</span>
				</Link>

				{/* Sidebar navigation */}
				<SidebarNav compact />
			</aside>

			{/* Main application container */}
			<div className="flex min-w-0 flex-col">
				{/* Sticky application header */}
				<header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur-sm md:px-6 lg:px-8">
					{/* Mobile navigation trigger */}
					<MobileNav />

					{/* Navigate to the dashboard from the mobile header */}
					<Link
						to="/"
						aria-label="PlanBoard dashboard"
						className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden">
						<BrandIcon className="size-8" />

						<span className="truncate font-semibold tracking-tight">
							PlanBoard
						</span>
					</Link>

					{/* Current page title */}
					<span className="hidden text-sm font-semibold md:inline">
						{pageTitle}
					</span>

					{/* Authenticated user menu */}
					<div className="ml-auto flex shrink-0 items-center">
						<UserMenu user={user} />
					</div>
				</header>

				{/* Responsive page content */}
				<main
					id="main-content"
					className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">
					<div className="mx-auto w-full max-w-7xl">
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
}
