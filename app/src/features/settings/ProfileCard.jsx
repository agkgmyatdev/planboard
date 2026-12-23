import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

// Display the authenticated user's profile information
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
					<CardTitle>Profile</CardTitle>

					<CardDescription>
						Your personal account information.
					</CardDescription>
				</CardHeader>
				{/* Profile information */}
				<CardContent className="space-y-6">
					{/* Profile avatar and identity */}
					<div className="flex min-w-0 items-center gap-4">
						<Avatar className="size-16 shrink-0">
							<AvatarImage
								src={user.avatarUrl || undefined}
								alt=""
								referrerPolicy="no-referrer"
							/>

							<AvatarFallback className="bg-muted text-lg font-semibold">
								{initials}
							</AvatarFallback>
						</Avatar>

						<div className="min-w-0 space-y-1">
							<p className="truncate font-semibold">
								{displayName}
							</p>

							<p className="truncate text-sm text-muted-foreground">
								{user.email}
							</p>
						</div>
					</div>
					{/* Read-only account details */}
					<dl className="grid gap-5 border-t pt-6 sm:grid-cols-2">
						<div className="min-w-0 space-y-1">
							<dt className="text-sm text-muted-foreground">
								Full name
							</dt>

							<dd className="break-words text-sm font-medium">
								{displayName}
							</dd>
						</div>

						<div className="min-w-0 space-y-1">
							<dt className="text-sm text-muted-foreground">
								Email address
							</dt>

							<dd className="break-all text-sm font-medium">
								{user.email}
							</dd>
						</div>
					</dl>
				</CardContent>
			</Card>
		);
}