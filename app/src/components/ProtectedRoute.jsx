import { Navigate, Outlet, useLocation } from "react-router";

import { toast } from "sonner";

import { useSession } from "@/features/auth/use-session";
import { logout } from "@/features/auth/auth-actions";

import { Button } from "@/components/ui/button";

import PageLoader from "./PageLoader";

// Allow only authenticated and verified application users.
export default function ProtectedRoute() {
	const { user, firebaseUid, isLoading, error, retrySession } = useSession();

	const location = useLocation();

	// Wait for authentication and profile initialization.
	if (isLoading) return <PageLoader />;

	// Fail closed when the profile cannot be verified.
	if (error) {
		return (
			<div className="grid min-h-svh place-items-center p-6">
				<div className="max-w-sm space-y-4 text-center">
					<h1 className="text-xl font-semibold">
						Unable to load your account
					</h1>

					<p className="text-sm text-muted-foreground">
						Try again or sign in with your account.
					</p>

					<div className="flex justify-center gap-2">
						<Button
							variant="outline"
							onClick={() => void retrySession()}>
							Try again
						</Button>

						<Button
							onClick={() =>
								void logout().catch(() =>
									toast.error(
										"Could not sign out. Please try again.",
									),
								)
							}>
							Sign out
						</Button>
					</div>
				</div>
			</div>
		);
	}

	// Redirect unauthenticated visitors to the login page.
	if (!user) {
		return (
			<Navigate
				to="/login"
				replace
				state={{ from: location }}
			/>
		);
	}

	// Reset private page state when switching identities.
	return <Outlet key={firebaseUid} />;
}
