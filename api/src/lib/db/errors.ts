import { Prisma } from "../../generated/prisma/client.js";

// Recognize database codes only on genuine Prisma error instances.
export function getDatabaseErrorCode(error: unknown): string | undefined {
	if (error instanceof Prisma.PrismaClientKnownRequestError) {
		return error.code;
	}

	if (error instanceof Prisma.PrismaClientInitializationError) {
		return error.errorCode;
	}

	return undefined;
}

// Prisma uses code P2025 when update or delete finds no matching row.
export function isRecordNotFoundError(error: unknown): boolean {
	return (
		error instanceof Prisma.PrismaClientKnownRequestError &&
		error.code === "P2025"
	);
}

// Classify only recognized connection and pool failures as unavailable.
const UNAVAILABLE_DATABASE_CODES = new Set([
	"P1001", // Database server is unreachable.
	"P1002", // Database connection timed out.
	"P1017", // Database server closed the connection.
	"P2024", // Connection pool acquisition timed out.
	"P2037", // Too many database connections.
]);

// Recognize connectivity failures wrapped by raw SQL queries in Prisma 7.
const UNAVAILABLE_ADAPTER_KINDS = new Set([
	"DatabaseNotReachable",
	"ConnectionClosed",
	"SocketTimeout",
	"TooManyConnections",
]);

function isUnavailableRawQuery(error: Prisma.PrismaClientKnownRequestError) {
	const adapterError = error.meta?.driverAdapterError;

	if (!(adapterError instanceof Error)) {
		return false;
	}

	const cause = adapterError.cause;

	return (
		typeof cause === "object" &&
		cause !== null &&
		"kind" in cause &&
		typeof cause.kind === "string" &&
		UNAVAILABLE_ADAPTER_KINDS.has(cause.kind)
	);
}

// Identify known availability failures without exposing their messages.
export function isDatabaseUnavailableError(error: unknown): boolean {
	const code = getDatabaseErrorCode(error);

	if (code !== undefined && UNAVAILABLE_DATABASE_CODES.has(code)) {
		return true;
	}

	if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
		return false;
	}

	// Raw SQL errors can wrap driver-specific connectivity failures.
	if (code === "P2010") {
		return isUnavailableRawQuery(error);
	}

	if (code !== "P2028") {
		return false;
	}

	// P2028 also covers permanent transaction lifecycle mistakes.
	return (
		error.message.includes(
			"Transaction API error: Unable to start a transaction in the given time.",
		) ||
		/Transaction API error: A \w+ cannot be executed on an expired transaction\./.test(
			error.message,
		)
	);
}
