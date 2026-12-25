import { Link } from "react-router";
import { ArrowLeftIcon } from "@phosphor-icons/react";

import { useSession } from "@/features/auth/use-session";

import { Button } from "@/components/ui/button";
import PageLoader from "@/components/PageLoader";

import ProfileCard from "./ProfileCard";
import SecurityCard from "./SecurityCard";
import DangerZoneCard from "./DangerZoneCard";

// Main account settings view
export default function SettingsView() {
	// Retrieve the authenticated user
	const { user, isLoading } = useSession();

	// Display a loading state while resolving the session
	if (isLoading) return <PageLoader />;

	// Prevent rendering profile data without an active user
	if (!user) return null;

	return (
		<section className="mx-auto w-full max-w-3xl space-y-6">
			{/* Navigate back to the dashboard */}
			<Button
				asChild
				variant="ghost"
				className="w-fit gap-2 text-muted-foreground">
				<Link to="/">
					<ArrowLeftIcon
						aria-hidden="true"
						className="size-4"
					/>
					Back to dashboard
				</Link>
			</Button>

			{/* Settings page heading */}
			<div className="space-y-1">
				<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
					Account Settings
				</h1>

				<p className="text-sm text-muted-foreground">
					Manage your account information and preferences.
				</p>
			</div>

			{/* Authenticated user profile */}
			<ProfileCard user={user} />

			{/* Account authentication and security settings */}
			<SecurityCard />

			{/* Permanent account actions */}
			<DangerZoneCard user={user} />
		</section>
	);
}
