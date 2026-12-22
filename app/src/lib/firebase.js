import { initializeApp } from "firebase/app";

import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Load Firebase configuration from Vite environment variables
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Fail early when Firebase configuration is missing
if (Object.values(firebaseConfig).some((value) => !value)) {
    throw new Error("Firebase configuration is missing");
}

// Initialize the Firebase application
const firebaseApp = initializeApp(firebaseConfig);
// Export the shared Firebase authentication instance
export const auth = getAuth(firebaseApp);
// Create the Google authentication provider
export const googleProvider = new GoogleAuthProvider();

// Allow users to choose their Google account
googleProvider.setCustomParameters({
    prompt: "select_account",
});