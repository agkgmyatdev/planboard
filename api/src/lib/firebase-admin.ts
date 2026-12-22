import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { env } from "../config/env.js";

// Initialize Firebase Admin with server credentials
const firebaseAdminApp = initializeApp({
	credential: applicationDefault(),
	projectId: env.FIREBASE_PROJECT_ID,
});
// Export the server-side Firebase authentication service
export const firebaseAdminAuth = getAuth(firebaseAdminApp);
