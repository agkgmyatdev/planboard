import { cn } from "@/lib/utils";

// Keep the same live region mounted across resource state changes.
export default function ResourceStatus({ message, visible = false }) {
	return (
		<p
			role="status"
			aria-atomic="true"
			className={cn(
				"min-w-0 wrap-break-word text-sm leading-relaxed text-muted-foreground",

				!visible && "sr-only",
			)}>
			{message}
		</p>
	);
}
