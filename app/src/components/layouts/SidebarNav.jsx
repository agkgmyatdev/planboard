import {
	FolderSimpleIcon,
	ListChecksIcon,
	SquaresFourIcon,
} from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { NavLink } from "react-router";

export const navItems = [
	{ to: "/", label: "Dashboard", icon: SquaresFourIcon },
	{ to: "/projects", label: "Projects", icon: FolderSimpleIcon },
	{ to: "/tasks", label: "Tasks", icon: ListChecksIcon },
];

// compact: icons only on medium screens, icons and labels on large screens
export default function SidebarNav({ compact = false, onNavigate }) {
	return (
		<nav
			aria-label="Main navigation"
			className="grid gap-1.5 p-3">
			{navItems.map((item) => (
				<NavLink
					key={item.to}
					to={item.to}
					end={item.to === "/"}
					onClick={onNavigate}
					className={({ isActive }) =>
						cn(
							"flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring",
							compact &&
								"justify-center px-0 lg:justify-start lg:px-3",
							isActive
								? "bg-sidebar-primary text-sidebar-primary-foreground"
								: "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
						)
					}>
					<item.icon
						className="size-5 shrink-0"
						aria-hidden="true"
					/>
					<span className={cn(compact && "sr-only lg:not-sr-only")}>
						{item.label}
					</span>
				</NavLink>
			))}
		</nav>
	);
}
