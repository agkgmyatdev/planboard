import { useMemo } from "react";
import { Link } from "react-router";

import { FolderSimpleIcon, ArrowRightIcon } from "@phosphor-icons/react";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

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

// Display compact project completion progress.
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
			size="sm"
			aria-busy={isLoading}
			className="min-w-0 gap-4 rounded-lg border border-border bg-card shadow-none ring-0">
			{/* Display the section heading and navigation. */}
			<CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
				<CardTitle
					as="h2"
					className="text-base font-semibold">
					Project progress
				</CardTitle>

				{/* Navigate to the complete projects page. */}
				<Button
					variant="ghost"
					size="sm"
					asChild>
					<Link to="/projects">
						View all projects
						<ArrowRightIcon aria-hidden="true" />
					</Link>
				</Button>
			</CardHeader>

			<CardContent>
				{isLoading ? (
					/* Display compact project loading placeholders. */
					<div className="space-y-4">
						{Array.from({ length: 3 }, (_, index) => (
							<div
								key={index}
								className="space-y-2">
								<div className="flex items-center gap-2.5">
									<Skeleton className="size-8 shrink-0 rounded-md" />

									<div className="min-w-0 flex-1 space-y-1.5">
										<Skeleton className="h-4 w-28 max-w-full" />

										<Skeleton className="h-3 w-36 max-w-full" />
									</div>

									<Skeleton className="h-4 w-8 shrink-0" />
								</div>

								<Skeleton className="h-1.5 w-full rounded-full" />
							</div>
						))}
					</div>
				) : !hasProjectData ? (
					/* Display the unavailable project state. */
					<p className="py-8 text-center text-sm text-muted-foreground">
						Project progress unavailable.
					</p>
				) : projects.length === 0 ? (
					/* Display the empty project state. */
					<div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
						<div className="flex size-11 items-center justify-center rounded-lg bg-muted">
							<FolderSimpleIcon
								aria-hidden="true"
								className="size-6 text-muted-foreground"
							/>
						</div>

						<p className="font-medium">No projects yet</p>

						<p className="text-sm text-muted-foreground">
							Create a project to track your progress.
						</p>
					</div>
				) : !hasTaskData ? (
					/* Display the unavailable task statistics state. */
					<p className="py-8 text-center text-sm text-muted-foreground">
						Task statistics unavailable.
					</p>
				) : (
					/* Display the compact project progress list. */
					<>
						<ul
							aria-label="Project progress"
							className="divide-y">
							{visibleProjects.map(({ project, stats }) => {
								// Resolve the configured project color.
								const projectColor =
									getProjectColor(project.color) ??
									DEFAULT_PROJECT_COLOR;

								// Determine whether all project tasks are completed.
								const isComplete =
									stats.totalTasks > 0 &&
									stats.completedTasks === stats.totalTasks;

								return (
									<li
										key={project.id}
										className="min-w-0 space-y-2 py-3 first:pt-0 last:pb-0">
										<div className="flex min-w-0 items-center gap-2.5">
											{/* Display the configured project icon. */}
											<div
												className="flex size-8 shrink-0 items-center justify-center rounded-md"
												style={{
													backgroundColor: `${projectColor}20`,
												}}>
												<FolderSimpleIcon
													weight="duotone"
													color={projectColor}
													className="size-[18px]"
													aria-hidden="true"
												/>
											</div>

											{/* Display the project name and task count. */}
											<div className="min-w-0 flex-1 space-y-0.5">
												<p className="wrap-break-word text-sm font-medium">
													{project.name}
												</p>

												<p className="text-xs leading-relaxed text-muted-foreground">
													{stats.totalTasks === 0
														? "No tasks yet"
														: `${stats.completedTasks} of ${stats.totalTasks} tasks completed`}
												</p>
											</div>

											{/* Display the completion percentage. */}
											<span
												className={cn(
													"shrink-0 text-sm font-semibold tabular-nums",
													isComplete &&
														"text-task-done",
												)}>
												{stats.percentage}%
											</span>
										</div>

										{/* Display project completion progress. */}
										<Progress
											value={stats.percentage}
											aria-label={`${project.name} completion progress`}
											className="h-1.5 w-full **:data-[slot=progress-indicator]:bg-task-done **:data-[slot=progress-indicator]:transition-none"
										/>
									</li>
								);
							})}
						</ul>

						{/* Indicate projects outside the dashboard preview. */}
						{projects.length > PROJECT_PREVIEW_LIMIT && (
							<p className="pt-3 text-xs text-muted-foreground">
								Showing {visibleProjects.length} of{" "}
								{projects.length} projects
							</p>
						)}
					</>
				)}
			</CardContent>
		</Card>
	);
}
