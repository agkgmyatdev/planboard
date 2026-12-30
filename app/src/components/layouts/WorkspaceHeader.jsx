import { Link } from "react-router";

import BrandIcon from "../BrandIcon";
import UserMenu from "../UserMenu";

import MobileNav from "./MobileNav";

// Shared responsive workspace header.
export default function WorkspaceHeader({
	user,
	pageTitle,
	onNavigateComplete,
}) {
	return (
		<header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:px-4 md:gap-3 md:px-6">
			{/* Responsive navigation and page information. */}
			<div className="flex min-w-0 flex-1 items-center gap-2">
				{/* Mobile navigation trigger. */}
				<MobileNav onNavigateComplete={onNavigateComplete} />

				{/* Existing PlanBoard branding on mobile. */}
				<Link
					to="/"
					aria-label="PlanBoard dashboard"
					className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden">
					<BrandIcon className="size-7" />

					<span className="truncate text-base font-semibold tracking-tight">
						PlanBoard
					</span>
				</Link>

				{/* Display the current page on desktop and tablet. */}
				<span className="hidden min-w-0 truncate text-sm font-semibold md:block">
					{pageTitle}
				</span>
			</div>

			{/* Authenticated user account menu. */}
			<div className="ml-auto flex shrink-0 items-center">
				<UserMenu user={user} />
			</div>
		</header>
	);
}
