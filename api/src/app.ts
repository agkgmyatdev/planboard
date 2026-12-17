import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env.js";
import type { Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth.js";
import { projectRouter } from "./routes/project.js";
import { taskRouter } from "./routes/task.js";
import { isHttpError } from "./lib/errors/httpError.js";

export const app = express();

// Trust the first proxy so we see the real client IP in production
if (env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(helmet()); // Set secure HTTP headers
app.use(cors({ origin: env.CLIENT_URL, credentials: true })); // Only our own frontend may call this API from a browser

// Limit each IP to 300 requests per 15 minutes
const rateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
    standardHeaders: "draft-8", // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
    ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
});

app.use(rateLimiter);

app.use(express.json({ limit: "10kb" })); // Parse JSON bodies, reject payloads over 10kb

app.use(express.urlencoded({ extended: false, limit: "10kb" }));

app.use(cookieParser()); // Read cookies into req.cookies

app.get("/api/health", (req, res) => {
    res.status(200).json({ message: "Planora API is running..." });
});

app.use("/api/auth", authRouter);

app.use("/api/projects", projectRouter);
app.use("/api/tasks", taskRouter);

app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        next(error);
        return;
    }
    if (isHttpError(error)) {
        res.status(error.status).json({ message: error.message });
        return;
    }
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
});
