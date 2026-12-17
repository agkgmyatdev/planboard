import { useQuery } from "@tanstack/react-query";
import { fetchSession, SESSION_KEY } from "./session";

export function useSession() {
    const query = useQuery({
		queryKey: SESSION_KEY,
		queryFn: fetchSession,
		// The session only changes on login/logout, so never refetch it on its own
		staleTime: Infinity,
	});
    return {
		user: query.data ?? null,
		// True only during the very first check
		isLoading: query.isPending,
	};
}