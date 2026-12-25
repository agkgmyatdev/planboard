// Identify application errors without trusting arbitrary properties.
export class ApiError extends Error {
	constructor(status, message, fieldErrors = {}) {
		super(message);

		this.name = "ApiError";

		this.status = status;

		this.fieldErrors =
			fieldErrors &&
			typeof fieldErrors === "object" &&
			!Array.isArray(fieldErrors)
				? fieldErrors
				: {};
	}
}

// Create an error from trusted local or sanitized API messages.
export function createApiError(status, message, fieldErrors = {}) {
	return new ApiError(status, message, fieldErrors);
}

// Only recognize errors created by our application.
export function isApiError(error) {
	return error instanceof ApiError;
}

// Never render arbitrary dependency error messages.
export function getApiErrorMessage(
	error,
	fallback = "Something went wrong. Please try again.",
) {
	return isApiError(error) ? error.message : fallback;
}

// Normalize only errors raised by the browser's fetch call.
export function normalizeFetchError(error, signal) {
	// Preserve request cancellation, including custom abort reasons.
	if (signal?.aborted || error?.name === "AbortError") {
		return error;
	}

	// Fetch rejects with TypeError for transport failures.
	if (error instanceof TypeError) {
		return createApiError(
			0,
			"Connection failed. The request result could not be confirmed. Check your connection and current status before trying again.",
		);
	}

	// Do not disguise unrelated programming errors as network failures.
	return error;
}
