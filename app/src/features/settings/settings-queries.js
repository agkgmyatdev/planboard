import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { isApiError } from "@/lib/api/api-error";

import { useScopedMutation } from "@/features/auth/use-scoped-mutation";
import { mutationSession } from "@/features/auth/session-scope";
import {
	sessionKey,
	clearPreviousSessionQueries,
	clearPrivateMutations,
} from "@/features/auth/session-cache";

import { updateProfile, requestAccountDeletion } from "./settings-api";

// Update the authenticated user's profile.
export function useUpdateProfile() {
	const queryClient = useQueryClient();

	return useScopedMutation({
		mutationFn: updateProfile,

		onSuccess: async (updatedUser, _values, _uid, scope) => {
			// Resolve the active user's profile cache key.
			const key = sessionKey(auth.currentUser);

			// Prevent pending queries from restoring outdated data.
			await queryClient.cancelQueries({
				queryKey: key,

				exact: true,
			});

			// Recheck the authentication session after awaiting.
			if (!mutationSession.isActive(scope, auth.currentUser)) {
				return;
			}

			const currentUser = queryClient.getQueryData(key);

			// Verify the application user before updating the cache.
			if (currentUser?.id !== updatedUser.id) {
				return;
			}

			// Update only the active session's profile.
			queryClient.setQueryData(key, updatedUser);

			toast.success("Profile updated successfully.");
		},
	});
}

// Request account deletion for the confirmed session.
export function useDeleteAccount() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["private", "account-deletion"],

		mutationFn: requestAccountDeletion,

		retry: false,

		networkMode: "always",

		gcTime: 0,

		onSuccess: async (deletion, scope) => {
			// Never terminate another authentication session.
			if (!mutationSession.isActive(scope, auth.currentUser)) {
				return;
			}

			const firebaseUser = auth.currentUser;

			let signOutFailed = false;

			try {
				// Sign out only the confirmed Firebase session.
				await signOut(auth);
			} catch {
				signOutFailed = true;
			}

			// Ignore results if another session has become active.
			if (
				auth.currentUser !== null &&
				!mutationSession.isActive(scope, auth.currentUser)
			) {
				return;
			}

			// Block the accepted deletion session if sign-out fails.
			if (
				signOutFailed &&
				auth.currentUser === firebaseUser &&
				mutationSession.isActive(scope, auth.currentUser)
			) {
				// Resolve the confirmed Firebase user's profile key.
				const key = sessionKey(firebaseUser);

				await queryClient.cancelQueries({
					queryKey: key,

					exact: true,
				});

				// Recheck after query cancellation.
				if (!mutationSession.isActive(scope, auth.currentUser)) {
					return;
				}

				// Invalidate the deleted session locally.
				mutationSession.advance(null);

				clearPrivateMutations(queryClient);

				// Clear private queries except the confirmed profile.
				clearPreviousSessionQueries(queryClient, key);

				// Remove the confirmed profile from the active workspace.
				queryClient.setQueryData(key, null);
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

		onError: (error, scope) => {
			// Suppress errors belonging to outdated sessions.
			if (!mutationSession.isActive(scope, auth.currentUser)) {
				return;
			}

			if (
				isApiError(error) &&
				(error.status < 500 || error.status === 503)
			) {
				toast.error(error.message);

				return;
			}

			// A lost response does not confirm deletion failure.
			toast.error(
				"Could not confirm account deletion. Check your connection and account status.",
			);
		},
	});
}
