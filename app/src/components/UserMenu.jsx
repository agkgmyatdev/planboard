import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Link } from "react-router";

import {
	CaretDownIcon,
	SunIcon,
	MoonIcon,
	MonitorIcon,
	SignOutIcon,
	GearSixIcon,
} from "@phosphor-icons/react";

import { logout } from "@/features/auth/auth-actions";
import { useAuthOperation } from "@/features/auth/use-auth-operation";

import { getSafeAvatarUrl } from "@/lib/safe-avatar-url";

import { Button } from "./ui/button";

import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";

import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuItem,
} from "./ui/dropdown-menu";

// Reusable authenticated user profile menu.
export default function UserMenu({ user }) {
	// Read and update the user's theme preference.
	const { theme, setTheme } = useTheme();

	// Coordinate authentication operations.
	const operation = useAuthOperation();

	// Resolve the user's display name.
	const displayName = user.name?.trim() || "PlanBoard user";

	// Generate initials for the profile avatar.
	const initials = displayName
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	// Serialize sign-out with other authentication operations.
	function handleLogout(event) {
		event.preventDefault();

		void operation.run("logout", logout, {
			onError: () => {
				toast.error("Unable to log out. Please try again.");
			},
		});
	}

	return (
		<DropdownMenu>
			{/* User profile menu trigger */}
			<DropdownMenuTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					className="h-11 gap-2 px-2"
					aria-label={`${displayName}, open account menu`}>
					{/* Display the profile photo or initials */}
					<Avatar className="size-8">
						<AvatarImage
							src={getSafeAvatarUrl(user.avatarUrl)}
							alt=""
							referrerPolicy="no-referrer"
						/>

						<AvatarFallback className="bg-muted text-xs font-semibold">
							{initials}
						</AvatarFallback>
					</Avatar>

					{/* Display the username on larger screens */}
					<span className="hidden max-w-40 truncate font-medium lg:inline">
						{displayName}
					</span>

					{/* Dropdown menu indicator */}
					<CaretDownIcon
						aria-hidden="true"
						className="size-4 text-muted-foreground"
					/>
				</Button>
			</DropdownMenuTrigger>

			{/* User profile dropdown */}
			<DropdownMenuContent
				align="end"
				sideOffset={8}
				className="w-64">
				{/* Authenticated user information */}
				<DropdownMenuLabel className="font-normal">
					<div className="flex flex-col gap-1 px-1 py-1.5">
						<p className="truncate text-sm font-semibold text-foreground">
							{displayName}
						</p>

						<p className="truncate text-xs text-muted-foreground">
							{user.email}
						</p>
					</div>
				</DropdownMenuLabel>

				<DropdownMenuSeparator />

				{/* Navigate to account settings */}
				<DropdownMenuItem asChild>
					<Link to="/settings">
						<GearSixIcon aria-hidden="true" />
						Account Settings
					</Link>
				</DropdownMenuItem>

				<DropdownMenuSeparator />

				{/* Application appearance settings */}
				<DropdownMenuLabel>Appearance</DropdownMenuLabel>

				{/* Synchronize the selected theme preference */}
				<DropdownMenuRadioGroup
					value={theme ?? "light"}
					onValueChange={setTheme}>
					{/* Light appearance */}
					<DropdownMenuRadioItem value="light">
						<SunIcon aria-hidden="true" />
						Light
					</DropdownMenuRadioItem>

					{/* Dark appearance */}
					<DropdownMenuRadioItem value="dark">
						<MoonIcon aria-hidden="true" />
						Dark
					</DropdownMenuRadioItem>

					{/* Follow the operating system appearance */}
					<DropdownMenuRadioItem value="system">
						<MonitorIcon aria-hidden="true" />
						System
					</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>

				<DropdownMenuSeparator />

				{/* Sign out from the authenticated account */}
				<DropdownMenuItem
					disabled={operation.isPending}
					onSelect={handleLogout}>
					<SignOutIcon aria-hidden="true" />

					{operation.pending === "logout"
						? "Logging out..."
						: "Log out"}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
