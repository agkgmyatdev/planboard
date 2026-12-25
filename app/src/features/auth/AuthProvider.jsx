import { useEffect, useMemo, useRef, useState } from "react";

import { onIdTokenChanged } from "firebase/auth";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { auth } from "@/lib/firebase";

import { AuthContext } from "./auth-context";
import { sessionOptions } from "./session";
import { clearPreviousSessionQueries } from "./session-cache";

import { mutationSession } from "./mutation-session";
import { clearPrivateMutations } from "./mutation-cache";

// Synchronize Firebase authentication with the application profile.
export default function AuthProvider({ children }) {
	const queryClient = useQueryClient();

	// Undefined means authentication is initializing.
	const [identity, setIdentity] = useState(undefined);

	// Track the previously observed Firebase identity.
	const previousIdentity = useRef(undefined);

	useEffect(() => {
		return onIdTokenChanged(auth, (nextUser) => {
			// Ignore notifications superseded by a newer identity.
			if (auth.currentUser !== nextUser) return;

			const next = {
				user: nextUser,
				emailVerified: nextUser?.emailVerified === true,
			};

			const previous = previousIdentity.current;

			// Ordinary token refreshes must not rotate the session.
			if (
				previous?.user === next.user &&
				previous?.emailVerified === next.emailVerified
			) {
				return;
			}

			// Assign a new authentication generation.
			next.sessionId = mutationSession.advance(nextUser);

			// Store the latest observed authentication state.
			previousIdentity.current = next;

			// Remove cached mutations from the previous session.
			clearPrivateMutations(queryClient);

			// Remove obsolete query data.
			clearPreviousSessionQueries(
				queryClient,
				next.emailVerified ? nextUser.uid : null,
			);

			// Expose the new authentication state.
			setIdentity(next);
		});
	}, [queryClient]);

	// Resolve the observed Firebase identity.
	const firebaseUser = identity?.user;

	const isAuthReady = identity !== undefined;

	const canLoadProfile = identity?.emailVerified === true;

	// Fetch the profile associated with the current identity.
	const profile = useQuery({
		...sessionOptions(firebaseUser),

		enabled: canLoadProfile,
	});

	// Never expose a private profile when verification fails.
	const user =
		canLoadProfile && !profile.isError ? (profile.data ?? null) : null;

	const isLoading = !isAuthReady || (canLoadProfile && profile.isPending);

	const error = canLoadProfile ? profile.error : null;

	const refetch = profile.refetch;

	const firebaseUid = firebaseUser?.uid ?? null;

	// Expose the authentication generation to private components.
	const sessionId = identity?.sessionId ?? null;

	// Keep the shared context value stable.
	const value = useMemo(
		() => ({
			firebaseUid,
			sessionId,
			user,
			isAuthReady,
			isLoading,
			error,
			retrySession: refetch,
		}),
		[firebaseUid, sessionId, user, isAuthReady, isLoading, error, refetch],
	);

	return <AuthContext value={value}>{children}</AuthContext>;
}
