import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

const JWT_ALGORITHM = "HS256";
const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

// Short-lived token that proves who the user is
export function signAccessToken(userId: string): string {
	return jwt.sign({}, env.JWT_SECRET, {
		subject: userId,
		algorithm: JWT_ALGORITHM,
		expiresIn: env.JWT_EXPIRES_IN_SECONDS,
	});
}

// Returns the user id, or null if the token is invalid or expired
export function verifyAccessToken(token: string): string | null {
	let payload: string | jwt.JwtPayload;

	try {
		payload = jwt.verify(token, env.JWT_SECRET, { algorithms: [JWT_ALGORITHM] });
	} catch {
		return null; // Invalid signature or expired token
	}
	if (typeof payload === "string") return null; // jwt.verify can also return a plain string

	return payload.sub ?? null; // The user id lives in the standard "sub" claim
}

// Random opaque string, not a JWT
export function generateRefreshToken(): string {
	return randomBytes(48).toString("base64url");
}

// SHA-256 is enough for high-entropy random tokens
export function hashToken(token: string): string {
	return createHash("sha256").update(token).digest("hex");
}

// Expiry date to store next to the refresh token
export function refreshTokenExpiry(): Date {
	const lifeTime = env.REFRESH_TOKEN_EXPIRES_IN_DAYS * ONE_DAY_IN_MS;
	return new Date(Date.now() + lifeTime);
}
