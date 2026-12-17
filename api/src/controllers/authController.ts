import type { Response, Request } from "express";
import {
    clearRefreshCookie,
    readRefreshCookie,
    setRefreshCookie,
} from "../lib/auth/cookies.js";
import { registerUser } from "../services/auth/register.js";
import { loginUser } from "../services/auth/login.js";
import { refreshSession } from "../services/auth/refresh.js";
import { logoutUser } from "../services/auth/logout.js";
import { getCurrentUser } from "../services/user/me.js";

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

export async function me(req: Request, res: Response): Promise<void> {
    // Set by requireAuth after the token was verified
    const userId = res.locals.userId as string;
    const user = await getCurrentUser(userId);

    res.status(200).json({ user });
}
