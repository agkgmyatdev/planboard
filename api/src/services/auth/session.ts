import {
    generateRefreshToken,
    hashToken,
    refreshTokenExpiry,
    signAccessToken,
} from "../../lib/auth/tokens.js";
import { prisma } from "../../lib/db/prisma.js";

// Creates both tokens and stores only the hash of the refresh token
export async function issueTokens(userId: string) {
    const refreshToken = generateRefreshToken();

    await prisma.refreshToken.create({
        data: {
            token: hashToken(refreshToken),
            userId,
            expiresAt: refreshTokenExpiry(),
        },
    });
    const accessToken = signAccessToken(userId);

    return { accessToken, refreshToken };
}
