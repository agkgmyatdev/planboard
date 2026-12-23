import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { auth } from "@/lib/firebase";
import { SESSION_KEY } from "@/features/auth/session";

import { updateProfile } from "./settings-api";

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
