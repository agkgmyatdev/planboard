import { useMemo } from "react";
import { Link } from "react-router";

import {
	ArrowRightIcon,
	CalendarBlankIcon,
	CheckCircleIcon,
} from "@phosphor-icons/react";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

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

	// Recalculate deadline groups only when tasks or time change.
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

	// Keep only groups containing deadline tasks.
	const visibleGroups = groups
		? DEADLINE_GROUPS.map((group) => ({
				...group,
				items: groups[group.key],
			})).filter((group) => group.items.length > 0)
		: [];

	// Count all matching deadline tasks.
	const totalDeadlineTasks = visibleGroups.reduce(
		(total, group) => total + group.items.length,
		0,
	);

	return (
		<Card
			size="sm"
			aria-busy={isLoading}
			className="min-w-0 gap-4 rounded-lg border border-border bg-card shadow-none ring-0">
			{/* Display the section heading and navigation. */}
			<CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
				<CardTitle
					as="h2"
					className="text-base font-semibold">
					Task deadlines
				</CardTitle>

				{/* Navigate to the complete tasks page. */}
				<Button
					variant="ghost"
					size="sm"
					asChild>
					<Link to="/tasks">
						View all tasks
						<ArrowRightIcon aria-hidden="true" />
					</Link>
				</Button>
			</CardHeader>

			<CardContent className="@container">
				{isLoading ? (
					/* Display task loading placeholders. */
					<div className="space-y-3">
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
					/* Display the unavailable data state. */
					<p className="py-8 text-center text-sm text-muted-foreground">
						Task deadlines unavailable.
					</p>
				) : totalDeadlineTasks === 0 ? (
					/* Display the empty deadline state. */
					<div className="flex flex-col items-center gap-2 py-8 text-center">
						<CheckCircleIcon
							weight="duotone"
							aria-hidden="true"
							className="size-9 text-task-done"
						/>

						<p className="font-medium">You're all caught up!</p>

						<p className="text-sm text-muted-foreground">
							No overdue tasks or deadlines in the next seven
							days.
						</p>
					</div>
				) : (
					/* Adapt the grid to the available deadline groups. */
					<div
						className={cn(
							"grid min-w-0 grid-cols-1 gap-4",

							visibleGroups.length === 2 && "@2xl:grid-cols-2",

							visibleGroups.length === 3 && "@3xl:grid-cols-3",
						)}>
						{visibleGroups.map((group) => {
							// Limit the visible task collection.
							const visibleItems = group.items.slice(
								0,
								TASK_PREVIEW_LIMIT,
							);

							return (
								<section
									key={group.key}
									className="min-w-0 space-y-2">
									{/* Display the group heading and count. */}
									<div className="flex min-w-0 items-center gap-2">
										<h3
											className={cn(
												"flex min-w-0 items-center gap-2 text-sm font-semibold",
												group.color,
											)}>
											<CalendarBlankIcon
												className="size-4 shrink-0"
												aria-hidden="true"
											/>

											{group.label}
										</h3>

										<Badge
											variant="secondary"
											className="rounded-md tabular-nums">
											{group.items.length}
										</Badge>
									</div>

									{/* Display the tasks in this group. */}
									<ul
										aria-label={group.label}
										className="divide-y">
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

									{/* Indicate additional tasks outside the preview. */}
									{group.items.length >
										TASK_PREVIEW_LIMIT && (
										<p className="text-xs text-muted-foreground">
											+
											{group.items.length -
												TASK_PREVIEW_LIMIT}{" "}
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
