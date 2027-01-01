import { Navigate, Outlet, useLocation } from "react-router";

import {
	ArrowClockwiseIcon,
	ShieldWarningIcon,
	SignOutIcon,
} from "@phosphor-icons/react";

import { toast } from "sonner";

import { useRouteAccess } from "@/features/auth/use-route-access";
import { logout } from "@/features/auth/auth-actions";

import { Button } from "@/components/ui/button";

import PageLoader from "./PageLoader";
import ErrorScreen from "./ErrorScreen";

// Allow only authenticated and verified application users.
export default function ProtectedRoute() {
	const { session, access } = useRouteAccess();

	const { sessionId, retrySession } = session;

	const location = useLocation();

	// Wait for authentication and profile initialization.
	if (access === "loading") {
		return <PageLoader />;
	}

	// Fail closed when the profile cannot be verified.
	if (access === "error") {
		return (
			<ErrorScreen
				icon={ShieldWarningIcon}
				title="Unable to load your account"
				description="Try again or sign in with your account.">
				{/* Retry loading the authenticated profile. */}
				<Button
					type="button"
					variant="outline"
					onClick={() => void retrySession()}>
					<ArrowClockwiseIcon
						className="size-4 shrink-0"
						aria-hidden="true"
					/>
					Try again
				</Button>

				{/* Allow the user to exit the failed session. */}
				<Button
					type="button"
					onClick={() =>
						void logout().catch(() =>
							toast.error(
								"Could not sign out. Please try again.",
							),
						)
					}>
					<SignOutIcon
						className="size-4 shrink-0"
						aria-hidden="true"
					/>
					Sign out
				</Button>
			</ErrorScreen>
		);
	}

	// Redirect unauthenticated visitors to the login page.
	if (access !== "authenticated") {
		return (
			<Navigate
				to="/login"
				replace
				state={{
					from: {
						pathname: location.pathname,
						search: location.search,
					},
				}}
			/>
		);
	}

	// Reset private page state whenever the session changes.
	return <Outlet key={sessionId} />;
}
