import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import { getSafeAvatarUrl } from "@/lib/safe-avatar-url";

import ProfileForm from "./ProfileForm";

// Display and manage the authenticated user's profile.
export default function ProfileCard({ user }) {
	// Resolve the user's display name.
	const displayName = user.name?.trim() || "PlanBoard user";

	// Generate initials for the profile avatar.
	const initials = displayName
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	// Resolve a trusted profile image URL.
	const avatarUrl = getSafeAvatarUrl(user.avatarUrl);

	return (
		<Card className="min-w-0 gap-4 rounded-lg border border-border bg-card py-4 shadow-none ring-0 sm:py-5">
			{/* Display the compact profile heading. */}
			<CardHeader className="min-w-0 gap-1 px-4 sm:px-5">
				<CardTitle
					as="h2"
					className="text-base font-semibold tracking-tight">
					Profile
				</CardTitle>

				<CardDescription className="text-sm leading-relaxed">
					Manage your personal account information.
				</CardDescription>
			</CardHeader>

			{/* Display profile information and editable fields. */}
			<CardContent className="min-w-0 gap-4 px-4 sm:px-5">
				{/* Display the user's account identity. */}
				<div className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-muted/40 p-3">
					{/* Display the profile image or fallback initials. */}
					<Avatar className="size-12 shrink-0">
						<AvatarImage
							src={avatarUrl}
							alt=""
							referrerPolicy="no-referrer"
						/>

						<AvatarFallback className="bg-muted text-base font-semibold text-foreground">
							{initials}
						</AvatarFallback>
					</Avatar>

					{/* Display the user's name and email address. */}
					<div className="min-w-0 flex-1 space-y-1">
						<p className="wrap-anywhere text-sm font-semibold text-foreground">
							{displayName}
						</p>

						<p className="wrap-anywhere text-xs leading-relaxed text-muted-foreground">
							{user.email}
						</p>
					</div>
				</div>

				{/* Display editable profile information. */}
				<div className="min-w-0 border-t border-border pt-4">
					<ProfileForm
						key={user.id}
						user={user}
					/>
				</div>
			</CardContent>
		</Card>
	);
}
