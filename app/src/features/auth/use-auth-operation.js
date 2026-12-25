import { useEffect, useRef, useSyncExternalStore } from "react";

import { authOperation } from "./auth-operation";

// Execute authentication actions without retaining credentials in a cache.
export function useAuthOperation() {
	// Track the shared authentication operation.
	const pending = useSyncExternalStore(
		authOperation.subscribe,
		authOperation.getSnapshot,
	);

	// Track whether the calling component remains mounted.
	const mounted = useRef(false);

	useEffect(() => {
		mounted.current = true;

		return () => {
			mounted.current = false;
		};
	}, []);

	// Execute an authentication action with local UI callbacks.
	function run(name, action, options = {}) {
		return authOperation.run(name, async () => {
			try {
				// Execute the Firebase authentication action directly.
				await action();

				// Apply successful results only to mounted components.
				if (mounted.current) {
					options.onSuccess?.();
				}
			} catch (error) {
				// Display errors without storing raw credential errors.
				if (mounted.current) {
					options.onError?.(error);
				}
			} finally {
				// Clear sensitive form values after the operation.
				if (mounted.current) {
					options.onFinally?.();
				}
			}
		});
	}

	return {
		pending,

		isPending: pending !== null,

		run,
	};
}
