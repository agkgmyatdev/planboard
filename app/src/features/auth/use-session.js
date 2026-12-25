import { useContext } from "react";

import { AuthContext } from "./auth-context";

// Read the shared authentication state from the provider.
export function useSession() {
	const session = useContext(AuthContext);

	// Require the hook to be used inside AuthProvider.
	if (!session) {
		throw new Error("useSession must be used within AuthProvider.");
	}

	return session;
}
