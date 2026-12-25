import { useMutation } from "@tanstack/react-query";

import { auth } from "@/lib/firebase";

import { useSession } from "./use-session";
import { mutationSession } from "./mutation-session";

// Check whether a mutation belongs to the active session.
function isActive(scope) {
	return mutationSession.isActive(scope, auth.currentUser);
}

// Protect callbacks supplied by forms and dialogs.
function scopedCallbacks(options) {
	if (!options) return undefined;

	return {
		onSuccess: (data, variables, ...rest) => {
			if (isActive(variables.scope)) {
				return options.onSuccess?.(data, variables.input, ...rest);
			}
		},

		onError: (error, variables, ...rest) => {
			if (isActive(variables.scope)) {
				return options.onError?.(error, variables.input, ...rest);
			}
		},

		onSettled: (data, error, variables, ...rest) => {
			if (isActive(variables.scope)) {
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

// Execute private mutations within their original session.
export function useScopedMutation({ mutationFn, onSuccess, onError }) {
	const { user, firebaseUid, sessionId } = useSession();

	// Capture non-secret authentication scope values.
	const scope = {
		uid: user ? firebaseUid : null,

		sessionId: user ? sessionId : null,
	};

	const mutation = useMutation({
		mutationKey: ["private", scope.uid, scope.sessionId],

		// Never automatically retry failed write requests.
		retry: false,

		// Do not pause mutations until the network reconnects.
		networkMode: "always",

		// Remove unused mutation records.
		gcTime: 0,

		// Validate the captured session before executing.
		mutationFn: ({ scope, input }) => {
			mutationSession.require(scope, auth.currentUser);

			return mutationFn(input, scope);
		},

		// Ignore successful results from outdated sessions.
		onSuccess: (data, variables) => {
			if (!isActive(variables.scope)) return;

			return onSuccess?.(
				data,
				variables.input,
				variables.scope.uid,
				variables.scope,
			);
		},

		// Ignore errors from outdated sessions.
		onError: (error, variables) => {
			if (!isActive(variables.scope)) return;

			return onError?.(
				error,
				variables.input,
				variables.scope.uid,
				variables.scope,
			);
		},
	});

	// Preserve the existing forms and dialogs interface.
	return {
		...mutation,

		variables: mutation.variables?.input,

		mutate: (input, options) =>
			mutation.mutate({ scope, input }, scopedCallbacks(options)),

		mutateAsync: async (input, options) => {
			const result = await mutation.mutateAsync(
				{ scope, input },
				scopedCallbacks(options),
			);

			// Prevent stale successful results from reaching callers.
			mutationSession.require(scope, auth.currentUser);

			return result;
		},
	};
}
