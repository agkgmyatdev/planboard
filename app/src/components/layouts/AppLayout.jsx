import { Outlet, useLocation } from "react-router";

import { useSession } from "@/features/auth/use-session";

import BrandIcon from "../BrandIcon";
import ThemeSwitcher from "../ThemeSwitcher";
import UserMenu from "../UserMenu";
import LogoutButton from "../LogoutButton";

import SidebarNav from "./SidebarNav";
import MobileNav from "./MobileNav";
import { navItems } from "./nav-items";

// Shared authenticated application layout
export default function AppLayout() {
	// Retrieve the authenticated user
	const { user } = useSession();

	// Read the current route
	const { pathname } = useLocation();

	// Match the current route to its navigation label
	const pageTitle =
		navItems.find((item) => item.to === pathname)?.label ?? "Workspace";

	return (
		<div className="min-h-svh md:grid md:grid-cols-[4.5rem_1fr] lg:grid-cols-[16rem_1fr]">
			{/* Desktop and tablet sidebar */}
			<aside className="hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-svh md:flex-col">
				{/* Application branding */}
				<div className="flex h-16 shrink-0 items-center justify-center gap-3 border-b px-4 lg:justify-start">
					<BrandIcon className="size-9" />

					<span className="sr-only text-lg font-semibold tracking-tight lg:not-sr-only">
						PlanBoard
					</span>
				</div>

				{/* Sidebar navigation */}
				<SidebarNav compact />
			</aside>

			{/* Main application container */}
			<div className="flex min-w-0 flex-col">
				{/* Sticky application header */}
				<header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur-sm md:px-6 lg:px-8">
					{/* Mobile navigation trigger */}
					<MobileNav />

					{/* Mobile application branding */}
					<div className="flex min-w-0 items-center gap-2 md:hidden">
						<BrandIcon className="size-8" />

						<span className="truncate font-semibold tracking-tight">
							PlanBoard
						</span>
					</div>

					{/* Current page title */}
					<span className="hidden text-sm font-semibold md:inline">
						{pageTitle}
					</span>

					{/* Authenticated user actions */}
					<div className="ml-auto flex shrink-0 items-center gap-2">
						{/* Application theme preferences */}
						<ThemeSwitcher />

						{/* Authenticated user profile menu */}
						<UserMenu user={user} />

						{/* Logout action */}
						<LogoutButton />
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
