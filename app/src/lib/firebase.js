import { initializeApp } from "firebase/app";

import { getAuth, GoogleAuthProvider } from "firebase/auth";

import { env } from "./env.js";

// Initialize Firebase with validated public settings.
const firebaseApp = initializeApp(env.firebase);

// Export the shared Firebase authentication instance.
export const auth = getAuth(firebaseApp);

// Create the Google authentication provider.
export const googleProvider = new GoogleAuthProvider();

// Allow users to choose their Google account.
googleProvider.setCustomParameters({
	prompt: "select_account",
});
