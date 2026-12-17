import { createHttpError } from "../../lib/errors/httpError.js";
import { findUserById, type PublicUser } from "./user.js";

export async function getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await findUserById(userId);

    // The token is valid but the user was deleted
    if (!user) {
        throw createHttpError(401, "Invalid or expired token");
    }

    return user;
}
