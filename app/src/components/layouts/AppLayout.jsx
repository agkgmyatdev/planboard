import { useSession } from "@/features/auth/use-session";
import SidebarNav from "./SidebarNav";
import { navItems } from "./nav-items";
import MobileNav from "./MobileNav";
import LogoutButton from "../LogoutButton";
import { Outlet, useLocation } from "react-router";
import { SquaresFourIcon } from "@phosphor-icons/react";

export default function AppLayout() {
	const { user } = useSession();

	// Read the current route
	const { pathname } = useLocation();

	// Match the current route to its navigation label
	const pageTitle =
		navItems.find((item) => item.to === pathname)?.label ?? "Workspace";

	// Generate initials from the authenticated user's name
	const initials = user.name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	return (
		<div className="min-h-svh md:grid md:grid-cols-[4.5rem_1fr] lg:grid-cols-[16rem_1fr]">
			{/* Desktop and tablet sidebar */}
			<aside className="hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-svh md:flex-col">
				{/* Application branding */}
				<div className="flex h-16 shrink-0 items-center justify-center gap-3 border-b px-4 lg:justify-start">
					<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
						<SquaresFourIcon
							weight="bold"
							className="size-5"
							aria-hidden="true"
						/>
					</div>
					<span className="hidden text-lg font-semibold tracking-tight lg:inline">
						PlanBoard
					</span>
				</div>
				<SidebarNav compact />
			</aside>

			<div className="flex min-w-0 flex-col">
				{/* Sticky application header */}
				<header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur-sm md:px-6 lg:px-8">
					<MobileNav />
					<span className="font-semibold md:hidden">PlanBoard</span>

					<span className="hidden text-sm text-semibold md:inline">
						{pageTitle}
					</span>

					<div className="ml-auto flex items-center gap-2">
						{/* Decorative user initials avatar */}
						<div
							aria-hidden="true"
							className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground sm:flex">
							{initials}
						</div>
						<span className="hidden max-w-40 truncate text-sm font-medium sm:inline">
							{user.name}
						</span>
						<LogoutButton />
					</div>
				</header>

				{/* Responsive page content */}
				<main id="main-content" className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">
					<div className="mx-auto w-full max-w-7xl">
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
}
