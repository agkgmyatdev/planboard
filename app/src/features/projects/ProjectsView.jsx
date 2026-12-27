import { useMemo, useState } from "react";

import {
	FolderSimpleIcon,
	MagnifyingGlassIcon,
	PlusIcon,
} from "@phosphor-icons/react";

import { useDialogFocus } from "@/lib/use-dialog-focus";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import ResourceStatus from "@/components/ResourceStatus";

import {
	getResourceListStatus,
	getResourceDependencyStatus,
} from "@/lib/resource-status";

import {
	ResourceEmptyState,
	ResourceErrorState,
	ResourceRetryNotice,
} from "@/components/ResourceStates";

import { useProjects } from "./projects-queries";
import { useTasks } from "../tasks/tasks-queries";

import { PROJECT_FILTER_DEFAULTS } from "./project-config";

import {
	filterProjects,
	getProjectStatsById,
	sortProjects,
} from "./project-utils";

import ProjectCard from "./ProjectCard";
import ProjectFilters from "./ProjectFilters";
import ProjectFormDialog from "./ProjectFormDialog";
import DeleteProjectDialog from "./DeleteProjectDialog";

// Use a stable empty collection while projects are unavailable.
const EMPTY_PROJECTS = Object.freeze([]);

// Display and manage the authenticated user's projects.
export default function ProjectsView() {
	// Load projects and tasks through TanStack Query.
	const projectsQuery = useProjects();

	const tasksQuery = useTasks();

	// Preserve stable query data references.
	const projects = projectsQuery.data ?? EMPTY_PROJECTS;

	const tasks = tasksQuery.data;

	// Manage project filters and sorting.
	const [filters, setFilters] = useState({
		...PROJECT_FILTER_DEFAULTS,
	});

	// Manage create and edit dialog state.
	const [formOpen, setFormOpen] = useState(false);

	const [editing, setEditing] = useState(null);

	// Track the project selected for deletion.
	const [deleting, setDeleting] = useState(null);

	// Remember the opener and a stable page-level fallback.
	const { fallbackRef, rememberOpener, restoreFocus } = useDialogFocus();

	// Determine whether task statistics are available.
	const statsAvailable = Array.isArray(tasks);

	// Recalculate progress only when project or task data changes.
	const statsByProject = useMemo(
		() => getProjectStatsById(projects, tasks),
		[projects, tasks],
	);

	// Preserve filter identity while statistics are unavailable.
	const effectiveFilters = useMemo(
		() =>
			statsAvailable
				? filters
				: {
						...filters,

						status: "all",

						sortBy:
							filters.sortBy === "progress"
								? PROJECT_FILTER_DEFAULTS.sortBy
								: filters.sortBy,
					},
		[filters, statsAvailable],
	);

	// Recalculate the visible list only when its inputs change.
	const visibleProjects = useMemo(() => {
		const filtered = filterProjects(
			projects,
			effectiveFilters,
			statsByProject,
		);

		return sortProjects(filtered, effectiveFilters.sortBy, statsByProject);
	}, [projects, effectiveFilters, statsByProject]);

	// Derive resource announcements from the current query states.
	const listStatus = getResourceListStatus(
		projectsQuery,
		"projects",
		visibleProjects.length,
	);

	const dependencyStatus = getResourceDependencyStatus(
		tasksQuery,
		"project statistics",
		projects.length > 0,
	);

	// Open the project form in create mode.
	function openCreate(event) {
		rememberOpener(event.currentTarget);

		setEditing(null);

		setFormOpen(true);
	}

	// Open the project form in edit mode.
	function openEdit(project, opener) {
		rememberOpener(opener);

		setEditing(project);

		setFormOpen(true);
	}

	// Capture the original action button before opening deletion.
	function openDelete(project, opener) {
		rememberOpener(opener);

		setDeleting(project);
	}

	// Restore the default project filters.
	function resetFilters() {
		setFilters({
			...PROJECT_FILTER_DEFAULTS,
		});
	}

	// Render content according to the current query state.
	function renderContent() {
		// Display decorative project card loading skeletons.
		if (projectsQuery.isPending) {
			return (
				<div
					aria-hidden="true"
					className="flex flex-col gap-4">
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

		// Display an error when no project data is available.
		if (projectsQuery.isError && !projectsQuery.data) {
			return (
				<ResourceErrorState
					title="Could not load projects"
					isFetching={projectsQuery.isFetching}
					onRetry={() => projectsQuery.refetch()}
				/>
			);
		}

		// Display an empty project collection.
		if (projects.length === 0) {
			return (
				<ResourceEmptyState
					icon={FolderSimpleIcon}
					title="No projects yet"
					description="Create your first project to organize related tasks.">
					<Button
						onClick={openCreate}
						className="min-h-11">
						<PlusIcon aria-hidden="true" />
						New project
					</Button>
				</ResourceEmptyState>
			);
		}

		// Display an empty filtered result.
		if (visibleProjects.length === 0) {
			return (
				<ResourceEmptyState
					icon={MagnifyingGlassIcon}
					title="No matching projects"
					description="Try a different search or change your filters."
					filtered
					descriptionClassName="">
					<Button
						variant="outline"
						onClick={resetFilters}
						className="min-h-11">
						Reset filters
					</Button>
				</ResourceEmptyState>
			);
		}

		// Render the filtered and sorted project list.
		return (
			<div className="flex min-w-0 flex-col gap-4">
				{visibleProjects.map((project) => (
					<ProjectCard
						key={project.id}
						project={project}
						stats={statsByProject.get(project.id) ?? null}
						onEdit={openEdit}
						onDelete={openDelete}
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

				{/* Stable fallback for dialog focus restoration */}
				<Button
					ref={fallbackRef}
					onClick={openCreate}
					className="min-h-11 w-full sm:w-auto">
					<PlusIcon aria-hidden="true" />
					New project
				</Button>
			</div>

			{/* Controlled search and filter panel */}
			<div className="rounded-xl border bg-card p-4">
				<ProjectFilters
					filters={effectiveFilters}
					onChange={setFilters}
					statsAvailable={statsAvailable}
				/>
			</div>

			{/* Preserve cached projects when refresh fails */}
			{projectsQuery.isError && projectsQuery.data && (
				<ResourceRetryNotice
					message="Showing cached projects. Refresh failed."
					isFetching={projectsQuery.isFetching}
					onRetry={() => projectsQuery.refetch()}
				/>
			)}

			{/* Keep the supporting resource announcement mounted. */}
			<ResourceStatus {...dependencyStatus} />

			{/* Handle task statistics fetching errors */}
			{projects.length > 0 && tasksQuery.isError && (
				<ResourceRetryNotice
					message={
						statsAvailable
							? "Showing cached statistics. Refresh failed."
							: "Project statistics could not be loaded."
					}
					isFetching={tasksQuery.isFetching}
					onRetry={() => tasksQuery.refetch()}
				/>
			)}

			{/* Keep the list announcement mounted across query transitions. */}
			<ResourceStatus {...listStatus} />

			{/* Render loading, error, empty, or project list */}
			{renderContent()}

			{/* Shared dialog for creating and editing projects */}
			<ProjectFormDialog
				open={formOpen}
				project={editing}
				onOpenChange={setFormOpen}
				onCloseAutoFocus={restoreFocus}
			/>

			{/* Confirm project deletion */}
			<DeleteProjectDialog
				project={deleting}
				onClose={() => setDeleting(null)}
				onCloseAutoFocus={restoreFocus}
			/>
		</section>
	);
}
