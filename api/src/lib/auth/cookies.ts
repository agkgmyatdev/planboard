import type { CookieOptions, Response, Request } from "express";
import { env } from "../../config/env.js";

export const REFRESH_COOKIE_NAME = "refresh_token";

const isProduction = env.NODE_ENV === "production";
const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;
const REFRECH_COOKIE_MAX_AGE =
    env.REFRESH_TOKEN_EXPIRES_IN_DAYS * ONE_DAY_IN_MS;

// Cross-site cookies need "none"; local development can use "lax"
const SAME_SITE = isProduction ? "none" : "lax";

// Set and clear must use the same options, or the browser keeps the cookie
const refreshCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: SAME_SITE,
    path: "/api/auth",
};

export function setRefreshCookie(res: Response, token: string): void {
    res.cookie(REFRESH_COOKIE_NAME, token, {
        ...refreshCookieOptions,
        maxAge: REFRECH_COOKIE_MAX_AGE,
    });
}

export function clearRefreshCookie(res: Response): void {
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
}

// Returns the refresh token from the cookie, or "" if it is missing
export function readRefreshCookie(req: Request): string {
    const value = req.cookies[REFRESH_COOKIE_NAME];
    return typeof value === "string" ? value : "";
}
