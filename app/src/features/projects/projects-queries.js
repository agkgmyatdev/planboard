import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import {
	createProject,
	deleteProject,
	fetchProjects,
	updateProject,
} from "./projects-api";

import { TASKS_KEY } from "../tasks/tasks-queries";

// Root cache key for all project-related queries
export const PROJECTS_KEY = ["projects"];

// Fetch and cache the authenticated user's projects
export function useProjects() {
	return useQuery({
		queryKey: PROJECTS_KEY,
		queryFn: fetchProjects,
	});
}

// Invalidate project queries after successful mutations
function useRefreshProjects() {
	const queryClient = useQueryClient();

	return () =>
		queryClient.invalidateQueries({
			queryKey: PROJECTS_KEY,
		});
}

// Create a project and refresh cached project data
export function useCreateProject() {
	const refresh = useRefreshProjects();

	return useMutation({
		mutationFn: createProject,

		// Notify the user after successful project creation
		onSuccess: () => {
			toast.success("Project created successfully");

			// Refresh the project collection
			return refresh();
		},

		// Notify the user when project creation fails
		onError: () => {
			toast.error("Could not create project");
		},
	});
}

// Update a project and refresh cached project data
export function useUpdateProject() {
	const refresh = useRefreshProjects();

	return useMutation({
		mutationFn: updateProject,

		// Notify the user after successful project update
		onSuccess: () => {
			toast.success("Project updated successfully");

			// Refresh the project collection
			return refresh();
		},

		// Notify the user when project update fails
		onError: () => {
			toast.error("Could not update project");
		},
	});
}

// Delete a project and refresh related project and task data
export function useDeleteProject() {
	const refresh = useRefreshProjects();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: deleteProject,

		// Notify the user after successful project deletion
		onSuccess: async () => {
			toast.success("Project deleted successfully");

			// Refresh projects and their related task queries
			await Promise.all([
				refresh(),

				queryClient.invalidateQueries({
					queryKey: TASKS_KEY,
				}),
			]);
		},

		// Notify the user when project deletion fails
		onError: () => {
			toast.error("Could not delete project");
		},
	});
}
