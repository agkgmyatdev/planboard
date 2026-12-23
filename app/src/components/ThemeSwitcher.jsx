import { useTheme } from "next-themes";

import { SunIcon, MoonIcon, MonitorIcon } from "@phosphor-icons/react";

import { Button } from "./ui/button";

import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
} from "./ui/dropdown-menu";

// Reusable application theme switcher
export default function ThemeSwitcher() {
	// Read and update the user's theme preference
	const { theme, setTheme } = useTheme();

	return (
		<DropdownMenu>
			{/* Theme switcher trigger */}
			<DropdownMenuTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="size-11"
					aria-label="Change theme">
					{/* Display sun icon in light mode */}
					<SunIcon
						aria-hidden="true"
						className="size-5 dark:hidden"
					/>

					{/* Display moon icon in dark mode */}
					<MoonIcon
						aria-hidden="true"
						className="hidden size-5 dark:block"
					/>
				</Button>
			</DropdownMenuTrigger>

			{/* Theme preference options */}
			<DropdownMenuContent
				align="end"
				className="w-44">
				<DropdownMenuLabel>Appearance</DropdownMenuLabel>

				<DropdownMenuSeparator />

				{/* Synchronize the selected theme */}
				<DropdownMenuRadioGroup
					value={theme ?? "light"}
					onValueChange={setTheme}>
					{/* Light theme */}
					<DropdownMenuRadioItem value="light">
						<SunIcon aria-hidden="true" />
						Light
					</DropdownMenuRadioItem>

					{/* Dark theme */}
					<DropdownMenuRadioItem value="dark">
						<MoonIcon aria-hidden="true" />
						Dark
					</DropdownMenuRadioItem>

					{/* Follow the operating system preference */}
					<DropdownMenuRadioItem value="system">
						<MonitorIcon aria-hidden="true" />
						System
					</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
