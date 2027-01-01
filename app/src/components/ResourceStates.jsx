import {
	ArrowClockwiseIcon,
	SpinnerIcon,
	WarningCircleIcon,
} from "@phosphor-icons/react";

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
		<div className="flex min-w-0 flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-card px-4 py-10 text-center sm:px-6 sm:py-12">
			{/* Display a decorative resource state icon. */}
			<div
				className={cn(
					"flex shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground",

					filtered ? "size-10" : "size-12",
				)}>
				<Icon
					weight="duotone"
					className={filtered ? "size-5" : "size-6"}
					aria-hidden="true"
				/>
			</div>

			{/* Describe the current resource state. */}
			<div className="min-w-0 space-y-1.5">
				<h2 className="wrap-break-word text-base font-semibold tracking-tight text-foreground">
					{title}
				</h2>

				<p
					className={cn(
						"mx-auto wrap-break-word text-sm leading-relaxed text-muted-foreground",
						descriptionClassName,
					)}>
					{description}
				</p>
			</div>

			{/* Render optional resource actions. */}
			{children && (
				<div className="flex w-full min-w-0 flex-wrap items-center justify-center gap-2 [&>button]:max-w-full [&>button]:whitespace-normal">
					{children}
				</div>
			)}
		</div>
	);
}

// Display a blocking error when resource data is unavailable.
export function ResourceErrorState({ title, onRetry, isFetching = false }) {
	return (
		<div className="@container/resource-error flex min-w-0 flex-col gap-4 rounded-lg border border-destructive/20 bg-destructive/5 p-4 sm:p-5">
			{/* Display the blocking error and its semantic icon. */}
			<div
				role="alert"
				className="flex min-w-0 items-start gap-3">
				<div
					aria-hidden="true"
					className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
					<WarningCircleIcon
						weight="duotone"
						className="size-5"
					/>
				</div>

				{/* Announce the error without exposing internal details. */}
				<div className="min-w-0 flex-1 space-y-1.5">
					<h2 className="wrap-break-word text-base font-semibold tracking-tight text-foreground">
						{title}
					</h2>

					<p className="wrap-break-word text-sm leading-relaxed text-muted-foreground">
						Something went wrong. Please try again.
					</p>
				</div>
			</div>

			{/* Announce an active retry independently of the error. */}
			<p
				role="status"
				className="sr-only">
				{isFetching ? "Retrying request..." : ""}
			</p>

			{/* Prevent duplicate retries while fetching. */}
			<div className="flex min-w-0 @sm/resource-error:pl-[3.25rem]">
				<Button
					type="button"
					variant="outline"
					disabled={isFetching}
					onClick={onRetry}
					className="min-h-11 w-full rounded-lg px-4 whitespace-normal shadow-none @sm/resource-error:w-auto">
					{isFetching ? (
						<SpinnerIcon
							className="size-4 shrink-0 motion-safe:animate-spin"
							aria-hidden="true"
						/>
					) : (
						<ArrowClockwiseIcon
							className="size-4 shrink-0"
							aria-hidden="true"
						/>
					)}

					{isFetching ? "Retrying..." : "Try again"}
				</Button>
			</div>
		</div>
	);
}

// Display a recoverable query error without removing available content.
export function ResourceRetryNotice({ message, onRetry, isFetching = false }) {
	return (
		<div className="@container/resource-notice flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-3 @sm/resource-notice:flex-row @sm/resource-notice:items-center">
			{/* Announce the recoverable error. */}
			<div className="flex min-w-0 flex-1 items-start gap-2.5">
				<WarningCircleIcon
					weight="duotone"
					className="size-5 shrink-0 text-muted-foreground"
					aria-hidden="true"
				/>

				<p
					role="alert"
					className="min-w-0 flex-1 wrap-break-word text-sm leading-relaxed text-muted-foreground">
					{message}
				</p>
			</div>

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
				onClick={onRetry}
				className="min-h-11 w-full rounded-lg px-3 shadow-none @sm/resource-notice:w-auto">
				{isFetching ? (
					<SpinnerIcon
						className="size-4 shrink-0 motion-safe:animate-spin"
						aria-hidden="true"
					/>
				) : (
					<ArrowClockwiseIcon
						className="size-4 shrink-0"
						aria-hidden="true"
					/>
				)}

				{isFetching ? "Retrying..." : "Retry"}
			</Button>
		</div>
	);
}
