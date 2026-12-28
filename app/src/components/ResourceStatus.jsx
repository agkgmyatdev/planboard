import { cn } from "@/lib/utils";

// Keep the same live region mounted across resource state changes.
export default function ResourceStatus({ message, visible = false }) {
	return (
		<p
			role="status"
			aria-atomic="true"
			className={cn(
				"text-sm text-muted-foreground",
				!visible && "sr-only",
			)}>
			{message}
		</p>
	);
}
