import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ListIcon } from "@phosphor-icons/react";

import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "../ui/sheet";

import { Button } from "../ui/button";

import BrandIcon from "../BrandIcon";
import SidebarNav from "./SidebarNav";

// Responsive mobile navigation drawer.
export default function MobileNav({ onNavigateComplete }) {
	// Read the current route.
	const { pathname } = useLocation();

	// Remember the route where the drawer was opened.
	const [openedPath, setOpenedPath] = useState(null);

	// Track the latest committed route for focus restoration.
	const pathnameRef = useRef(pathname);

	useLayoutEffect(() => {
		pathnameRef.current = pathname;
	}, [pathname]);

	// Close the drawer when navigation reaches a different page.
	const open = openedPath === pathname;

	// Manage navigation drawer visibility.
	function handleOpenChange(nextOpen) {
		setOpenedPath(nextOpen ? pathname : null);
	}

	// Handle navigation without interfering with modified clicks.
	function handleNavigate(event) {
		if (
			event.defaultPrevented ||
			event.button !== 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		) {
			return;
		}

		const destination = new URL(event.currentTarget.href);

		// Close immediately when selecting the current page.
		if (destination.pathname === pathname) {
			setOpenedPath(null);
		}

		// Other destinations close the drawer after navigation commits.
	}

	// Restore focus according to how the drawer was dismissed.
	function handleCloseAutoFocus(event) {
		const navigated =
			openedPath !== null && openedPath !== pathnameRef.current;

		// Preserve default focus restoration for ordinary dismissal.
		if (!navigated) return;

		// Prevent focus from returning to the mobile menu trigger.
		event.preventDefault();

		// Clear the previous drawer state.
		setOpenedPath(null);

		// Move focus to the destination page.
		onNavigateComplete?.();
	}

	return (
		<Sheet
			open={open}
			onOpenChange={handleOpenChange}>
			{/* Mobile menu trigger. */}
			<SheetTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="size-11 shrink-0 rounded-lg md:hidden"
					aria-label="Open menu">
					<ListIcon
						aria-hidden="true"
						className="size-5"
					/>
				</Button>
			</SheetTrigger>

			{/* Compact mobile navigation drawer. */}
			<SheetContent
				side="left"
				onCloseAutoFocus={handleCloseAutoFocus}
				className="gap-0 overflow-y-auto overscroll-contain border-sidebar-border bg-sidebar p-0 text-sidebar-foreground shadow-none data-[side=left]:w-72 max-w-[85vw] data-[side=left]:sm:max-w-[85vw]">
				{/* Compact mobile sidebar header. */}
				<SheetHeader className="shrink-0 gap-1 border-b border-sidebar-border px-3 py-3 pr-14">
					{/* Navigate to the dashboard. */}
					<SheetTitle className="text-lg font-semibold tracking-tight">
						<Link
							to="/"
							aria-label="PlanBoard dashboard"
							onClick={handleNavigate}
							className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
							{/* Display the existing PlanBoard logo. */}
							<BrandIcon className="size-8" />

							<span className="min-w-0 truncate">PlanBoard</span>
						</Link>
					</SheetTitle>

					{/* Accessible navigation description. */}
					<SheetDescription className="sr-only">
						Main navigation
					</SheetDescription>
				</SheetHeader>

				{/* Render shared workspace navigation links. */}
				<SidebarNav onNavigate={handleNavigate} />
			</SheetContent>
		</Sheet>
	);
}
