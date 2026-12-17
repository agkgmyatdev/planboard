// An Error that also carries what the API sent back
export function createApiError(status, message, fieldErrors = {}) {
	const error = new Error(message);
	error.status = status;

	// Per-field messages from a 400, like { email: ["Invalid email"] }
	error.fieldErrors = fieldErrors;
	return error;
}

export function isApiError(error) {
	if (!(error instanceof Error)) return false;
	return "status" in error && "fieldErrors" in error;
}