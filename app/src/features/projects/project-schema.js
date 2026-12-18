import { z } from "zod";

// The API accepts any #rrggbb; the picker offers these six
export const PROJECT_COLORS = [
	"#6366f1",
	"#10b981",
	"#f59e0b",
	"#ef4444",
	"#3b82f6",
	"#ec4899",
];

export const projectFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Name must be at least 1 character")
		.max(80, "Name must be at most 80 characters"),
	description: z
		.string()
		.trim()
		.max(500, "Description must be at most 500 characters"),
    color: z.enum(PROJECT_COLORS, "Pick a color")
});

