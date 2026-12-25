import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";
import { signOut } from "firebase/auth";

import { auth } from "@/lib/firebase";
import { isApiError } from "@/lib/api/api-error";

import {
	sessionKey,
	clearPreviousSessionQueries,
} from "@/features/auth/session-cache";

import { updateProfile, requestAccountDeletion } from "./settings-api";

// Update the authenticated user's profile.
export function useUpdateProfile() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: updateProfile,

		retry: false,

		// Capture the authentication session before updating.
		onMutate: () => ({
			firebaseUser: auth.currentUser,
		}),

		// Synchronize the updated profile with the active session.
		onSuccess: async (updatedUser, _values, context) => {
			// Ignore results from an outdated authentication session.
			if (
				!context?.firebaseUser ||
				auth.currentUser !== context.firebaseUser
			) {
				return;
			}

			// Resolve the identity-specific profile cache key.
			const key = sessionKey(context.firebaseUser.uid);

			// Prevent an in-flight query from restoring stale data.
			await queryClient.cancelQueries({
				queryKey: key,
				exact: true,
			});

			// Recheck the session after query cancellation.
			if (auth.currentUser !== context.firebaseUser) {
				return;
			}

			// Confirm that the cached profile belongs to the updated user.
			const currentUser = queryClient.getQueryData(key);

			if (currentUser?.id !== updatedUser.id) {
				return;
			}

			// Update only the current user's profile cache.
			queryClient.setQueryData(key, updatedUser);

			toast.success("Profile updated successfully.");
		},
	});
}

// Request account deletion and end the confirmed user's session.
export function useDeleteAccount() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: requestAccountDeletion,

		retry: false,

		// Never queue a destructive request for later reconnection.
		networkMode: "always",

		gcTime: 0,

		onSuccess: async (deletion, firebaseUser) => {
			// Never sign out or clear data belonging to another user.
			const isOriginalSession = () =>
				auth.currentUser === firebaseUser || auth.currentUser === null;

			if (!isOriginalSession()) return;

			let signOutFailed = false;

			try {
				// Sign out only the original authenticated user.
				if (auth.currentUser === firebaseUser) {
					await signOut(auth);
				}
			} catch {
				// Do not turn an accepted deletion into a failed mutation.
				signOutFailed = true;
			}

			if (!isOriginalSession()) return;

			// Successful sign-out is handled by the auth observer.
			// Block the deleted local session if sign-out fails.
			if (signOutFailed && auth.currentUser === firebaseUser) {
				const key = sessionKey(firebaseUser.uid);

				await queryClient.cancelQueries({
					queryKey: key,
					exact: true,
				});

				if (!isOriginalSession()) return;

				if (auth.currentUser === firebaseUser) {
					clearPreviousSessionQueries(queryClient, firebaseUser.uid);

					queryClient.setQueryData(key, null);
				}
			}

			// Distinguish accepted deletion from completed deletion.
			toast.success(
				deletion.status === "pending"
					? "Account deletion requested."
					: "Account deleted successfully.",
			);

			if (signOutFailed && auth.currentUser === firebaseUser) {
				toast.warning(
					"Deletion was accepted, but sign-out failed. Reload the page.",
				);
			}
		},

		onError: (error, firebaseUser) => {
			// Suppress outdated errors after switching accounts.
			if (auth.currentUser && auth.currentUser !== firebaseUser) {
				return;
			}

			// Show explicit server errors.
			if (isApiError(error) && error.status < 500) {
				toast.error(error.message);

				return;
			}

			if (isApiError(error) && error.status === 503) {
				toast.error(error.message);

				return;
			}

			// A lost response does not prove deletion was unsuccessful.
			toast.error(
				"Could not confirm account deletion. Check your connection and account status.",
			);
		},
	});
}
