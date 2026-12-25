import { useMemo, useState } from "react";

import {
    FolderSimpleIcon,
    MagnifyingGlassIcon,
    PlusIcon,
} from "@phosphor-icons/react";

import { Skeleton } from "@/components/ui/skeleton";

import { Button } from "@/components/ui/button";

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
    const projects =
        projectsQuery.data ?? EMPTY_PROJECTS;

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

        return sortProjects(
            filtered,
            effectiveFilters.sortBy,
            statsByProject,
        );
    }, [
        projects,
        effectiveFilters,
        statsByProject,
    ]);

    // Open the project form in create mode.
    function openCreate() {
        setEditing(null);

        setFormOpen(true);
    }

    // Open the project form in edit mode.
    function openEdit(project) {
        setEditing(project);

        setFormOpen(true);
    }

    // Restore the default project filters.
    function resetFilters() {
        setFilters({
            ...PROJECT_FILTER_DEFAULTS,
        });
    }

    // Continue with the existing renderContent() and JSX below.
}