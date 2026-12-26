import { Navigate, Outlet, useLocation } from "react-router";

import { useRouteAccess } from "@/features/auth/use-route-access";
import { resolveReturnTo } from "@/features/auth/route-policy";

import PageLoader from "./PageLoader";

// Restrict authentication pages to unauthenticated application users.
export default function GuestRoute() {
	const { session, access } = useRouteAccess();

	const location = useLocation();

	// Keep authentication forms mounted during profile synchronization.
	if (!session.isAuthReady) return <PageLoader />;

	// Redirect only after the active profile has been verified.
	if (access === "authenticated") {
		const target = resolveReturnTo(location.state?.from);

		return (
			<Navigate
				to={target}
				replace
			/>
		);
	}

	return <Outlet />;
}
