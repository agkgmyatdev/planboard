import { issueTokens } from "./session.js";
import { prisma } from "../../lib/db/prisma.js";
import { hashToken } from "../../lib/auth/tokens.js";
import { createHttpError } from "../../lib/errors/httpError.js";

const INVALID_SESSION_MESSAGE = "Invalid or expired session";

// Marks every active refresh token of a user as revoked
function revokeAllTokensForUser(userId: string) {
    return prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
    });
}
export async function refreshSession(refreshToken: string) {
    if (!refreshToken) {
        throw createHttpError(401, INVALID_SESSION_MESSAGE);
    }
    const stored = await prisma.refreshToken.findUnique({
        where: { token: hashToken(refreshToken) },
    });

    if (!stored) {
        throw createHttpError(401, INVALID_SESSION_MESSAGE);
    }
    // A revoked token showing up again may mean it was stolen
    if (stored.revokedAt) {
        await revokeAllTokensForUser(stored.userId);
        throw createHttpError(401, INVALID_SESSION_MESSAGE);
    }

    if (stored.expiresAt <= new Date()) {
        throw createHttpError(401, INVALID_SESSION_MESSAGE);
    }

    // Claim the token: only one request can change revokedAt from null
    const claimed = await prisma.refreshToken.updateMany({
        where: { id: stored.id, revokedAt: null },
        data: { revokedAt: new Date() },
    });

    if (claimed.count === 0) {
        throw createHttpError(401, INVALID_SESSION_MESSAGE);
    }

    return issueTokens(stored.userId);
}
