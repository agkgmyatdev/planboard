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
			{/* Announce active mutations without interrupting the user. */}
			<p
				role="status"
				aria-atomic="true"
				className={cn(
					"min-w-0 wrap-break-word text-sm leading-relaxed text-muted-foreground",

					statusClassName,

					(!isPending || !showPending) && "sr-only",
				)}>
				{isPending ? pendingMessage : ""}
			</p>

			{/* Announce failures through a persistent alert region. */}
			<p
				role="alert"
				aria-atomic="true"
				className={cn(
					"min-w-0 wrap-break-word text-sm leading-relaxed text-destructive",

					errorClassName,

					!error && "sr-only",
				)}>
				{error}
			</p>
		</>
	);
}
