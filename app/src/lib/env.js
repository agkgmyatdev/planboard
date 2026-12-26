import { parseFrontendEnv } from "./env-config.js";

// Validate Vite's public runtime configuration.
export const env = parseFrontendEnv(
	{
		VITE_API_URL: import.meta.env.VITE_API_URL,

		VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,

		VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,

		VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,

		VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
	},

	import.meta.env.MODE,
);
