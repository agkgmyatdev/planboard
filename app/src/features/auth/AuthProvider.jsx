import { useEffect, useMemo, useRef, useState } from "react";

import { onIdTokenChanged } from "firebase/auth";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { auth } from "@/lib/firebase";

import { AuthContext } from "./auth-context";
import { sessionOptions } from "./session";

import { clearPreviousSessionQueries } from "./session-cache";

// Synchronize Firebase authentication with the application profile.
export default function AuthProvider({ children }) {
	const queryClient = useQueryClient();

	// Undefined means Firebase authentication is initializing.
	const [identity, setIdentity] = useState(undefined);

	// Track the previously observed Firebase identity.
	const previousIdentity = useRef(undefined);

	useEffect(() => {
		// Observe sign-in, sign-out, cross-tab changes and token updates.
		return onIdTokenChanged(auth, (nextUser) => {
			// Ignore notifications superseded by a newer identity.
			if (auth.currentUser !== nextUser) return;

			const next = {
				user: nextUser,
				emailVerified: nextUser?.emailVerified === true,
			};

			const previous = previousIdentity.current;

			// Ordinary token refreshes must not clear application data.
			if (
				previous?.user === next.user &&
				previous?.emailVerified === next.emailVerified
			) {
				return;
			}

			// Store the latest observed authentication state.
			previousIdentity.current = next;

			// Remove obsolete query data before exposing the new identity.
			clearPreviousSessionQueries(
				queryClient,
				next.emailVerified ? nextUser.uid : null,
			);

			setIdentity(next);
		});
	}, [queryClient]);

	// Resolve the observed Firebase identity.
	const firebaseUser = identity?.user;

	const isAuthReady = identity !== undefined;

	const canLoadProfile = identity?.emailVerified === true;

	// Fetch only the profile associated with the observed identity.
	const profile = useQuery({
		...sessionOptions(firebaseUser),
		enabled: canLoadProfile,
	});

	// Never expose a private profile when verification fails.
	const user =
		canLoadProfile && !profile.isError ? (profile.data ?? null) : null;

	// Wait for Firebase initialization and profile loading.
	const isLoading = !isAuthReady || (canLoadProfile && profile.isPending);

	const error = canLoadProfile ? profile.error : null;

	const refetch = profile.refetch;

	const firebaseUid = firebaseUser?.uid ?? null;

	// Keep the shared context value stable between renders.
	const value = useMemo(
		() => ({
			firebaseUid,
			user,
			isAuthReady,
			isLoading,
			error,
			retrySession: refetch,
		}),
		[firebaseUid, user, isAuthReady, isLoading, error, refetch],
	);

	// Provide the shared authentication state using React 19 Context.
	return <AuthContext value={value}>{children}</AuthContext>;
}
