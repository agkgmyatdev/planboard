import assert from "node:assert/strict";
import test from "node:test";

import { isInAppBrowser } from "../in-app-browser.js";

test("detects Facebook in-app browser on iOS", () => {
	const userAgent =
		"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) " +
		"AppleWebKit/605.1.15 Mobile/15E148 " +
		"[FBAN/FBIOS;FBAV/500.0.0]";

	assert.equal(isInAppBrowser(userAgent), true);
});

test("detects Facebook in-app browser on Android", () => {
	const userAgent =
		"Mozilla/5.0 (Linux; Android 15) " +
		"AppleWebKit/537.36 Mobile Safari/537.36 " +
		"[FB_IAB/FB4A;FBAV/500.0.0]";

	assert.equal(isInAppBrowser(userAgent), true);
});

test("detects Instagram in-app browser", () => {
	const userAgent =
		"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) " +
		"AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0.0";

	assert.equal(isInAppBrowser(userAgent), true);
});

test("detects Messenger in-app browser", () => {
	const userAgent =
		"Mozilla/5.0 (iPhone) [FBAN/MessengerForiOS;FBAV/500.0.0]";

	assert.equal(isInAppBrowser(userAgent), true);
});

test("detects browser identifiers case-insensitively", () => {
	assert.equal(isInAppBrowser("instagram"), true);
	assert.equal(isInAppBrowser("fbav"), true);
});

test("does not classify Safari as an in-app browser", () => {
	const userAgent =
		"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) " +
		"AppleWebKit/605.1.15 Version/18.0 " +
		"Mobile/15E148 Safari/604.1";

	assert.equal(isInAppBrowser(userAgent), false);
});

test("does not classify Chrome as an in-app browser", () => {
	const userAgent =
		"Mozilla/5.0 (X11; Linux x86_64) " +
		"AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36";

	assert.equal(isInAppBrowser(userAgent), false);
});

test("does not classify Firefox as an in-app browser", () => {
	const userAgent =
		"Mozilla/5.0 (X11; Linux x86_64; rv:133.0) " +
		"Gecko/20100101 Firefox/133.0";

	assert.equal(isInAppBrowser(userAgent), false);
});

test("does not match unrelated partial identifiers", () => {
	assert.equal(isInAppBrowser("NotInstagramBrowser"), false);
});

test("handles empty and invalid user agents", () => {
	for (const value of ["", null, 123, {}, [], true]) {
		assert.equal(isInAppBrowser(value), false);
	}
});

test("supports browser detection without explicit input", () => {
	assert.equal(typeof isInAppBrowser(), "boolean");
});
