import { Prisma } from "../../generated/prisma/client.js";

// Prisma uses code P2025 when update or delete finds no matching row
export function isRecordNotFoundError(error: unknown): boolean {
	if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
	return error.code === "P2025";
}
