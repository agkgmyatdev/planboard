import type { LoginInput } from "../../config/auth.js";
import { verifyPassword } from "../../lib/auth/password.js";
import { createHttpError } from "../../lib/errors/httpError.js";
import {
	DUMMY_PASSWORD_HASH,
	findUserByEmail,
	INVALID_CREDENTIALS_MESSAGE,
} from "../user/user.js";
import { issueTokens } from "./session.js";

export async function loginUser(input: LoginInput) {
	const user = await findUserByEmail(input.email);

	// Always run bcrypt, even when the email is unknown
	// Use a dummy hash when the account has no legacy password
	const hashToCheck = user?.password ?? DUMMY_PASSWORD_HASH;
	const passwordMatches = await verifyPassword(input.password, hashToCheck);

	if (!user?.password || !passwordMatches) {
		throw createHttpError(401, INVALID_CREDENTIALS_MESSAGE);
	}
	const tokens = await issueTokens(user.id);

	return {
		user: { id: user.id, name: user.name, email: user.email },
		accessToken: tokens.accessToken,
		refreshToken: tokens.refreshToken,
	};
}
