import { hashToken } from "../../lib/auth/tokens.js";
import { prisma } from "../../lib/db/prisma.js";

// Revokes the refresh token so it can never be used again
export async function logoutUser(refreshToken: string): Promise<void> {
    if (!refreshToken) return;

    await prisma.refreshToken.updateMany({
        where: { token: hashToken(refreshToken), revokedAt: null },
        data: { revokedAt: new Date() },
    });
}
