import assert from "node:assert/strict";
import { test } from "node:test";

import { FirebaseError } from "firebase/app";

import { isApiError } from "../../../lib/api/api-error.js";

import {
	assertGooglePopupAvailable,
	GOOGLE_BROWSER_MESSAGE,
} from "../google-popup-policy.js";

import { applyAuthError } from "../auth-errors.js";

// Embedded browsers that should not initiate Google authentication.
const unsupportedBrowsers = [
	["Facebook", "Mozilla/5.0 [FBAN/FBIOS;FBAV/500.0.0]"],
	["Instagram", "Mozilla/5.0 Instagram 350.0.0"],
	["Messenger", "Mozilla/5.0 [FBAN/MessengerForiOS]"],
];

// Reject Google popup operations in detected embedded browsers.
for (const [browser, userAgent] of unsupportedBrowsers) {
	test(`blocks Google authentication in ${browser}`, () => {
		assert.throws(
			() => assertGooglePopupAvailable(userAgent),
			(error) =>
				isApiError(error) &&
				error.status === 400 &&
				error.message === GOOGLE_BROWSER_MESSAGE,
		);
	});
}

// Regular browsers should retain Google authentication.
const regularBrowsers = [
	["Chrome", "Mozilla/5.0 AppleWebKit/537.36 Chrome/131.0 Safari/537.36"],
	["Safari", "Mozilla/5.0 AppleWebKit/605.1.15 Version/18.0 Safari/604.1"],
	["Firefox", "Mozilla/5.0 Gecko/20100101 Firefox/133.0"],
];

// Confirm the compatibility guard allows regular browsers.
for (const [browser, userAgent] of regularBrowsers) {
	test(`allows Google authentication in ${browser}`, () => {
		assert.doesNotThrow(() => {
			assertGooglePopupAvailable(userAgent);
		});
	});
}

// Expected sanitized Firebase compatibility messages.
const compatibilityErrors = [
	[
		"auth/operation-not-supported-in-this-environment",
		GOOGLE_BROWSER_MESSAGE,
	],
	[
		"auth/web-storage-unsupported",
		"Browser storage is unavailable. Open PlanBoard in Safari or Chrome and try again.",
	],
	[
		"auth/popup-blocked",
		"Please allow pop-ups or open PlanBoard in Safari or Chrome.",
	],
];

// Map browser compatibility errors without exposing private details.
for (const [code, message] of compatibilityErrors) {
	test(`sanitizes Firebase error ${code}`, () => {
		const calls = [];

		const error = new FirebaseError(code, "private-test-marker");

		applyAuthError(error, (...args) => calls.push(args), [
			"email",
			"password",
		]);

		assert.deepEqual(calls, [
			[
				"root",
				{
					type: "server",
					message,
				},
			],
		]);

		assert.equal(
			JSON.stringify(calls).includes("private-test-marker"),
			false,
		);
	});
}

// Reject forged Firebase errors.
test("does not trust forged browser compatibility errors", () => {
	const calls = [];

	const error = Object.assign(new Error("private-test-marker"), {
		code: "auth/web-storage-unsupported",
	});

	applyAuthError(error, (...args) => calls.push(args), ["email", "password"]);

	assert.deepEqual(calls, [
		[
			"root",
			{
				type: "server",
				message: "Something went wrong. Please try again.",
			},
		],
	]);
});
