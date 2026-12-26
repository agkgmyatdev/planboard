// Allow only existing private workspace routes as return destinations.
const privatePaths = new Set(["/", "/projects", "/tasks", "/settings"]);

// Resolve a safe post-login destination from navigation state.
export function resolveReturnTo(from) {
	if (!privatePaths.has(from?.pathname)) {
		return "/";
	}

	const search = from.search ?? "";

	// Preserve encoded query parameters without accepting ambiguous URLs.
	if (
		typeof search !== "string" ||
		(search !== "" && !search.startsWith("?")) ||
		/[\s\\#]/.test(search)
	) {
		return "/";
	}

	return `${from.pathname}${search}`;
}

// Resolve route access using the current authentication generation.
export function getRouteAccess(session, currentUser, sessionManager) {
	if (session.isAuthReady !== true || session.isLoading !== false) {
		return "loading";
	}

	if (session.error) {
		return "error";
	}

	if (session.user == null) {
		return "guest";
	}

	// Never render private pages for malformed or obsolete sessions.
	if (
		typeof session.user.id !== "string" ||
		!session.user.id ||
		!sessionManager.isActive(
			{
				uid: session.firebaseUid,
				sessionId: session.sessionId,
			},
			currentUser,
		)
	) {
		return "error";
	}

	return "authenticated";
}
