import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// Data stays fresh for 30 seconds, so quick page changes do not refetch
			staleTime: 30_000,
			// A failed request is shown to the user instead of silently retried
			retry: false,
		},
	},
});