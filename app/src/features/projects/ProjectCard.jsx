import { useRef } from "react";

import {
	FolderSimpleIcon,
	CaretDownIcon,
	DotsThreeIcon,
	PencilSimpleIcon,
	TrashIcon,
} from "@phosphor-icons/react";

import { DEFAULT_PROJECT_COLOR, getProjectColor } from "./project-colors";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import { cn } from "@/lib/utils";

// Display an expandable project card.
export default function ProjectCard({ project, stats, onEdit, onDelete }) {
	// Preserve the action button for dialog focus restoration.
	const actionsRef = useRef(null);

	// Store the action until the dropdown has closed.
	const pendingAction = useRef(null);

	// Format the project creation date.
	const createdOn = new Date(project.createdAt).toLocaleDateString();

	// Resolve the configured project color.
	const projectColor =
		getProjectColor(project.color) ?? DEFAULT_PROJECT_COLOR;

	// Determine whether all project tasks are completed.
	const isComplete =
		stats != null &&
		stats.totalTasks > 0 &&
		stats.completedTasks === stats.totalTasks;

	return (
		<Card className="min-w-0 gap-0 border py-0 shadow-none ring-0">
			{/* Keep project details collapsed initially */}
			<Collapsible>
				{/* Project heading and actions */}
				<div className="flex min-w-0 items-center">
					<h2 className="min-w-0 flex-1">
						<CollapsibleTrigger asChild>
							<button
								type="button"
								className="group flex w-full min-w-0 items-center gap-3 p-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
								{/* Display the configured project color */}
								<span
									className="flex size-11 shrink-0 items-center justify-center rounded-lg"
									style={{
										backgroundColor: `${projectColor}20`,
									}}>
									<FolderSimpleIcon
										weight="duotone"
										color={projectColor}
										className="size-6"
										aria-hidden="true"
									/>
								</span>

								{/* Project name and task count */}
								<span className="min-w-0 flex-1 space-y-1">
									<span className="block wrap-break-word text-base font-semibold tracking-tight">
										{project.name}
									</span>

									<span className="block text-xs text-muted-foreground">
										{stats
											? `${stats.totalTasks} ${
													stats.totalTasks === 1
														? "task"
														: "tasks"
												}`
											: `Created ${createdOn}`}
									</span>
								</span>

								{/* Rotate the indicator when expanded */}
								<CaretDownIcon
									className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
									aria-hidden="true"
								/>
							</button>
						</CollapsibleTrigger>
					</h2>

					{/* Project actions dropdown */}
					<div className="shrink-0 pr-3">
						<DropdownMenu modal={false}>
							<DropdownMenuTrigger asChild>
								<Button
									ref={actionsRef}
									type="button"
									variant="ghost"
									size="icon"
									className="size-11"
									aria-label={`Actions for ${project.name}`}>
									<DotsThreeIcon
										weight="bold"
										aria-hidden="true"
									/>
								</Button>
							</DropdownMenuTrigger>

							<DropdownMenuContent
								align="end"
								className="w-40"
								onCloseAutoFocus={(event) => {
									// Read and clear the selected action.
									const action = pendingAction.current;

									pendingAction.current = null;

									// Transfer focus to the requested dialog.
									if (action) {
										event.preventDefault();

										action();
									}
								}}>
								{/* Open the project edit dialog */}
								<DropdownMenuItem
									onSelect={() => {
										pendingAction.current = () =>
											onEdit(project, actionsRef.current);
									}}>
									<PencilSimpleIcon aria-hidden="true" />
									Edit project
								</DropdownMenuItem>

								<DropdownMenuSeparator />

								{/* Open the delete confirmation dialog */}
								<DropdownMenuItem
									variant="destructive"
									onSelect={() => {
										pendingAction.current = () =>
											onDelete(
												project,
												actionsRef.current,
											);
									}}>
									<TrashIcon aria-hidden="true" />
									Delete project
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</div>

				{/* Keep completion progress visible when collapsed */}
				{stats && (
					<div className="space-y-2 px-4 pb-4">
						{/* Display completion count and percentage */}
						<div className="flex items-center justify-between gap-2">
							<p className="text-xs text-muted-foreground">
								{stats.totalTasks === 0
									? "No tasks yet"
									: `${stats.completedTasks} of ${stats.totalTasks} tasks completed`}
							</p>

							<span
								className={cn(
									"text-sm font-semibold tabular-nums",
									isComplete &&
										"text-emerald-600 dark:text-emerald-400",
								)}>
								{stats.percentage}%
							</span>
						</div>

						{/* Display the current project completion progress */}
						<Progress
							value={stats.percentage}
							aria-label={`${project.name} completion progress`}
							className={cn(
								"h-2 w-full",
								isComplete &&
									"**:data-[slot=progress-indicator]:bg-emerald-600",
							)}
						/>

						{/* Notify the user when all tasks are completed */}
						{isComplete && (
							<p
								role="status"
								className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
								All tasks completed
							</p>
						)}
					</div>
				)}

				{/* Display additional project details when expanded */}
				<CollapsibleContent className="border-t">
					<div className="space-y-4 p-4">
						{/* Project description */}
						<div className="space-y-2">
							<h3 className="text-sm font-medium">Description</h3>

							<p className="wrap-break-word whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
								{project.description ||
									"No description provided."}
							</p>
						</div>

						{/* Display detailed task statistics */}
						{stats && (
							<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
								{/* Total tasks */}
								<div className="rounded-lg border bg-muted/30 p-3">
									<p className="text-xs text-muted-foreground">
										Total tasks
									</p>

									<p className="mt-1 text-xl font-semibold tabular-nums">
										{stats.totalTasks}
									</p>
								</div>

								{/* Completed tasks */}
								<div className="rounded-lg border bg-muted/30 p-3">
									<p className="text-xs text-muted-foreground">
										Completed
									</p>

									<p className="mt-1 text-xl font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
										{stats.completedTasks}
									</p>
								</div>

								{/* Remaining tasks */}
								<div className="rounded-lg border bg-muted/30 p-3">
									<p className="text-xs text-muted-foreground">
										Remaining
									</p>

									<p className="mt-1 text-xl font-semibold tabular-nums">
										{stats.remainingTasks}
									</p>
								</div>
							</div>
						)}

						{/* Project creation date */}
						<p className="text-xs text-muted-foreground">
							Created {createdOn}
						</p>
					</div>
				</CollapsibleContent>
			</Collapsible>
		</Card>
	);
}
