import {
	FolderSimpleIcon,
	ClockIcon,
	CheckCircleIcon,
} from "@phosphor-icons/react";

import DashboardStatCard from "../dashboard/DashboardStatCard";

import { getProjectStatus } from "./project-utils";

// Display a summary of the authenticated user's projects.
export default function ProjectsOverview({
	projectsQuery,
	tasksQuery,
	statsByProject,
}) {
	// Determine whether the required query data is available.
	const projectsAvailable = Array.isArray(projectsQuery.data);

	const statsAvailable = Array.isArray(tasksQuery.data);

	// Preserve unavailable values instead of reporting false zeros.
	const totalProjects = projectsAvailable
		? projectsQuery.data.length
		: undefined;

	let inProgressProjects;

	let completedProjects;

	// Calculate project counts using the existing status rules.
	if (projectsAvailable && (totalProjects === 0 || statsAvailable)) {
		inProgressProjects = 0;

		completedProjects = 0;

		for (const project of projectsQuery.data) {
			const status = getProjectStatus(statsByProject.get(project.id));

			if (status === "in-progress") {
				inProgressProjects += 1;
			}

			if (status === "completed") {
				completedProjects += 1;
			}
		}
	}

	// Show loading states only when the required data is missing.
	const isProjectsLoading = !projectsAvailable && projectsQuery.isPending;

	const isStatsLoading =
		isProjectsLoading ||
		(projectsAvailable &&
			totalProjects > 0 &&
			!statsAvailable &&
			tasksQuery.isPending);

	return (
		<section
			aria-label="Project overview"
			className="grid min-w-0 grid-cols-1 gap-3 @lg:grid-cols-3">
			{/* Total number of projects. */}
			<DashboardStatCard
				label="Total projects"
				value={totalProjects}
				icon={FolderSimpleIcon}
				variant="projects"
				isLoading={isProjectsLoading}
			/>

			{/* Projects with unfinished work in progress. */}
			<DashboardStatCard
				label="In progress"
				value={inProgressProjects}
				icon={ClockIcon}
				variant="warning"
				isLoading={isStatsLoading}
			/>

			{/* Projects with all assigned tasks completed. */}
			<DashboardStatCard
				label="Completed"
				value={completedProjects}
				icon={CheckCircleIcon}
				variant="success"
				isLoading={isStatsLoading}
			/>
		</section>
	);
}
