import {
	signInWithEmailAndPassword,
	createUserWithEmailAndPassword,
	updateProfile,
	sendEmailVerification,
	signOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { createApiError } from "@/lib/api/api-error";
import { queryClient } from "@/lib/query-client";
import { apiRequest } from "@/lib/api/client";
import { SESSION_KEY } from "./session";
import { toast } from "sonner";

// Synchronize the Firebase session with the PlanBoard profile
async function startSession(user) {
	// Verify that the original authentication session is still active
	if (auth.currentUser !== user) {
		throw createApiError(401, "Authentication session changed");
	}

	// Cancel and remove cached data from previous sessions
	await queryClient.cancelQueries();

	// Verify the session again after cancelling pending queries
	if (auth.currentUser !== user) {
		throw createApiError(401, "Authentication session changed");
	}

	queryClient.removeQueries({
		predicate: (query) => query.queryKey[0] !== SESSION_KEY[0],
	});
	// Retrieve the synchronized PlanBoard user profile
	const data = await apiRequest("/api/auth/me");
	if (auth.currentUser !== user) {
		throw createApiError(401, "Authentication session changed");
	}
	// Store the public user profile in the session query
	queryClient.setQueryData(SESSION_KEY, data.user);
}

// Authenticate an existing Firebase user
export async function login(values) {
	const credential = await signInWithEmailAndPassword(
		auth,
		values.email,
		values.password,
	);
	const user = credential.user;

	try {
		// Require a verified email before accessing the workspace
		if (!user.emailVerified) {
			throw createApiError(
				403,
				"Please verify your email address before signing in.",
			);
		}
		// Load the authenticated PlanBoard profile
		await startSession(user);
	} catch (error) {
		// Clear an incomplete session for the original user
		if (auth.currentUser === user) {
			await logout();
		}

		// Forward the error to the login form
		throw error;
	}
}

// Create a Firebase account with email and password
export async function register(values) {
	const credential = await createUserWithEmailAndPassword(
		auth,
		values.email,
		values.password,
	);
	const user = credential.user;

	try {
		// Save the user's display name
		await updateProfile(user, {
			displayName: values.name,
		}); // Send the account verification email
		await sendEmailVerification(user);
	} finally {
		// Require verified users to sign in again
		if (auth.currentUser === user) {
			await logout();
		}
	}
	// Notify the user after the registration flow completes
	toast.success("Account created. Check your verification email.");
}

// Forgets the user on this device
// Clear application data associated with the previous session
async function endSession() {
	await queryClient.cancelQueries();
	queryClient.setQueryData(SESSION_KEY, null);

	// Prevent the next user from seeing the previous user's cached data
	queryClient.removeQueries({
		predicate: (query) => query.queryKey[0] !== SESSION_KEY[0],
	});
}

// Sign out from Firebase and clear the local application session
export async function logout() {
	await signOut(auth);

	await endSession();
}
