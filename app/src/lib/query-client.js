import { onlineManager, QueryClient } from "@tanstack/react-query";

import { isApiError } from "./api/api-error.js";

// Retry transient read failures at most once.
function shouldRetryQuery(failureCount, error) {
	if (failureCount >= 1 || !onlineManager.isOnline()) {
		return false;
	}

	// Never retry unknown errors, authentication failures or rate limits.
	return isApiError(error) && [0, 502, 503, 504].includes(error.status);
}

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// Keep data fresh for quick navigation.
			staleTime: 30_000,

			// Let the request settle instead of pausing indefinitely offline.
			networkMode: "always",

			// Retry only eligible read errors.
			retry: shouldRetryQuery,

			// Wait briefly to avoid retry bursts.
			retryDelay: 1500,

			// Refresh active stale queries after reconnection.
			refetchOnReconnect: true,
		},

		mutations: {
			// Never automatically replay writes.
			retry: false,

			// Do not queue writes for later reconnection.
			networkMode: "always",
		},
	},
});
