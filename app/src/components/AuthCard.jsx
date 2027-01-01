import { useId } from "react";

import { usePageTitle } from "@/lib/use-page-title";

import BrandIcon from "./BrandIcon";

// Shared PlanBoard branding.
function Brand() {
	return (
		<div className="flex items-center justify-center gap-2.5">
			{/* Display the existing PlanBoard logo. */}
			<BrandIcon className="size-10" />

			{/* PlanBoard wordmark. */}
			<span className="text-2xl font-semibold tracking-tight text-foreground">
				PlanBoard
			</span>
		</div>
	);
}

// Shared authentication layout.
export default function AuthCard({
	pageTitle,
	title,
	description,
	children,
	footer,
}) {
	// Generate an accessible heading identifier.
	const headingId = useId();

	// Set the browser page title.
	usePageTitle(pageTitle ?? title);

	return (
		<main className="flex min-h-svh flex-col items-center bg-background px-5 py-8 text-foreground sm:px-6 sm:py-12">
			{/* Compact and responsive authentication container. */}
			<section
				aria-labelledby={headingId}
				className="my-auto flex w-full max-w-[360px] flex-col gap-6">
				{/* Shared PlanBoard branding. */}
				<Brand />

				{/* Authentication page heading. */}
				<header className="flex flex-col gap-2 text-center">
					<h1
						id={headingId}
						className="text-2xl font-semibold tracking-tight sm:text-[28px]">
						{title}
					</h1>

					{description && (
						<p className="text-sm leading-relaxed text-muted-foreground">
							{description}
						</p>
					)}
				</header>

				{/* Render the page-specific authentication form. */}
				<div className="flex min-w-0 flex-col gap-3 text-sm">
					{children}
				</div>

				{/* Display optional authentication navigation. */}
				{footer && (
					<footer className="text-center text-sm leading-relaxed text-muted-foreground">
						{footer}
					</footer>
				)}
			</section>
		</main>
	);
}
