import { useSession } from "@/features/auth/use-session";
import PageLoader from "@/components/PageLoader";
import ProfileCard from "./ProfileCard";
import SecurityCard from "./SecurityCard";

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
		</section>
  );
}