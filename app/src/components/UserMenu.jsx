import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuLabel,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { CaretDownIcon } from "@phosphor-icons/react";

// Reusable authenticated user profile menu
export default function UserMenu({ user }) {
	// Resolve the user's display name
	const displayName = user.name?.trim() || "PlanBoard user";

	// Generate initials for the profile avatar
	const initials = displayName
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	return (
		<DropdownMenu>
			{/* User profile menu trigger */}
			<DropdownMenuTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					className="h-11 gap-2 px-2"
					aria-label="Open account menu">
					{/* Display the profile photo or initials */}
					<Avatar className="size-8">
						<AvatarImage
							src={user.avatarUrl || undefined}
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
					<CaretDownIcon
						aria-hidden="true"
						className="size-4 text-muted-foreground"
					/>
				</Button>
			</DropdownMenuTrigger>
			{/* User account information */}
			<DropdownMenuContent
				align="end"
				sideOffset={8}
				className="w-64">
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
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
