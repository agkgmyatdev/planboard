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

// Display and manage the authenticated user's profile
export default function ProfileCard({ user }) {
	// Resolve the user's display name
	const displayName = user.name?.trim() || "PlanBoard user";

	// Generate initials for the profile avatar
	const initials = displayName
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	return (
		<Card>
			{/* Profile section heading */}
			<CardHeader>
				<CardTitle as="h2">Profile</CardTitle>

				<CardDescription>
					Manage your personal account information.
				</CardDescription>
			</CardHeader>

			{/* Profile information */}
			<CardContent className="gap-6">
				{/* Profile avatar and identity */}
				<div className="flex min-w-0 items-center gap-4">
					<Avatar className="size-16 shrink-0">
						<AvatarImage
							src={getSafeAvatarUrl(user.avatarUrl)}
							alt=""
							referrerPolicy="no-referrer"
						/>

						<AvatarFallback className="bg-muted text-lg font-semibold">
							{initials}
						</AvatarFallback>
					</Avatar>

					{/* Display the user's identity */}
					<div className="min-w-0 space-y-1">
						<p className="break-words font-semibold">
							{displayName}
						</p>

						<p className="break-all text-sm text-muted-foreground">
							{user.email}
						</p>
					</div>
				</div>

				{/* Editable profile information */}
				<div className="border-t pt-6">
					<ProfileForm
						key={user.id}
						user={user}
					/>
				</div>
			</CardContent>
		</Card>
	);
}
