import type { Response, Request } from "express";
import {
	clearRefreshCookie,
	readRefreshCookie,
	setRefreshCookie,
} from "../lib/auth/cookies.js";
import { registerUser } from "../services/auth/register.js";
import { loginUser } from "../services/auth/login.js";
import { logoutUser } from "../services/auth/logout.js";
import { refreshSession } from "../services/auth/refresh.js";

import { createHttpError } from "../lib/errors/httpError.js";

export async function register(req: Request, res: Response): Promise<void> {
	// The body was already checked and cleaned by validateBody
	const register = await registerUser(req.body);

	setRefreshCookie(res, register.refreshToken);

	res.status(201).json({
		user: register.user,
		accessToken: register.accessToken,
	});
}

export async function login(req: Request, res: Response): Promise<void> {
	const login = await loginUser(req.body);

	setRefreshCookie(res, login.refreshToken);

	res.status(200).json({
		user: login.user,
		accessToken: login.accessToken,
	});
}

export async function refresh(req: Request, res: Response): Promise<void> {
	const result = await refreshSession(readRefreshCookie(req));

	setRefreshCookie(res, result.refreshToken);

	res.status(200).json({ accessToken: result.accessToken });
}

export async function logout(req: Request, res: Response): Promise<void> {
	await logoutUser(readRefreshCookie(req));

	clearRefreshCookie(res);

	res.status(204).send();
}

// Return the currently authenticated PlanBoard user
export function me(_req: Request, res: Response): void {
	// Read the synchronized user from the authentication middleware
	const user = res.locals.user;

	// Ensure the authenticated user context is available
	if (!user) {
		throw createHttpError(500, "Authentication context is missing");
	}

	// Return the authenticated user's public profile
	res.status(200).json({ user });
}
