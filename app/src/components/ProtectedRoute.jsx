import { useSession } from "@/features/auth/use-session";
import { Navigate, Outlet, useLocation } from "react-router";
import PageLoader from "./PageLoader";

// Only logged-in users may see the routes nested inside
export default function ProtectedRoute() {
	const { user, isLoading } = useSession();
	const location = useLocation();

	if (isLoading) return <PageLoader />;

	if (!user) {
		return (
			// Remember where the user wanted to go, so login can send them back
			<Navigate
				to={"/login"}
				replace
				state={{ from: location }}
			/>
		);
	}
	return <Outlet />;
}
