import { isDatabaseUnavailableError } from "../db/errors.js";

// Identify errors intentionally created by our application.
export class HttpError extends Error {
	constructor(
		public readonly status: number,
		message: string,
	) {
		super(message);
		this.name = "HttpError";
	}
}

// Preserve the existing error factory used by services.
export function createHttpError(status: number, message: string): HttpError {
	return new HttpError(status, message);
}

// Only trust errors created by our application class.
export function isHttpError(error: unknown): error is HttpError {
	return error instanceof HttpError;
}

// Preserve explicitly authored service-unavailable messages.
const PUBLIC_SERVICE_MESSAGES = new Set([
	"Authentication service is temporarily unavailable",
	"Account deletion is temporarily unavailable",
]);

// Convert an unknown error into a safe HTTP response.
export function resolveHttpError(error: unknown) {
	if (isHttpError(error)) {
		// Expose only intentionally authored client errors.
		if (
			Number.isInteger(error.status) &&
			error.status >= 400 &&
			error.status < 500
		) {
			return {
				status: error.status,
				message: error.message,
			};
		}

		// Preserve known service downtime messages.
		if (error.status === 503) {
			return {
				status: 503,

				message: PUBLIC_SERVICE_MESSAGES.has(error.message)
					? error.message
					: "Service temporarily unavailable",
			};
		}
	}

	// Handle known Express body parser errors.
	if (typeof error === "object" && error !== null && "type" in error) {
		switch (error.type) {
			case "entity.parse.failed":
				return {
					status: 400,
					message: "Invalid request body",
				};

			case "request.aborted":
			case "request.size.invalid":
				return {
					status: 400,
					message: "Invalid request body",
				};

			case "entity.too.large":
				return {
					status: 413,
					message: "Request body is too large",
				};

			case "charset.unsupported":
			case "encoding.unsupported":
				return {
					status: 415,
					message: "Unsupported request encoding",
				};
		}
	}

	// Return a safe response for recognized database failures.
	if (isDatabaseUnavailableError(error)) {
		return {
			status: 503,
			message: "Service temporarily unavailable",
		};
	}

	// Never expose unexpected server errors.
	return {
		status: 500,
		message: "Internal server error",
	};
}
