import { NavLink } from "react-router";

import { cn } from "@/lib/utils";

import { navItems } from "./nav-items";

// Shared desktop and mobile sidebar navigation.
export default function SidebarNav({ compact = false, onNavigate }) {
	return (
		<nav
			aria-label="Main navigation"
			className={cn("p-3", compact && "px-2.5 lg:px-3")}>
			{/* Group navigation links into a semantic list. */}
			<ul className="grid list-none gap-1">
				{navItems.map((item) => (
					<li key={item.to}>
						<NavLink
							to={item.to}
							end={item.to === "/"}
							onClick={onNavigate}
							title={compact ? item.label : undefined}
							className={({ isActive }) =>
								cn(
									// Shared navigation item styling.
									"flex min-h-11 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",

									// Accessible keyboard focus.
									"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring",

									// Responsive compact navigation.
									compact &&
										"justify-center px-0 lg:min-h-10 lg:justify-start lg:px-3",

									// Theme-aware navigation states.
									isActive
										? "bg-sidebar-primary text-sidebar-primary-foreground"
										: "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
								)
							}>
							{/* Hide decorative icons from assistive technology. */}
							<item.icon
								className="size-5 shrink-0"
								aria-hidden="true"
							/>

							{/* Preserve accessible labels on compact screens. */}
							<span
								className={cn(
									compact && "sr-only lg:not-sr-only",
								)}>
								{item.label}
							</span>
						</NavLink>
					</li>
				))}
			</ul>
		</nav>
	);
}
