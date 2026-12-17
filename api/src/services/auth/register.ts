import type { RegisterInput } from "../../config/auth.js";
import { hashPassword } from "../../lib/auth/password.js";
import { createUser } from "../user/user.js";
import { issueTokens } from "./session.js";

export async function registerUser(input: RegisterInput) {
    const password = await hashPassword(input.password);
    const user = await createUser(input, password);
    const tokens = await issueTokens(user.id);

    return {
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
    };
}
