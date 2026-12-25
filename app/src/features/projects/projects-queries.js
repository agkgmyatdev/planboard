import { useQuery, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { useSession } from "@/features/auth/use-session";

import { useScopedMutation } from "@/features/auth/use-scoped-mutation";

import { projectKeys, taskKeys } from "@/lib/user-query-keys";

import {
	createProject,
	deleteProject,
	fetchProjects,
	updateProject,
} from "./projects-api";

// Fetch only the authenticated identity's project list.
export function useProjects() {
	const { user, firebaseUid } = useSession();

	return useQuery({
		queryKey: projectKeys.list(firebaseUid),

		queryFn: ({ queryKey: [, uid], signal }) => fetchProjects(uid, signal),

		enabled: Boolean(user && firebaseUid),
	});
}

// Invalidate queries only for the supplied identity.
function useRefreshProjects() {
	const queryClient = useQueryClient();

	return (uid) =>
		queryClient.invalidateQueries({
			queryKey: projectKeys.all(uid),
		});
}

// Create a project and refresh its owner's cache.
export function useCreateProject() {
	const refresh = useRefreshProjects();

	return useScopedMutation({
		mutationFn: createProject,

		onSuccess: (_project, _values, uid) => {
			toast.success("Project created successfully");

			return refresh(uid);
		},

		onError: () => toast.error("Could not create project"),
	});
}

// Update a project and refresh its owner's cache.
export function useUpdateProject() {
	const refresh = useRefreshProjects();

	return useScopedMutation({
		mutationFn: updateProject,

		onSuccess: (_project, _values, uid) => {
			toast.success("Project updated successfully");

			return refresh(uid);
		},

		onError: () => toast.error("Could not update project"),
	});
}

// Deleting a project also affects its related tasks.
export function useDeleteProject() {
	const refresh = useRefreshProjects();

	const queryClient = useQueryClient();

	return useScopedMutation({
		mutationFn: deleteProject,

		onSuccess: async (_data, _id, uid) => {
			toast.success("Project deleted successfully");

			// Refresh only the affected user's projects and tasks.
			await Promise.all([
				refresh(uid),

				queryClient.invalidateQueries({
					queryKey: taskKeys.all(uid),
				}),
			]);
		},

		onError: () => toast.error("Could not delete project"),
	});
}
