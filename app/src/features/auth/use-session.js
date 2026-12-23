import { useQuery } from "@tanstack/react-query";

import { fetchSession, SESSION_KEY } from "./session";

// Retrieve the current authenticated user session
export function useSession() {
	// Query and cache the authenticated user's profile
	const query = useQuery({
		queryKey: SESSION_KEY,
		queryFn: fetchSession,

		// Auth and profile mutations explicitly manage the session cache
		staleTime: Infinity,
	});

	return {
		// Return the authenticated user or null
		user: query.data ?? null,

		// Indicate whether the initial session check is pending
		isLoading: query.isPending,
	};
}
