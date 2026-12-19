import { useState } from "react";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "../ui/sheet";
import { Button } from "../ui/button";
import { ListIcon } from "@phosphor-icons/react";
import SidebarNav from "./SidebarNav";

export default function MobileNav() {
	const [open, setOpen] = useState(false);

	return (
		<Sheet
			open={open}
			onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="size-11 md:hidden"
					aria-label="Open menu">
					<ListIcon aria-hidden="true" />
				</Button>
			</SheetTrigger>
			<SheetContent
				side="left"
				className="w-72 max-w-[85vw] border-sidebar-border bg-sidebar text-sidebar-foreground p-0">
				<SheetHeader className="border-b border-sidebar-border px-5 py-5">
					<SheetTitle>PlanBoard</SheetTitle>
					<SheetDescription className="sr-only">
						Main navigation
					</SheetDescription>
				</SheetHeader>
				<SidebarNav onNavigate={() => setOpen(false)} />
			</SheetContent>
		</Sheet>
	);
}
