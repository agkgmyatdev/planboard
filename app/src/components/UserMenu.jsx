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
	UserIcon,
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

// Supported application appearance options.
const appearanceOptions = [
	{
		value: "light",
		label: "Light",
		icon: SunIcon,
	},
	{
		value: "dark",
		label: "Dark",
		icon: MoonIcon,
	},
	{
		value: "system",
		label: "System",
		icon: MonitorIcon,
	},
];

// Reusable authenticated user profile menu.
export default function UserMenu({ user }) {
	// Read and update the user's theme preference.
	const { theme, setTheme } = useTheme();

	// Coordinate authentication operations.
	const operation = useAuthOperation();

	// Resolve the user's display name.
	const displayName = user.name?.trim() || "PlanBoard user";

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
			{/* Compact user profile menu trigger. */}
			<DropdownMenuTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					className="h-11 gap-2 rounded-lg px-2"
					aria-label={`${displayName}, open account menu`}>
					{/* Decorative profile photo or fallback icon. */}
					<Avatar
						className="size-8 shrink-0"
						aria-hidden="true">
						<AvatarImage
							src={getSafeAvatarUrl(user.avatarUrl)}
							alt=""
							referrerPolicy="no-referrer"
						/>

						<AvatarFallback className="bg-muted">
							<UserIcon
								weight="bold"
								className="size-4 text-muted-foreground"
								aria-hidden="true"
							/>
						</AvatarFallback>
					</Avatar>

					{/* Display the username on larger screens. */}
					<span className="hidden max-w-40 truncate font-medium lg:inline">
						{displayName}
					</span>

					{/* Decorative dropdown menu indicator. */}
					<CaretDownIcon
						aria-hidden="true"
						className="size-4 text-muted-foreground"
					/>
				</Button>
			</DropdownMenuTrigger>

			{/* Solid theme-aware user profile dropdown. */}
			<DropdownMenuContent
				align="end"
				sideOffset={6}
				collisionPadding={12}
				className="w-64 min-w-0 max-w-[var(--radix-dropdown-menu-content-available-width)] rounded-lg border border-border bg-popover p-1 shadow-sm ring-0 before:hidden">
				{/* Authenticated user information. */}
				<DropdownMenuLabel className="font-normal">
					<div className="flex min-w-0 flex-col gap-1 px-1 py-2">
						<p className="truncate text-sm font-semibold text-foreground">
							{displayName}
						</p>

						<p className="truncate text-xs text-muted-foreground">
							{user.email}
						</p>
					</div>
				</DropdownMenuLabel>

				<DropdownMenuSeparator />

				{/* Navigate to account settings. */}
				<DropdownMenuItem
					asChild
					className="min-h-10 rounded-md">
					<Link to="/settings">
						<GearSixIcon aria-hidden="true" />
						Account Settings
					</Link>
				</DropdownMenuItem>

				<DropdownMenuSeparator />

				{/* Application appearance settings. */}
				<DropdownMenuLabel>Appearance</DropdownMenuLabel>

				{/* Render the available theme preferences. */}
				<DropdownMenuRadioGroup
					aria-label="Appearance"
					value={theme ?? "light"}
					onValueChange={setTheme}>
					{appearanceOptions.map((option) => (
						<DropdownMenuRadioItem
							key={option.value}
							value={option.value}
							className="min-h-10 rounded-md">
							<option.icon aria-hidden="true" />

							{option.label}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>

				<DropdownMenuSeparator />

				{/* Sign out from the authenticated account. */}
				<DropdownMenuItem
					className="min-h-10 rounded-md"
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
