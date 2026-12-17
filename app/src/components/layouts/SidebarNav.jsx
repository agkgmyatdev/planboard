import { FolderSimpleIcon, ListChecksIcon, SquaresFourIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils";
import { NavLink } from "react-router"

export const navItems = [
    {to: "/", label: "Dashboard", icon: SquaresFourIcon},
    {to: "/projects", label: "Projects", icon: FolderSimpleIcon},
    {to: "/tasks", label: "Tasks", icon: ListChecksIcon}
]

// compact: icons only on medium screens, icons and labels on large screens
export default function SidebarNav({ compact=false, onNavigate}) {
    return (
        <nav className="grid gap-1 p-2">
            {navItems.map((item) => (
                <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                        cn(
                            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                            compact && "justify-center lg:justify-start",
                            isActive
                                ? "bg-accent text-accent-foreground"
                                : "text-muted-foreground",
                        )
                    }>
                    <item.icon
                        className="size-4 shrink-0"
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