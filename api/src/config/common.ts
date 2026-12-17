import { z } from "zod";

// Every :id in a URL must be a valid UUID
export const idParamSchema = z.object({ id: z.uuid() });
