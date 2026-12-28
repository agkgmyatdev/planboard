import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

// Display an empty collection or an empty filtered result.
export function ResourceEmptyState({
	icon: Icon,
	title,
	description,
	filtered = false,
	descriptionClassName = "max-w-xs",
	children,
}) {
	return (
		<div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
			{/* Display the appropriate decorative icon. */}
			{filtered ? (
				<Icon
					className="size-9 text-muted-foreground"
					aria-hidden="true"
				/>
			) : (
				<div className="rounded-xl bg-muted p-3">
					<Icon
						className="size-8 text-muted-foreground"
						aria-hidden="true"
					/>
				</div>
			)}

			{/* Describe the empty resource state. */}
			<h2 className="font-semibold">{title}</h2>

			<p
				className={cn(
					"text-sm text-muted-foreground",
					descriptionClassName,
				)}>
				{description}
			</p>

			{/* Render optional resource actions. */}
			{children}
		</div>
	);
}

// Display a blocking error when resource data is unavailable.
export function ResourceErrorState({ title, onRetry, isFetching = false }) {
	return (
		<div className="flex flex-col items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-6">
			{/* Announce the error without including interactive controls. */}
			<div
				role="alert"
				className="space-y-3">
				<h2 className="font-semibold">{title}</h2>

				<p className="text-sm text-muted-foreground">
					Something went wrong. Please try again.
				</p>
			</div>

			{/* Announce an active retry independently of the error. */}
			<p
				role="status"
				className="sr-only">
				{isFetching ? "Retrying request..." : ""}
			</p>

			{/* Prevent duplicate retries while fetching. */}
			<Button
				type="button"
				variant="outline"
				disabled={isFetching}
				onClick={onRetry}>
				{isFetching ? "Retrying..." : "Try again"}
			</Button>
		</div>
	);
}

// Display a recoverable query error without removing available content.
export function ResourceRetryNotice({ message, onRetry, isFetching = false }) {
	return (
		<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
			{/* Announce the recoverable error. */}
			<p
				role="alert"
				className="flex-1 text-sm text-muted-foreground">
				{message}
			</p>

			{/* Keep the retry announcement separate from the error. */}
			<p
				role="status"
				className="sr-only">
				{isFetching ? "Retrying request..." : ""}
			</p>

			{/* Prevent duplicate background refresh requests. */}
			<Button
				type="button"
				variant="outline"
				size="sm"
				disabled={isFetching}
				onClick={onRetry}>
				{isFetching ? "Retrying..." : "Retry"}
			</Button>
		</div>
	);
}
