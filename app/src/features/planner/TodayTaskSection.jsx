import { memo, useId } from "react";

import {
	ClockIcon,
	SunIcon,
	CheckCircleIcon,
	CaretDownIcon,
} from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { cn } from "@/lib/utils";

import { getProjectColor } from "../projects/project-colors";

import TaskListItem from "../tasks/TaskListItem";

// Define semantic styles for daily planner sections.
const SECTION_VARIANTS = {
	today: {
		icon: SunIcon,

		title: "text-task-in-progress",

		count: "bg-task-in-progress/10 text-task-in-progress",
	},

	overdue: {
		icon: ClockIcon,

		title: "text-task-overdue",

		count: "bg-task-overdue/10 text-task-overdue",
	},

	completed: {
		icon: CheckCircleIcon,

		title: "text-task-done",

		count: "bg-task-done/10 text-task-done",
	},
};

// Display tasks belonging to a daily planner section.
function TodayTaskSection({
	title,
	tasks,
	now,
	projectMap,
	projectsLoading = false,
	variant = "today",
	onEdit,
	rescheduleFocusRef,
	enableRescheduling = false,
	onDelete,
}) {
	// Generate an accessible section heading ID.
	const headingId = useId();

	// Resolve the requested section variant.
	const styles = SECTION_VARIANTS[variant] ?? SECTION_VARIANTS.today;

	// Resolve the configured section icon.
	const SectionIcon = styles.icon;

	// Allow completed task sections to be collapsed.
	const isCollapsible = variant === "completed";

	// Hide empty sections to keep the planner clean.
	if (tasks.length === 0) {
		return null;
	}

	return (
		<section
			aria-labelledby={headingId}
			data-slot="planner-task-section"
			className="min-w-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
			{/* Keep task sections expanded initially. */}
			<Collapsible defaultOpen>
				{/* Display the compact section heading. */}
				<div
					className={cn(
						"flex min-w-0 items-center justify-between gap-3 px-3 sm:px-4",

						isCollapsible ? "py-1" : "py-3",
					)}>
					{/* Display the semantic section icon and title. */}
					<h2
						id={headingId}
						className={cn(
							"flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold",

							styles.title,
						)}>
						<SectionIcon
							weight="duotone"
							aria-hidden="true"
							className="size-[18px] shrink-0"
						/>

						<span className="min-w-0 wrap-break-word">{title}</span>
					</h2>

					{/* Display the task count and collapse action. */}
					<div className="flex shrink-0 items-center gap-1.5">
						{/* Keep the task count visible when collapsed. */}
						<Badge
							variant="outline"
							className={cn(
								"min-w-6 rounded-md border-transparent tabular-nums",

								styles.count,
							)}>
							{tasks.length}
						</Badge>

						{/* Allow completed task sections to collapse. */}
						{isCollapsible && (
							<CollapsibleTrigger asChild>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label="Toggle completed tasks"
									className="group size-11 shrink-0 rounded-md shadow-none">
									<CaretDownIcon
										weight="bold"
										aria-hidden="true"
										className="size-4 text-muted-foreground group-data-[state=open]:rotate-180"
									/>
								</Button>
							</CollapsibleTrigger>
						)}
					</div>
				</div>

				{/* Preserve task components when the section is collapsed. */}
				<CollapsibleContent
					forceMount
					className="border-t border-border data-[state=closed]:hidden">
					{/* Render interactive task rows. */}
					<ul
						aria-labelledby={headingId}
						className="divide-y divide-border">
						{tasks.map((task) => {
							// Find the associated project efficiently.
							const project = projectMap.get(task.projectId);

							// Resolve the project label for each state.
							const projectName =
								project?.name ??
								(!task.projectId
									? "No project"
									: projectsLoading
										? "Loading project..."
										: "Project unavailable");

							// Resolve a valid project icon color.
							const projectColor = getProjectColor(
								project?.color,
							);

							return (
								<TaskListItem
									key={task.id}
									task={task}
									now={now}
									projectName={projectName}
									projectColor={projectColor}
									onEdit={onEdit}
									rescheduleFocusRef={rescheduleFocusRef}
									enableRescheduling={
										enableRescheduling && !isCollapsible
									}
									onDelete={onDelete}
								/>
							);
						})}
					</ul>
				</CollapsibleContent>
			</Collapsible>
		</section>
	);
}

// Avoid unnecessary renders when props remain unchanged.
export default memo(TodayTaskSection);
