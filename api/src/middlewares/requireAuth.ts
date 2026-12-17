import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../lib/auth/tokens.js";
// Blocks the request unless a valid access token is sent
export function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction,
): void {
    const header = req.headers.authorization ?? "";

    if (!header.startsWith("Bearer ")) {
        res.status(401).json({ message: "Authentication required" });
        return;
    }
    const token = header.slice(7); // Cut off the "Bearer " prefix (7 characters)
    const userId = verifyAccessToken(token);

    if (!userId) {
        res.status(401).json({ message: "Invalid or expired token" });
        return;
    }

    res.locals.userId = userId;
    next();
}

// Reads the user id that requireAuth stored for this request
export function getAuthUserId(res: Response): string {
    return res.locals.userId as string;
}
