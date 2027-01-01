import { SpinnerIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

// Display a theme-aware and accessible loading state.
export default function PageLoader({ fullScreen = true }) {
	return (
		<div
			className={cn(
				"grid w-full min-w-0 place-items-center px-4 py-8",

				fullScreen ? "min-h-svh bg-background" : "min-h-[40vh]",
			)}>
			{/* Announce the loading state to assistive technology. */}
			<div
				role="status"
				aria-atomic="true"
				className="flex min-w-0 flex-col items-center gap-3 text-center">
				{/* Display a theme-aware loading indicator. */}
				<div
					aria-hidden="true"
					className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground">
					<SpinnerIcon className="size-6 motion-safe:animate-spin" />
				</div>

				{/* Preserve visible loading feedback. */}
				<span className="text-sm font-medium text-muted-foreground">
					Loading...
				</span>
			</div>
		</div>
	);
}
