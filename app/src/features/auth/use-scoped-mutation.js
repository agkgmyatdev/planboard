import { useMutation } from "@tanstack/react-query";

import { auth } from "@/lib/firebase";

import { useSession } from "./use-session";
import { isActiveScope } from "./session-scope";

// Guard callbacks supplied by the calling component.
function scopedCallbacks(options) {
	if (!options) return undefined;

	return {
		onSuccess: (data, variables, ...rest) => {
			if (isActiveScope(auth.currentUser, variables.uid)) {
				return options.onSuccess?.(data, variables.input, ...rest);
			}
		},

		onError: (error, variables, ...rest) => {
			if (isActiveScope(auth.currentUser, variables.uid)) {
				return options.onError?.(error, variables.input, ...rest);
			}
		},

		onSettled: (data, error, variables, ...rest) => {
			if (isActiveScope(auth.currentUser, variables.uid)) {
				return options.onSettled?.(
					data,
					error,
					variables.input,
					...rest,
				);
			}
		},
	};
}

// Capture a UID at submission time without caching Firebase user objects.
export function useScopedMutation({ mutationFn, onSuccess, onError }) {
	const { user, firebaseUid } = useSession();

	const uid = user ? firebaseUid : null;

	const mutation = useMutation({
		retry: false,

		networkMode: "always",

		// Execute with the UID captured when the action was submitted.
		mutationFn: ({ uid, input }) => mutationFn(input, uid),

		// Apply successful results only to the active identity.
		onSuccess: (data, variables) => {
			if (!isActiveScope(auth.currentUser, variables.uid)) {
				return;
			}

			return onSuccess?.(data, variables.input, variables.uid);
		},

		// Ignore errors belonging to an outdated identity.
		onError: (error, variables) => {
			if (!isActiveScope(auth.currentUser, variables.uid)) {
				return;
			}

			return onError?.(error, variables.input, variables.uid);
		},
	});

	// Preserve existing forms and dialog mutation interfaces.
	return {
		...mutation,

		variables: mutation.variables?.input,

		mutate: (input, options) =>
			mutation.mutate({ uid, input }, scopedCallbacks(options)),

		mutateAsync: (input, options) =>
			mutation.mutateAsync({ uid, input }, scopedCallbacks(options)),
	};
}
