import { cn } from "@/lib/utils";

// Keep mutation feedback mounted outside busy content.
export default function MutationFeedback({
	isPending = false,
	pendingMessage,
	errorMessage = "",
	showPending = false,
	statusClassName,
	errorClassName,
}) {
	// Clear old errors while retrying.
	const error = isPending ? "" : errorMessage;

	return (
		<>
			{/* Announce an active mutation without interrupting the user. */}
			<p
				role="status"
				aria-atomic="true"
				className={cn(
					"text-sm text-muted-foreground",
					statusClassName,
					(!isPending || !showPending) && "sr-only",
				)}>
				{isPending ? pendingMessage : ""}
			</p>

			{/* Announce mutation failures through a persistent alert region. */}
			<p
				role="alert"
				aria-atomic="true"
				className={cn(
					"text-sm text-destructive",
					errorClassName,
					!error && "sr-only",
				)}>
				{error}
			</p>
		</>
	);
}
