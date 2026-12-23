import type { UpdateProfileInput } from "../../config/user.js";
import { publicUserSelect } from "./shared.js";
import { prisma } from "../../lib/db/prisma.js";
import { isRecordNotFoundError } from "../../lib/db/errors.js";
import { createHttpError } from "../../lib/errors/httpError.js";

// Update the authenticated user's PlanBoard profile
export async function updateUserProfile(
	userId: string,
	input: UpdateProfileInput,
) {
	try {
		// Update only the authenticated user's profile
		return await prisma.user.update({
			where: {
				id: userId,
			},
			data: {
				name: input.name,
			},
			select: publicUserSelect,
		});
	} catch (error) {
		// Handle a profile that no longer exists
		if (isRecordNotFoundError(error)) {
			throw createHttpError(404, "User profile not found");
		}

		// Preserve unexpected database errors
		throw error;
	}
}
