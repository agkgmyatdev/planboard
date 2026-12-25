// Coordinate public authentication operations without caching credentials.
export function createAuthOperationGate() {
	let pending = null;

	const listeners = new Set();

	// Read the current operation name.
	function getSnapshot() {
		return pending;
	}

	// Subscribe to operation state changes.
	function subscribe(listener) {
		listeners.add(listener);

		return () => listeners.delete(listener);
	}

	// Notify subscribed components.
	function notify() {
		for (const listener of listeners) {
			listener();
		}
	}

	// Execute one authentication operation at a time.
	async function run(name, action) {
		// Prevent overlapping operations.
		if (pending !== null) return false;

		pending = name;

		notify();

		try {
			// Execute directly without a mutation cache.
			await action();

			return true;
		} finally {
			// Always release the operation lock.
			pending = null;

			notify();
		}
	}

	return {
		getSnapshot,
		subscribe,
		run,
	};
}

// Share one operation gate across public authentication pages.
export const authOperation = createAuthOperationGate();
