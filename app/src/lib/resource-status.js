// Derive a list announcement without reading raw request errors.
export function getResourceListStatus(query, resource, visibleCount) {
	if (Array.isArray(query.data)) {
		const cached = query.isError ? " (cached)" : "";

		return {
			message: `Showing ${visibleCount} of ${query.data.length} ${resource}${cached}`,
			visible: true,
		};
	}

	if (query.isPending) {
		return {
			message:
				query.fetchStatus === "paused"
					? `Waiting for a connection to load ${resource}...`
					: `Loading ${resource}...`,

			visible: false,
		};
	}

	// Blocking errors are announced by the existing error component.
	return {
		message: "",
		visible: false,
	};
}

// Derive the independent status of supporting resource data.
export function getResourceDependencyStatus(query, label, enabled = true) {
	if (!enabled || query.isError) {
		return {
			message: "",
			visible: false,
		};
	}

	if (query.isPending) {
		return {
			message:
				query.fetchStatus === "paused"
					? `Waiting for a connection to load ${label}...`
					: `Loading ${label}...`,

			visible: true,
		};
	}

	return {
		message: Array.isArray(query.data) ? `Loaded ${label}.` : "",

		visible: false,
	};
}
