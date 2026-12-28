import { useMemo } from "react";
import { Link } from "react-router";

import { FolderSimpleIcon, ArrowRightIcon } from "@phosphor-icons/react";
import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

import { cn } from "@/lib/utils";

import {
	DEFAULT_PROJECT_COLOR,
	getProjectColor,
} from "@/features/projects/project-colors";
import { getDashboardProjectProgress } from "./dashboard-utils";

// Limit the number of projects displayed on the dashboard.
const PROJECT_PREVIEW_LIMIT = 5;

// Display project completion progress on the dashboard.
export default function DashboardProjectProgress({
	projectsQuery,
	tasksQuery,
}) {
	// Preserve stable resource data references.
	const projects = projectsQuery.data;

	const tasks = tasksQuery.data;

	// Determine whether the query data is available.
	const hasProjectData = Array.isArray(projects);

	const hasTaskData = Array.isArray(tasks);

	// Track the initial loading state.
	const isLoading =
		(!hasProjectData && projectsQuery.isPending) ||
		(!hasTaskData && tasksQuery.isPending);

	// Recalculate project progress only when resource data changes.
	const visibleProjects = useMemo(
		() =>
			Array.isArray(projects) && Array.isArray(tasks)
				? getDashboardProjectProgress(projects, tasks).slice(
						0,
						PROJECT_PREVIEW_LIMIT,
					)
				: [],
		[projects, tasks],
	);

	return (
		<Card
			aria-busy={isLoading}
			className="min-w-0 border shadow-none ring-0">
			{/* Display the section heading and navigation */}
			<CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
				<div className="space-y-1">
					<CardTitle as="h2">Project progress</CardTitle>

					<CardDescription>
						Track completion across your projects.
					</CardDescription>
				</div>

				{/* Navigate to the projects page */}
				<Button
					variant="ghost"
					size="sm"
					asChild>
					<Link to="/projects">
						View all
						<ArrowRightIcon aria-hidden="true" />
					</Link>
				</Button>
			</CardHeader>

			<CardContent>
				{isLoading ? (
					// Display project loading placeholders.
					<div className="space-y-5">
						{Array.from({ length: 3 }, (_, index) => (
							<div
								key={index}
								className="space-y-3">
								<div className="flex items-center gap-3">
									<Skeleton className="size-10 rounded-lg" />

									<div className="min-w-0 flex-1 space-y-2">
										<Skeleton className="h-4 w-28 max-w-full" />

										<Skeleton className="h-3 w-36 max-w-full" />
									</div>

									<Skeleton className="h-4 w-10" />
								</div>

								<Skeleton className="h-2 w-full" />
							</div>
						))}
					</div>
				) : !hasProjectData ? (
					// Display the unavailable project state.
					<p className="py-10 text-center text-sm text-muted-foreground">
						Project progress unavailable.
					</p>
				) : projects.length === 0 ? (
					// Display the empty project state.
					<div className="flex flex-col items-center gap-2 py-10 text-center">
						<FolderSimpleIcon
							className="size-8 text-muted-foreground"
							aria-hidden="true"
						/>

						<p className="font-medium">No projects yet</p>

						<p className="text-sm text-muted-foreground">
							Create a project to track your progress.
						</p>
					</div>
				) : !hasTaskData ? (
					// Display the unavailable task statistics state.
					<p className="py-10 text-center text-sm text-muted-foreground">
						Task statistics unavailable.
					</p>
				) : (
					// Display the project progress list.
					<ul className="divide-y">
						{visibleProjects.map(({ project, stats }) => {
							// Resolve the configured project color.
							const projectColor =
								getProjectColor(project.color) ??
								DEFAULT_PROJECT_COLOR;

							// Check whether every project task is completed.
							const isComplete =
								stats.totalTasks > 0 &&
								stats.completedTasks === stats.totalTasks;

							return (
								<li
									key={project.id}
									className="space-y-3 py-4 first:pt-0 last:pb-0">
									<div className="flex min-w-0 items-center gap-3">
										{/* Display the project icon */}
										<div
											className="flex size-10 shrink-0 items-center justify-center rounded-lg"
											style={{
												backgroundColor: `${projectColor}20`,
											}}>
											<FolderSimpleIcon
												weight="duotone"
												color={projectColor}
												className="size-5"
												aria-hidden="true"
											/>
										</div>

										{/* Display the project name and task count */}
										<div className="min-w-0 flex-1 space-y-1">
											<p className="wrap-break-word text-sm font-medium">
												{project.name}
											</p>

											<p className="text-xs text-muted-foreground">
												{stats.totalTasks === 0
													? "No tasks yet"
													: `${stats.completedTasks} of ${stats.totalTasks} tasks completed`}
											</p>
										</div>

										{/* Display the completion percentage */}
										<span
											className={cn(
												"shrink-0 text-sm font-semibold tabular-nums",
												isComplete && "text-task-done",
											)}>
											{stats.percentage}%
										</span>
									</div>

									{/* Display the project completion progress */}
									<Progress
										value={stats.percentage}
										aria-label={`${project.name} completion progress`}
										className="h-2 w-full **:data-[slot=progress-indicator]:bg-task-done"
									/>
								</li>
							);
						})}
					</ul>
				)}
			</CardContent>
		</Card>
	);
}
