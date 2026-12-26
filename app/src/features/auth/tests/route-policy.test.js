import assert from "node:assert/strict";
import { test } from "node:test";

import { resolveReturnTo, getRouteAccess } from "../route-policy.js";

import { createMutationSession } from "../session-scope.js";

// Create an active verified session without Firebase initialization.
function createFixture() {
	const manager = createMutationSession();

	const currentUser = {
		uid: "firebase-a",
		emailVerified: true,
	};

	const session = {
		isAuthReady: true,

		isLoading: false,

		error: null,

		firebaseUid: currentUser.uid,

		sessionId: manager.advance(currentUser),

		user: { id: "profile-a" },
	};

	return { session, currentUser, manager };
}

// Test valid private destinations.
test("allows existing private routes and encoded query parameters", () => {
	for (const pathname of ["/", "/projects", "/tasks", "/settings"]) {
		assert.equal(resolveReturnTo({ pathname }), pathname);
	}

	assert.equal(
		resolveReturnTo({
			pathname: "/tasks",
			search: "?q=hello%20world",
		}),
		"/tasks?q=hello%20world",
	);
});

// Test unsafe redirect destinations.
test("rejects unsafe and unknown return destinations", () => {
	for (const pathname of [
		"https://other.example.invalid",
		"//other.example.invalid",
		"/\\other.example.invalid",
		"/projects/../login",
		"/%2f%2fother.example.invalid",
		"/login",
		"/register",
		"/forgot-password",
		"/unknown",
	]) {
		assert.equal(resolveReturnTo({ pathname }), "/");
	}

	assert.equal(resolveReturnTo(undefined), "/");
	assert.equal(resolveReturnTo("/tasks"), "/");

	for (const search of [
		"//other.example.invalid",
		"#fragment",
		123,
		"?q=bad\nvalue",
	]) {
		assert.equal(
			resolveReturnTo({
				pathname: "/tasks",
				search,
			}),
			"/",
		);
	}
});

// Test authentication initialization.
test("waits for authentication and profile initialization", () => {
	const { session, currentUser, manager } = createFixture();

	for (const state of [{ isAuthReady: false }, { isLoading: true }]) {
		assert.equal(
			getRouteAccess({ ...session, ...state }, currentUser, manager),
			"loading",
		);
	}
});

// Test failed and missing profiles.
test("blocks failed and missing profiles", () => {
	const { session, currentUser, manager } = createFixture();

	assert.equal(
		getRouteAccess(
			{ ...session, error: new Error("Unavailable") },
			currentUser,
			manager,
		),
		"error",
	);

	assert.equal(
		getRouteAccess({ ...session, user: null }, null, manager),
		"guest",
	);

	assert.equal(
		getRouteAccess({ ...session, user: {} }, currentUser, manager),
		"error",
	);
});

// Test active authentication sessions.
test("allows the active verified session only", () => {
	const { session, currentUser, manager } = createFixture();

	assert.equal(
		getRouteAccess(session, currentUser, manager),
		"authenticated",
	);

	assert.equal(getRouteAccess(session, null, manager), "error");

	assert.equal(getRouteAccess(session, { ...currentUser }, manager), "error");

	assert.equal(
		getRouteAccess(
			{ ...session, firebaseUid: "firebase-b" },
			currentUser,
			manager,
		),
		"error",
	);
});

// Test outdated authentication generations.
test("rejects outdated generations and lost verification", () => {
	const { session, currentUser, manager } = createFixture();

	currentUser.emailVerified = false;

	assert.equal(getRouteAccess(session, currentUser, manager), "error");

	currentUser.emailVerified = true;

	manager.advance(currentUser);

	assert.equal(getRouteAccess(session, currentUser, manager), "error");
});
