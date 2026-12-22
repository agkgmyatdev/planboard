import {
	FolderSimpleIcon,
	ListChecksIcon,
	SquaresFourIcon,
} from "@phosphor-icons/react";

// Shared application navigation configuration
export const navItems = [
    {
        to: "/",
        label: "Dashboard",
        icon: SquaresFourIcon,
    },
    {
        to: "/projects",
        label: "Projects",
        icon: FolderSimpleIcon,
    },
    {
        to: "/tasks",
        label: "Tasks",
        icon: ListChecksIcon,
    },
];