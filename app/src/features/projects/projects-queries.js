import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	createProject,
	deleteProject,
	fetchProjects,
	updateProject,
} from "./projects-api";
import { TASKS_KEY } from "../tasks/tasks-queries";

export const PROJECTS_KEY = ["projects"];

export function useProjects() {
	return useQuery({ queryKey: PROJECTS_KEY, queryFn: fetchProjects });
}

// Reloads the list after any change
function useRefreshProjects() {
	const queryClient = useQueryClient();

	return () => queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
}

export function useCreateProject() {
	const refresh = useRefreshProjects();

	return useMutation({ mutationFn: createProject, onSuccess: refresh });
}

export function useUpdateProject() {
	const refresh = useRefreshProjects();

	return useMutation({ mutationFn: updateProject, onSuccess: refresh });
}

export function useDeleteProject() {
	const refresh = useRefreshProjects();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: deleteProject,
		onSuccess: async () => {
			await Promise.all([
				refresh(),
				queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
			]);
		},
	});
}
