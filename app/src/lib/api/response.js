import { createApiError } from "./api-error.js";

// Use fixed public messages for HTTP status codes.
const STATUS_MESSAGES = {
	400: "Please check your input and try again.",

	401: "Your session is invalid or expired. Please log in again.",

	403: "You do not have permission to perform this action.",

	404: "The requested resource was not found.",

	409: "This request conflicts with the current account or data.",

	413: "The request is too large.",

	415: "Unsupported request format.",

	429: "Too many requests. Please try again later.",

	500: "Something went wrong. Please try again.",

	503: "Service temporarily unavailable. Check the operation status before trying again.",
};

// Preserve only approved server messages for their expected status.
const PUBLIC_MESSAGES = {
	400: new Set([
		"Validation failed",
		"Invalid URL parameter",
		"Invalid query",
		"Invalid request body",
	]),

	401: new Set(["Authentication required", "Invalid or expired session"]),

	403: new Set([
		"Please verify your email address",
		"Recent authentication required",
		"Account deletion requested",
		"Unsupported sign-in provider",
		"Email address is required",
	]),

	404: new Set([
		"Project not found",
		"Task not found",
		"User profile not found",
	]),

	409: new Set([
		"Account identity conflict",
		"Account data integrity conflict",
	]),

	503: new Set([
		"Authentication service is temporarily unavailable",
		"Account deletion is temporarily unavailable",
	]),
};

// Map supported API fields to locally authored messages.
const FIELD_MESSAGES = {
	name: "Enter a valid name.",

	description: "Enter a valid description.",

	color: "Choose a valid color.",

	title: "Enter a valid task title.",

	status: "Choose a valid status.",

	priority: "Choose a valid priority.",

	dueDate: "Enter a valid due date.",

	projectId: "Choose a valid project.",
};

// Accept only supported field names and expected error arrays.
function sanitizeFieldErrors(errors) {
	// Reject malformed validation error objects.
	if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
		return {};
	}

	const safeFields = {};

	// Validate every field before exposing it to the UI.
	for (const [field, messages] of Object.entries(errors)) {
		if (
			Object.hasOwn(FIELD_MESSAGES, field) &&
			Array.isArray(messages) &&
			messages.some(
				(message) => typeof message === "string" && message.length > 0,
			)
		) {
			// Replace server text with a trusted local message.
			safeFields[field] = [FIELD_MESSAGES[field]];
		}
	}

	return safeFields;
}

// Convert an unsuccessful response into a safe API error.
export async function toApiError(response) {
	// Handle empty or malformed JSON responses.
	const body = await response.json().catch((error) => {
		// Preserve request cancellation behavior.
		if (error?.name === "AbortError") {
			throw error;
		}

		return null;
	});

	const status = response.status;

	// Resolve a safe fallback message.
	const fallback =
		STATUS_MESSAGES[status] ?? "Something went wrong. Please try again.";

	// Accept only exact approved server messages.
	const message = PUBLIC_MESSAGES[status]?.has(body?.message)
		? body.message
		: fallback;

	// Only validation failures may contain field errors.
	const fields = status === 400 ? sanitizeFieldErrors(body?.errors) : {};

	return createApiError(status, message, fields);
}

// Parse successful responses without exposing parser exceptions.
export async function readBody(response) {
	// No Content responses have nothing to parse.
	if (response.status === 204) {
		return undefined;
	}

	try {
		return await response.json();
	} catch (error) {
		// Preserve request cancellation behavior.
		if (error?.name === "AbortError") {
			throw error;
		}

		// Convert parser errors into a safe application error.
		throw createApiError(502, "Invalid server response. Please try again.");
	}
}
