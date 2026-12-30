import { memo, useId } from "react";

import { cn } from "@/lib/utils";

import { getProjectColor } from "../projects/project-colors";

import TaskListItem from "../tasks/TaskListItem";

// Define semantic colors for planner sections.
const SECTION_STYLES = {
	default: "text-foreground",
	overdue: "text-task-overdue",
	completed: "text-task-done",
};

// Display tasks belonging to a daily planner section.
function TodayTaskSection({
	title,
	tasks,
	now,
	projectMap,
	projectsLoading = false,
	variant = "default",
	onEdit,
	rescheduleFocusRef,
	enableRescheduling = false,
	onDelete,
}) {
	// Generate an accessible section heading ID.
	const headingId = useId();

	// Hide empty sections to keep the planner clean.
	if (tasks.length === 0) {
		return null;
	}

	return (
		<section
			aria-labelledby={headingId}
			className="min-w-0 overflow-hidden rounded-xl border bg-card">
			{/* Display the section heading and task count. */}
			<div className="flex items-center justify-between gap-3 border-b px-4 py-3">
				<h2
					id={headingId}
					className={cn(
						"text-sm font-semibold",
						SECTION_STYLES[variant] ?? SECTION_STYLES.default,
					)}>
					{title}
				</h2>

				<span className="rounded-md bg-muted px-2 py-1 text-xs font-medium tabular-nums text-muted-foreground">
					{tasks.length}
				</span>
			</div>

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
					const projectColor = getProjectColor(project?.color);

					return (
						<TaskListItem
							key={task.id}
							task={task}
							now={now}
							projectName={projectName}
							projectColor={projectColor}
							onEdit={onEdit}
							rescheduleFocusRef={rescheduleFocusRef}
							enableRescheduling={enableRescheduling}
							onDelete={onDelete}
						/>
					);
				})}
			</ul>
		</section>
	);
}

// Avoid unnecessary renders when props remain unchanged.
export default memo(TodayTaskSection);
