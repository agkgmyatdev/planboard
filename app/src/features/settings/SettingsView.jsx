import { useSession } from "@/features/auth/use-session";

import PageLoader from "@/components/PageLoader";

import SettingsHeader from "./SettingsHeader";
import ProfileCard from "./ProfileCard";
import SecurityCard from "./SecurityCard";
import DangerZoneCard from "./DangerZoneCard";

// Display the authenticated account settings workspace.
export default function SettingsView() {
	// Resolve the authenticated account and session generation.
	const { user, isLoading, firebaseUid, sessionId } = useSession();

	// Display loading inside the existing workspace.
	if (isLoading) {
		return <PageLoader fullScreen={false} />;
	}

	// Prevent rendering private settings without an active user.
	if (!user) return null;

	return (
		<section className="@container mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-5 sm:gap-6">
			{/* Display the compact settings heading. */}
			<SettingsHeader />

			{/* Display account settings sections. */}
			<div className="flex min-w-0 flex-col gap-4">
				{/* Display the authenticated user profile. */}
				<ProfileCard
					key={user.id}
					user={user}
				/>

				{/* Reset security forms when the session changes. */}
				<SecurityCard key={`${firebaseUid}:${sessionId}`} />

				{/* Display irreversible account actions separately. */}
				<DangerZoneCard user={user} />
			</div>
		</section>
	);
}
