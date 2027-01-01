import { useState } from "react";

import {
	CalendarBlankIcon,
	FolderPlusIcon,
	PlusIcon,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

import { useDialogFocus } from "@/lib/use-dialog-focus";
import { getLocalDateInputValue } from "@/lib/date-utils";

import TaskFormDialog from "@/features/tasks/TaskFormDialog";
import ProjectFormDialog from "@/features/projects/ProjectFormDialog";

// Format the current local calendar date.
const dashboardDateFormatter = new Intl.DateTimeFormat("en", {
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric",
});

// Display the dashboard greeting and quick creation actions.
export default function DashboardHeader({ greeting, displayName, now }) {
	// Track the active creation dialog.
	const [activeDialog, setActiveDialog] = useState(null);

	// Preserve accessible dialog focus restoration.
	const { fallbackRef, rememberOpener, restoreFocus } = useDialogFocus();

	// Open the selected creation dialog.
	function openDialog(event, dialog) {
		rememberOpener(event.currentTarget);

		setActiveDialog(dialog);
	}

	// Close the active dialog.
	function handleDialogOpenChange(open) {
		if (!open) {
			setActiveDialog(null);
		}
	}

	return (
		<div className="flex min-w-0 flex-col gap-3">
			{/* Responsive dashboard welcome header. */}
			<header className="flex min-w-0 flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:justify-between">
				{/* Personalized greeting and local date. */}
				<div className="min-w-0 space-y-2">
					<h1 className="min-w-0 wrap-break-word text-2xl font-semibold tracking-tight sm:text-3xl">
						{greeting}, {displayName}
					</h1>

					<div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
						<CalendarBlankIcon
							aria-hidden="true"
							className="size-4 shrink-0"
						/>

						<time
							dateTime={getLocalDateInputValue(now)}
							className="min-w-0 wrap-break-word">
							{dashboardDateFormatter.format(now)}
						</time>
					</div>
				</div>

				{/* Quick workspace creation actions. */}
				<div className="flex min-w-0 flex-wrap items-center gap-2 @2xl:shrink-0">
					{/* Create a project. */}
					<Button
						type="button"
						variant="outline"
						aria-haspopup="dialog"
						className="min-h-11 min-w-0 flex-1 rounded-lg px-3 font-medium whitespace-normal shadow-none @2xl:flex-none"
						onClick={(event) => openDialog(event, "project")}>
						<FolderPlusIcon aria-hidden="true" />
						New project
					</Button>

					{/* Create a task. */}
					<Button
						ref={fallbackRef}
						type="button"
						aria-haspopup="dialog"
						className="min-h-11 min-w-0 flex-1 rounded-lg px-3 font-medium whitespace-normal shadow-none @2xl:flex-none"
						onClick={(event) => openDialog(event, "task")}>
						<PlusIcon aria-hidden="true" />
						New task
					</Button>
				</div>
			</header>

			{/* Reuse the existing task creation dialog. */}
			<TaskFormDialog
				open={activeDialog === "task"}
				onOpenChange={handleDialogOpenChange}
				onCloseAutoFocus={restoreFocus}
			/>

			{/* Reuse the existing project creation dialog. */}
			<ProjectFormDialog
				open={activeDialog === "project"}
				onOpenChange={handleDialogOpenChange}
				onCloseAutoFocus={restoreFocus}
			/>
		</div>
	);
}
