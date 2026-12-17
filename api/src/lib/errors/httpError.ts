// An Error that also knows which HTTP status to send back
export type HttpError = Error & { status: number };

export function createHttpError(status: number, message: string): HttpError {
	const error = new Error(message) as HttpError;
	error.status = status;
	return error;
}

export function isHttpError(error: unknown): error is HttpError {
	if (!(error instanceof Error)) return false;
	if (!("status" in error)) return false;
	return typeof error.status === "number";
}
