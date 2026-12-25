import { useState } from "react";
import { Link } from "react-router";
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
export default function MobileNav() {
	// Manage navigation drawer visibility.
	const [open, setOpen] = useState(false);

	return (
		<Sheet
			open={open}
			onOpenChange={setOpen}>
			{/* Mobile menu trigger */}
			<SheetTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="size-11 md:hidden"
					aria-label="Open menu">
					<ListIcon aria-hidden="true" />
				</Button>
			</SheetTrigger>

			{/* Mobile navigation drawer */}
			<SheetContent
				side="left"
				className="w-72 max-w-[85vw] border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
				{/* Mobile sidebar header */}
				<SheetHeader className="border-b border-sidebar-border px-5 py-4 pr-14">
					{/* Navigate to the dashboard and close the drawer */}
					<SheetTitle className="text-lg font-semibold tracking-tight">
						<Link
							to="/"
							aria-label="PlanBoard dashboard"
							onClick={() => setOpen(false)}
							className="flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
							<BrandIcon className="size-9" />

							<span>PlanBoard</span>
						</Link>
					</SheetTitle>

					{/* Accessible navigation description */}
					<SheetDescription className="sr-only">
						Main navigation
					</SheetDescription>
				</SheetHeader>

				{/* Close the drawer after navigation */}
				<SidebarNav onNavigate={() => setOpen(false)} />
			</SheetContent>
		</Sheet>
	);
}
