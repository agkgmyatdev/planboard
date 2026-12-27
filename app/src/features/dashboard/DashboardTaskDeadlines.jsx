import { useMemo } from "react";
import { Link } from "react-router";

import {
	ArrowRightIcon,
	CalendarBlankIcon,
	CheckCircleIcon,
} from "@phosphor-icons/react";

import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import { cn } from "@/lib/utils";

import { getDashboardDeadlineGroups } from "./dashboard-utils";
import DashboardDeadlineTaskItem from "./DashboardDeadlineTaskItem";

// Limit the number of tasks displayed in each group.
const TASK_PREVIEW_LIMIT = 3;

// Define the dashboard deadline groups.
const DEADLINE_GROUPS = [
	{
		key: "overdue",
		label: "Overdue",
		color: "text-task-overdue",
	},
	{
		key: "today",
		label: "Due today",
		color: "text-task-in-progress",
	},
	{
		key: "upcoming",
		label: "Upcoming",
		color: "text-task-todo",
	},
];

// Display upcoming and overdue tasks.
export default function DashboardTaskDeadlines({
	tasksQuery,
	projectsQuery,
	now = new Date(),
}) {
	// Preserve stable resource data references.
	const tasks = tasksQuery.data;

	const projects = projectsQuery.data;

	// Determine whether task data is available.
	const hasTaskData = Array.isArray(tasks);

	// Track the initial loading state.
	const isLoading = tasksQuery.isPending && !hasTaskData;

	// Recalculate deadline groups only when tasks or the clock change.
	const groups = useMemo(
		() =>
			Array.isArray(tasks)
				? getDashboardDeadlineGroups(tasks, now)
				: null,
		[tasks, now],
	);

	// Rebuild the project lookup only when project data changes.
	const projectById = useMemo(
		() =>
			new Map(
				Array.isArray(projects)
					? projects.map((project) => [project.id, project])
					: [],
			),
		[projects],
	);

	// Count all matching deadline tasks.
	const totalDeadlineTasks = groups
		? groups.overdue.length + groups.today.length + groups.upcoming.length
		: 0;

	return (
		<Card
			aria-busy={isLoading}
			className="min-w-0 border shadow-none ring-0">
			{/* Display the section heading and navigation */}
			<CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
				<div className="space-y-1">
					<CardTitle as="h2">Task deadlines</CardTitle>

					<CardDescription>
						Stay on top of your upcoming work.
					</CardDescription>
				</div>

				{/* Navigate to the tasks page */}
				<Button
					variant="ghost"
					size="sm"
					asChild>
					<Link to="/tasks">
						View all
						<ArrowRightIcon aria-hidden="true" />
					</Link>
				</Button>
			</CardHeader>

			<CardContent className="@container">
				{isLoading ? (
					// Display loading placeholders.
					<div className="space-y-4">
						{Array.from({ length: 3 }, (_, index) => (
							<div
								key={index}
								className="flex items-start gap-3">
								<Skeleton className="size-5 shrink-0 rounded" />

								<div className="min-w-0 flex-1 space-y-2">
									<Skeleton className="h-4 w-40 max-w-full" />

									<Skeleton className="h-3 w-28 max-w-full" />
								</div>
							</div>
						))}
					</div>
				) : !hasTaskData ? (
					// Display the unavailable state.
					<p className="py-10 text-center text-sm text-muted-foreground">
						Task deadlines unavailable.
					</p>
				) : totalDeadlineTasks === 0 ? (
					// Display the empty deadline state.
					<div className="flex flex-col items-center gap-2 py-10 text-center">
						<CheckCircleIcon
							className="size-9 text-task-done"
							weight="duotone"
							aria-hidden="true"
						/>

						<p className="font-medium">You're all caught up!</p>

						<p className="text-sm text-muted-foreground">
							No overdue tasks or deadlines in the next seven
							days.
						</p>
					</div>
				) : (
					// Display the responsive deadline groups.
					<div className="grid min-w-0 grid-cols-1 gap-6 @3xl:grid-cols-3">
						{DEADLINE_GROUPS.map((group) => {
							// Retrieve tasks for the current group.
							const items = groups[group.key];

							// Skip empty deadline groups.
							if (items.length === 0) {
								return null;
							}

							// Limit the visible task collection.
							const visibleItems = items.slice(
								0,
								TASK_PREVIEW_LIMIT,
							);

							return (
								<section
									key={group.key}
									className="min-w-0">
									{/* Display the group heading and count */}
									<div className="flex items-center gap-2">
										<h3
											className={cn(
												"flex items-center gap-2 text-sm font-semibold",
												group.color,
											)}>
											<CalendarBlankIcon
												className="size-4"
												aria-hidden="true"
											/>

											{group.label}
										</h3>

										<Badge variant="secondary">
											{items.length}
										</Badge>
									</div>

									{/* Display the tasks in this group */}
									<ul className="mt-2 divide-y">
										{visibleItems.map(
											({ task, deadline }) => (
												<DashboardDeadlineTaskItem
													key={task.id}
													task={task}
													deadline={deadline}
													project={projectById.get(
														task.projectId,
													)}
												/>
											),
										)}
									</ul>

									{/* Indicate additional tasks outside the preview */}
									{items.length > TASK_PREVIEW_LIMIT && (
										<p className="text-xs text-muted-foreground">
											+{items.length - TASK_PREVIEW_LIMIT}{" "}
											more tasks
										</p>
									)}
								</section>
							);
						})}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
