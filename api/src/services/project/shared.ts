import { createHttpError } from "../../lib/errors/httpError.js";

// The project fields we send back to the client
export const projectSelect = {
    id: true,
    name: true,
    description: true,
    color: true,
    createdAt: true,
    updatedAt: true,
} as const;

export function projectNotFoundError() {
    return createHttpError(404, "Project not found");
}
