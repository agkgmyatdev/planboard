import {
	FolderSimpleIcon,
	ListChecksIcon,
	SquaresFourIcon,
	SunIcon,
} from "@phosphor-icons/react";

// Shared application navigation configuration
export const navItems = [
	{
		to: "/",
		label: "Dashboard",
		icon: SquaresFourIcon,
	},
	{
		to: "/today",
		label: "Today",
		icon: SunIcon,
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