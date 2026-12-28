// Allow plaintext API requests only to local development servers.
const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);

// Report configuration field names without exposing their values.
function required(input, name) {
	const value = input[name];

	if (typeof value !== "string" || !value.trim()) {
		throw new Error(`Invalid frontend environment: ${name}`);
	}

	return value.trim();
}

// Require a valid API origin and HTTPS outside local development.
function parseApiUrl(input, mode) {
	let url;

	try {
		url = new URL(required(input, "VITE_API_URL"));
	} catch {
		throw new Error("Invalid frontend environment: VITE_API_URL");
	}

	const localDevelopment =
		mode === "development" &&
		url.protocol === "http:" &&
		localHosts.has(url.hostname);

	if (
		(url.protocol !== "https:" && !localDevelopment) ||
		url.username ||
		url.password ||
		url.pathname !== "/" ||
		url.search ||
		url.hash
	) {
		throw new Error("Invalid frontend environment: VITE_API_URL");
	}

	return url.origin;
}

// Validate public frontend settings without initializing Firebase.
export function parseFrontendEnv(input, mode = "production") {
	return {
		apiUrl: parseApiUrl(input, mode),

		firebase: {
			apiKey: required(input, "VITE_FIREBASE_API_KEY"),
			authDomain: required(input, "VITE_FIREBASE_AUTH_DOMAIN"),
			projectId: required(input, "VITE_FIREBASE_PROJECT_ID"),
			appId: required(input, "VITE_FIREBASE_APP_ID"),
		},
	};
}
