import { useState } from "react";

import { FolderSimpleIcon, PlusIcon } from "@phosphor-icons/react";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import { useProjects } from "./projects-queries";
import { useTasks } from "../tasks/tasks-queries";
import { getProjectTaskStats } from "../tasks/task-utils";

import ProjectCard from "./ProjectCard";
import ProjectFormDialog from "./ProjectFormDialog";
import DeleteProjectDialog from "./DeleteProjectDialog";

// Display and manage the authenticated user's projects
export default function ProjectsView() {
	// Load projects and tasks through TanStack Query
	const projectsQuery = useProjects();
	const tasksQuery = useTasks();

	// Provide safe defaults before the queries finish
	const projects = projectsQuery.data ?? [];
	const tasks = tasksQuery.data ?? [];

	// Manage create and edit dialog state
	const [formOpen, setFormOpen] = useState(false);
	const [editing, setEditing] = useState(null);

	// Track the project selected for deletion
	const [deleting, setDeleting] = useState(null);

	// Index tasks by their assigned project
	const tasksByProject = new Map();

	for (const task of tasks) {
		// Ignore tasks without an assigned project
		if (!task.projectId) continue;

		// Initialize the task collection for each project
		if (!tasksByProject.has(task.projectId)) {
			tasksByProject.set(task.projectId, []);
		}

		// Append the task to its project collection
		tasksByProject.get(task.projectId).push(task);
	}

	// Open the project form in create mode
	function openCreate() {
		setEditing(null);
		setFormOpen(true);
	}

	// Open the project form in edit mode
	function openEdit(project) {
		setEditing(project);
		setFormOpen(true);
	}

	// Render content according to the current query state
	function renderContent() {
		// Display project card loading skeletons
		if (projectsQuery.isPending) {
			return (
				<div
					role="status"
					className="flex flex-col gap-4">
					<span className="sr-only">Loading projects...</span>

					{Array.from({ length: 3 }, (_, index) => (
						<div
							key={index}
							className="space-y-4 rounded-xl border bg-card p-4">
							{/* Project header placeholder */}
							<div className="flex items-center gap-3">
								<Skeleton className="size-11 shrink-0 rounded-lg" />

								<div className="flex-1 space-y-2">
									<Skeleton className="h-4 w-1/2" />

									<Skeleton className="h-3 w-1/3" />
								</div>

								<Skeleton className="size-5 rounded-sm" />

								<Skeleton className="size-8 rounded-md" />
							</div>

							{/* Completion information placeholder */}
							<div className="flex items-center justify-between">
								<Skeleton className="h-3 w-32" />

								<Skeleton className="h-3 w-10" />
							</div>

							{/* Progress bar placeholder */}
							<Skeleton className="h-2 w-full rounded-full" />
						</div>
					))}
				</div>
			);
		}

		// Display an error when no project data is available
		if (projectsQuery.isError && !projectsQuery.data) {
			return (
				<div
					role="alert"
					className="flex flex-col items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-6">
					<h2 className="font-semibold">Could not load projects</h2>

					<p className="text-sm text-muted-foreground">
						Something went wrong. Please try again.
					</p>

					<Button
						variant="outline"
						disabled={projectsQuery.isFetching}
						onClick={() => projectsQuery.refetch()}>
						Try again
					</Button>
				</div>
			);
		}

		// Display an empty project collection
		if (projects.length === 0) {
			return (
				<div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
					<div className="rounded-xl bg-muted p-3">
						<FolderSimpleIcon
							className="size-8 text-muted-foreground"
							aria-hidden="true"
						/>
					</div>

					<h2 className="font-semibold">No projects yet</h2>

					<p className="max-w-xs text-sm text-muted-foreground">
						Create your first project to organize related tasks.
					</p>

					<Button
						onClick={openCreate}
						className="min-h-11">
						<PlusIcon aria-hidden="true" />
						New project
					</Button>
				</div>
			);
		}

		// Render the expandable project list
		return (
			<div className="flex min-w-0 flex-col gap-4">
				{projects.map((project) => (
					<ProjectCard
						key={project.id}
						project={project}
						stats={
							tasksQuery.data
								? getProjectTaskStats(
										tasksByProject.get(project.id) ?? [],
									)
								: null
						}
						onEdit={openEdit}
						onDelete={setDeleting}
					/>
				))}
			</div>
		);
	}

	return (
		<section className="flex min-w-0 flex-col gap-6">
			{/* Page heading and primary project action */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold tracking-tight">
						Projects
					</h1>

					<p className="text-sm text-muted-foreground">
						Organize and manage your projects.
					</p>
				</div>

				<Button
					onClick={openCreate}
					className="min-h-11 w-full sm:w-auto">
					<PlusIcon aria-hidden="true" />
					New project
				</Button>
			</div>

			{/* Preserve cached projects when refresh fails */}
			{projectsQuery.isError && projectsQuery.data && (
				<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
					<p
						role="alert"
						className="flex-1 text-sm text-muted-foreground">
						Showing cached projects. Refresh failed.
					</p>

					<Button
						variant="outline"
						size="sm"
						disabled={projectsQuery.isFetching}
						onClick={() => projectsQuery.refetch()}>
						Retry
					</Button>
				</div>
			)}

			{/* Display task statistics loading independently */}
			{projects.length > 0 && tasksQuery.isPending && (
				<p
					role="status"
					className="text-sm text-muted-foreground">
					Loading project statistics...
				</p>
			)}

			{/* Handle task statistics fetching errors */}
			{projects.length > 0 && tasksQuery.isError && (
				<div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
					<p
						role="alert"
						className="flex-1 text-sm text-muted-foreground">
						{tasksQuery.data
							? "Showing cached statistics. Refresh failed."
							: "Project statistics could not be loaded."}
					</p>

					<Button
						variant="outline"
						size="sm"
						disabled={tasksQuery.isFetching}
						onClick={() => tasksQuery.refetch()}>
						Retry
					</Button>
				</div>
			)}

			{/* Display the total number of projects */}
			{projectsQuery.data && (
				<p
					role="status"
					className="text-sm text-muted-foreground">
					{projects.length}{" "}
					{projects.length === 1 ? "project" : "projects"} in total
				</p>
			)}

			{/* Render loading, error, empty, or project list */}
			{renderContent()}

			{/* Shared dialog for creating and editing projects */}
			<ProjectFormDialog
				open={formOpen}
				project={editing}
				onOpenChange={setFormOpen}
			/>

			{/* Confirm project deletion */}
			<DeleteProjectDialog
				project={deleting}
				onClose={() => setDeleting(null)}
			/>
		</section>
	);
}
