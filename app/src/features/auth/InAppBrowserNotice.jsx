import { useId, useState } from "react";
import { WarningCircleIcon, CopyIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

// Use the public PlanBoard address without private URL parameters.
const PLANBOARD_URL = "https://planboard.from-mm.dev";

// Guide users toward a supported external browser.
export default function InAppBrowserNotice() {
	const headingId = useId();

	// Track clipboard feedback.
	const [copyStatus, setCopyStatus] = useState("idle");

	// Copy the public application URL.
	async function handleCopyLink() {
		setCopyStatus("pending");

		try {
			if (!navigator.clipboard?.writeText) {
				throw new Error("Clipboard unavailable");
			}

			await navigator.clipboard.writeText(PLANBOARD_URL);

			setCopyStatus("copied");
		} catch {
			// Keep manual copying available when clipboard access fails.
			setCopyStatus("failed");
		}
	}

	return (
		<section
			aria-labelledby={headingId}
			className="min-w-0 space-y-3 rounded-lg border border-border bg-muted/40 p-4">
			{/* Browser compatibility information. */}
			<div className="flex items-start gap-3">
				<WarningCircleIcon
					aria-hidden="true"
					className="mt-0.5 size-5 shrink-0 text-foreground"
				/>

				<div className="min-w-0 space-y-1.5">
					<h2
						id={headingId}
						className="text-sm font-semibold text-foreground">
						Open PlanBoard in your browser
					</h2>

					<p className="text-sm leading-relaxed text-muted-foreground">
						Google sign-in may not work in this in-app browser. Open
						PlanBoard in Safari or Chrome to continue.
					</p>
				</div>
			</div>

			{/* Keep the address available for manual copying. */}
			<p className="select-all wrap-break-word rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground">
				{PLANBOARD_URL}
			</p>

			{/* Copy the application address. */}
			<Button
				type="button"
				variant="outline"
				disabled={copyStatus === "pending"}
				aria-busy={copyStatus === "pending"}
				onClick={handleCopyLink}
				className="h-auto min-h-10 w-full whitespace-normal rounded-lg py-2 shadow-none">
				<CopyIcon
					aria-hidden="true"
					className="size-4"
				/>
				Copy PlanBoard link
			</Button>

			{/* Announce clipboard results without moving focus. */}
			<p
				role="status"
				aria-atomic="true"
				className={
					copyStatus === "copied" || copyStatus === "failed"
						? "text-xs leading-relaxed text-muted-foreground"
						: "sr-only"
				}>
				{copyStatus === "copied" &&
					"Link copied. Open it in Safari or Chrome."}

				{copyStatus === "failed" &&
					"Unable to copy automatically. Please copy the address above manually."}
			</p>
		</section>
	);
}
