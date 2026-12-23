import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "@/lib/firebase";

// Read security information from Firebase Authentication
export function useAuthSecurity() {
	// Track the current authentication security information
	const [security, setSecurity] = useState(undefined);

	useEffect(() => {
		// Subscribe to Firebase authentication state changes
		const unsubscribe = onAuthStateChanged(auth, (user) => {
			// Clear security information when no user is authenticated
			if (!user) {
				setSecurity(null);
				return;
			}

			// Collect linked authentication provider identifiers
			const providers = user.providerData.map(
				(provider) => provider.providerId,
			);

			// Store only the security information required by the UI
			setSecurity({
				uid: user.uid,
				emailVerified: user.emailVerified,
				hasPassword: providers.includes("password"),
				hasGoogle: providers.includes("google.com"),
			});
		});

		// Remove the listener when the component unmounts
		return unsubscribe;
	}, []);

	// Expose the current account security information
	return security;
}
