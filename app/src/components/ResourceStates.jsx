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

			<h2 className="font-semibold">{title}</h2>

			<p
				className={cn(
					"text-sm text-muted-foreground",
					descriptionClassName,
				)}>
				{description}
			</p>

			{children}
		</div>
	);
}

// Display a blocking error when resource data is unavailable.
export function ResourceErrorState({ title, onRetry, isFetching = false }) {
	return (
		<div
			role="alert"
			className="flex flex-col items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-6">
			<h2 className="font-semibold">{title}</h2>

			<p className="text-sm text-muted-foreground">
				Something went wrong. Please try again.
			</p>

			<Button
				type="button"
				variant="outline"
				disabled={isFetching}
				onClick={onRetry}>
				Try again
			</Button>
		</div>
	);
}

// Display a recoverable query error without removing available content.
export function ResourceRetryNotice({ message, onRetry, isFetching = false }) {
	return (
		<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
			<p
				role="alert"
				className="flex-1 text-sm text-muted-foreground">
				{message}
			</p>

			<Button
				type="button"
				variant="outline"
				size="sm"
				disabled={isFetching}
				onClick={onRetry}>
				Retry
			</Button>
		</div>
	);
}

// Display a recoverable query error without removing available content.
export function ResourceRetryNotice({ message, onRetry, isFetching = false }) {
	return (
		<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
			<p
				role="alert"
				className="flex-1 text-sm text-muted-foreground">
				{message}
			</p>

			<Button
				type="button"
				variant="outline"
				size="sm"
				disabled={isFetching}
				onClick={onRetry}>
				Retry
			</Button>
		</div>
	);
}
