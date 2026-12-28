import assert from "node:assert/strict";

import { test } from "node:test";

import { parseFrontendEnv } from "../env-config.js";

// Use synthetic public settings for every test.
const fixture = {
	VITE_API_URL: "https://api.example.invalid/",
	VITE_FIREBASE_API_KEY: "test-api-key",
	VITE_FIREBASE_AUTH_DOMAIN: "test.firebaseapp.com",
	VITE_FIREBASE_PROJECT_ID: "test-project",
	VITE_FIREBASE_APP_ID: "test-app-id",
};

test("normalizes valid HTTPS API origins", () => {
	assert.equal(
		parseFrontendEnv(fixture).apiUrl,
		"https://api.example.invalid",
	);
});

test("allows HTTP only for local development", () => {
	for (const url of [
		"http://localhost:4000",
		"http://127.0.0.1:4000",
		"http://[::1]:4000",
	]) {
		const input = {
			...fixture,
			VITE_API_URL: url,
		};

		assert.equal(parseFrontendEnv(input, "development").apiUrl, url);

		assert.throws(
			() => parseFrontendEnv(input, "production"),
			/VITE_API_URL/,
		);

		assert.throws(() => parseFrontendEnv(input, "staging"), /VITE_API_URL/);
	}
});

test("rejects insecure or malformed API origins", () => {
	for (const url of [
		"",
		"not-a-url",
		"http://api.example.invalid",
		"ftp://api.example.invalid",
		"https://user:private-marker@api.example.invalid",
		"https://api.example.invalid/api",
		"https://api.example.invalid/?secret=private-marker",
		"https://api.example.invalid/#private-marker",
	]) {
		assert.throws(
			() =>
				parseFrontendEnv(
					{
						...fixture,
						VITE_API_URL: url,
					},
					"development",
				),

			(error) =>
				error.message === "Invalid frontend environment: VITE_API_URL",
		);
	}
});

test("rejects missing public Firebase configuration", () => {
	for (const field of Object.keys(fixture).filter((key) =>
		key.startsWith("VITE_FIREBASE_"),
	)) {
		assert.throws(
			() =>
				parseFrontendEnv({
					...fixture,
					[field]: " ",
				}),

			(error) =>
				error.message === `Invalid frontend environment: ${field}`,
		);
	}
});
