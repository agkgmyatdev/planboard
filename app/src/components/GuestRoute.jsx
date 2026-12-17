import { useSession } from "@/features/auth/use-session";
import PageLoader from "./PageLoader";
import { Navigate, Outlet, useLocation } from "react-router";

// Login and register pages are only for people who are not logged in
export default function GuestRoute() {
	const { user, isLoading } = useSession();
    const location = useLocation();

	if (isLoading) return <PageLoader />;

	if (user) {
		// ProtectedRoute saved the page the user first tried to open
        const from = location.state?.from;
        const target = from ? `${from.pathname}${from.search}` : "/"

        return <Navigate to={target} replace />
	}
		
	return <Outlet />;
}
