import { Navigate, Outlet, useLocation } from "react-router";

import { useSession } from "@/features/auth/use-session";

import PageLoader from "./PageLoader";

// Restrict authentication pages to unauthenticated application users.
export default function GuestRoute() {
	const { user, isAuthReady } = useSession();

	const location = useLocation();

	// Wait for Firebase initialization.
	// Keep authentication forms mounted during profile synchronization.
	if (!isAuthReady) return <PageLoader />;

	// Redirect authenticated users away from authentication pages.
	if (user) {
		const from = location.state?.from;

		const target = from ? `${from.pathname}${from.search}` : "/";

		return (
			<Navigate
				to={target}
				replace
			/>
		);
	}

	return <Outlet />;
}
