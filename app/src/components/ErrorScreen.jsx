import { useId } from "react";
import { WarningCircleIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { usePageTitle } from "@/lib/use-page-title";

// Display a shared, theme-aware error screen.
export default function ErrorScreen({
	title,
	description,
	fullScreen = true,
	children,
}) {
	// Set the title only when the error owns the full page.
	usePageTitle(fullScreen ? title : null);

	// Associate the screen with its accessible heading.
	const headingId = useId();

	// Use a main landmark only outside the workspace layout.
	const Container = fullScreen ? "main" : "section";

	return (
		<Container
			aria-labelledby={headingId}
			className={cn(
				"grid place-items-center px-6 py-12",

				fullScreen ? "min-h-svh bg-background" : "min-h-[50vh]",
			)}>
			<div className="w-full max-w-sm space-y-6 text-center">
				{/* Error indicator */}
				<div className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted">
					<WarningCircleIcon
						className="size-7 text-muted-foreground"
						aria-hidden="true"
					/>
				</div>

				{/* Announce the error without exposing internal details. */}
				<div
					role="alert"
					className="space-y-2">
					<h1
						id={headingId}
						className="text-2xl font-semibold tracking-tight">
						{title}
					</h1>

					<p className="text-sm leading-relaxed text-muted-foreground">
						{description}
					</p>
				</div>

				{/* Allow the caller to provide recovery actions. */}
				<div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
					{children}
				</div>
			</div>
		</Container>
	);
}
