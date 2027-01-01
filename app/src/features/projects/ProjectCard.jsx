import { useRef } from "react";

import {
	FolderSimpleIcon,
	CaretDownIcon,
	DotsThreeIcon,
	PencilSimpleIcon,
	TrashIcon,
} from "@phosphor-icons/react";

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

import { DEFAULT_PROJECT_COLOR, getProjectColor } from "./project-colors";

import { getProjectStatus } from "./project-utils";

// Define theme-aware styles for derived project statuses.
const PROJECT_STATUS_STYLES = {
	empty: {
		label: "No tasks",
		className: "bg-muted text-muted-foreground",
	},

	"not-started": {
		label: "Not started",
		className: "bg-task-todo/10 text-task-todo",
	},

	"in-progress": {
		label: "In progress",
		className: "bg-task-in-progress/10 text-task-in-progress",
	},

	completed: {
		label: "All tasks completed",
		className: "bg-task-done/10 text-task-done",
	},

	unknown: {
		label: "Unavailable",
		className: "bg-muted text-muted-foreground",
	},
};

// Display a compact, expandable project card.
export default function ProjectCard({ project, stats, onEdit, onDelete }) {
	// Preserve the action button for dialog focus restoration.
	const actionsRef = useRef(null);

	// Store the requested action until the dropdown closes.
	const pendingAction = useRef(null);

	// Format the project creation date.
	const createdOn = new Date(project.createdAt).toLocaleDateString();

	// Resolve the configured project color.
	const projectColor =
		getProjectColor(project.color) ?? DEFAULT_PROJECT_COLOR;

	// Resolve the project status using shared business logic.
	const status = getProjectStatus(stats);

	const statusStyle = PROJECT_STATUS_STYLES[status];

	const isComplete = status === "completed";

	return (
		<Card
			size="sm"
			className="@container min-w-0 gap-0 rounded-lg border border-border bg-card py-0 shadow-none ring-0">
			{/* Keep additional project details collapsed initially. */}
			<Collapsible>
				{/* Display the project heading and actions. */}
				<div className="flex min-w-0 items-center">
					<h2 className="min-w-0 flex-1">
						<CollapsibleTrigger asChild>
							<button
								type="button"
								className="group/project flex min-h-16 w-full min-w-0 items-center gap-2.5 p-3 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
								{/* Display the configured project icon. */}
								<span
									className="flex size-9 shrink-0 items-center justify-center rounded-md"
									style={{
										backgroundColor: `${projectColor}20`,
									}}>
									<FolderSimpleIcon
										weight="duotone"
										color={projectColor}
										className="size-5"
										aria-hidden="true"
									/>
								</span>

								{/* Display the project name. */}
								<span className="min-w-0 flex-1">
									<span className="block wrap-break-word text-sm font-semibold tracking-tight sm:text-base">
										{project.name}
									</span>
								</span>

								{/* Indicate the current expansion state. */}
								<CaretDownIcon
									className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/project:rotate-180"
									aria-hidden="true"
								/>
							</button>
						</CollapsibleTrigger>
					</h2>

					{/* Display the project actions dropdown. */}
					<div className="shrink-0 pr-2">
						<DropdownMenu modal={false}>
							<DropdownMenuTrigger asChild>
								<Button
									ref={actionsRef}
									type="button"
									variant="ghost"
									size="icon"
									className="size-11 rounded-md text-muted-foreground hover:text-foreground"
									aria-label={`Actions for ${project.name}`}>
									<DotsThreeIcon
										weight="bold"
										className="size-5"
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
								{/* Open the project edit dialog. */}
								<DropdownMenuItem
									onSelect={() => {
										pendingAction.current = () =>
											onEdit(project, actionsRef.current);
									}}>
									<PencilSimpleIcon aria-hidden="true" />
									Edit project
								</DropdownMenuItem>

								<DropdownMenuSeparator />

								{/* Open the project deletion dialog. */}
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

				{/* Keep project status and progress visible when collapsed. */}
				<div className="min-w-0 space-y-2 px-3 pb-3">
					<div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
						{/* Display the derived project status. */}
						<span
							role="status"
							className={cn(
								"inline-flex max-w-full items-center rounded-md px-2 py-1 text-xs font-medium wrap-break-word",

								statusStyle.className,
							)}>
							{statusStyle.label}
						</span>

						{/* Display the completed task count. */}
						{stats && (
							<span className="min-w-0 text-xs text-muted-foreground">
								{stats.totalTasks === 0
									? "No tasks yet"
									: `${stats.completedTasks} of ${stats.totalTasks} tasks completed`}
							</span>
						)}

						{/* Display the completion percentage. */}
						{stats && (
							<span
								className={cn(
									"ml-auto shrink-0 text-sm font-semibold tabular-nums",

									isComplete && "text-task-done",
								)}>
								{stats.percentage}%
							</span>
						)}
					</div>

					{/* Display progress only when statistics are available. */}
					{stats && (
						<Progress
							value={stats.percentage}
							aria-label={`${project.name} completion progress`}
							className="h-1.5 w-full **:data-[slot=progress-indicator]:bg-task-done **:data-[slot=progress-indicator]:transition-none"
						/>
					)}
				</div>

				{/* Display additional project details when expanded. */}
				<CollapsibleContent className="border-t border-border">
					<div className="min-w-0 space-y-4 bg-muted/20 p-3 sm:p-4">
						{/* Display the project description. */}
						<div className="min-w-0 space-y-1.5">
							<h3 className="text-sm font-medium">Description</h3>

							<p className="wrap-break-word whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
								{project.description ||
									"No description provided."}
							</p>
						</div>

						{/* Display detailed project task statistics. */}
						{stats && (
							<dl className="grid min-w-0 grid-cols-2 gap-2 @sm:grid-cols-3">
								{/* Total tasks. */}
								<div className="min-w-0 rounded-md border border-border bg-card p-3">
									<dt className="wrap-break-word text-xs text-muted-foreground">
										Total tasks
									</dt>

									<dd className="mt-1 wrap-break-word text-lg font-semibold tabular-nums">
										{stats.totalTasks}
									</dd>
								</div>

								{/* Completed tasks. */}
								<div className="min-w-0 rounded-md border border-border bg-card p-3">
									<dt className="wrap-break-word text-xs text-muted-foreground">
										Completed
									</dt>

									<dd className="mt-1 wrap-break-word text-lg font-semibold text-task-done tabular-nums">
										{stats.completedTasks}
									</dd>
								</div>

								{/* Remaining tasks. */}
								<div className="min-w-0 rounded-md border border-border bg-card p-3">
									<dt className="wrap-break-word text-xs text-muted-foreground">
										Remaining
									</dt>

									<dd className="mt-1 wrap-break-word text-lg font-semibold tabular-nums">
										{stats.remainingTasks}
									</dd>
								</div>
							</dl>
						)}

						{/* Display the project creation date. */}
						<p className="text-xs text-muted-foreground">
							Created {createdOn}
						</p>
					</div>
				</CollapsibleContent>
			</Collapsible>
		</Card>
	);
}
