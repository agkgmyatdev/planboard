import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";
import { signOut } from "firebase/auth";

import { auth } from "@/lib/firebase";
import { SESSION_KEY } from "@/features/auth/session";
import { isApiError } from "@/lib/api/api-error";

import { updateProfile, requestAccountDeletion } from "./settings-api";

// Update the authenticated user's profile
export function useUpdateProfile() {
	// Access the shared application query cache
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: updateProfile,
		retry: false,

		// Capture the authentication session before updating
		onMutate: () => {
			return {
				firebaseUser: auth.currentUser,
			};
		},

		// Synchronize the updated profile with the active session
		onSuccess: async (updatedUser, _values, context) => {
			// Ignore results from an outdated authentication session
			if (
				!context?.firebaseUser ||
				auth.currentUser !== context.firebaseUser
			) {
				return;
			}

			// Prevent an in-flight session query from restoring stale data
			await queryClient.cancelQueries({
				queryKey: SESSION_KEY,
				exact: true,
			});

			// Recheck the session after waiting for query cancellation
			if (auth.currentUser !== context.firebaseUser) {
				return;
			}

			// Confirm that the cached profile belongs to the updated user
			const currentUser = queryClient.getQueryData(SESSION_KEY);

			if (currentUser?.id !== updatedUser.id) {
				return;
			}

			// Replace the cached profile with the server response
			queryClient.setQueryData(SESSION_KEY, updatedUser);

			// Notify the user after a successful profile update
			toast.success("Profile updated successfully.");
		},
	});
}

// Request account deletion and end the confirmed user's local session
export function useDeleteAccount() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: requestAccountDeletion,
		retry: false,

		// Do not queue a destructive request for execution after reconnection
		networkMode: "always",
		gcTime: 0,

		onSuccess: async (deletion, firebaseUser) => {
			// Never sign out or clear data belonging to a different user
			const isOriginalSession = () =>
				auth.currentUser === firebaseUser || auth.currentUser === null;

			if (!isOriginalSession()) return;

			let signOutFailed = false;

			try {
				// Sign out only the original user, if still authenticated
				if (auth.currentUser === firebaseUser) {
					await signOut(auth);
				}
			} catch {
				// An accepted deletion must not become a failed mutation
				signOutFailed = true;
			}

			if (!isOriginalSession()) return;

			// Stop pending queries before removing private cached data
			await queryClient.cancelQueries();

			// Recheck the identity after asynchronous cleanup
			if (!isOriginalSession()) return;

			// Let ProtectedRoute redirect the user to the login page
			queryClient.setQueryData(SESSION_KEY, null);

			// Remove cached projects, tasks and other application queries
			queryClient.removeQueries({
				predicate: (query) => query.queryKey[0] !== SESSION_KEY[0],
			});

			// Distinguish acceptance from completed Firebase deletion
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
			// Suppress outdated errors after switching accounts
			if (auth.currentUser && auth.currentUser !== firebaseUser) {
				return;
			}

			// Show explicit server errors without claiming deletion failed
			if (isApiError(error) && error.status < 500) {
				toast.error(error.message);
				return;
			}

			if (isApiError(error) && error.status === 503) {
				toast.error(error.message);
				return;
			}

			// A lost response does not prove the deletion was unsuccessful
			toast.error(
				"Could not confirm account deletion. Check your connection and account status.",
			);
		},
	});
}
