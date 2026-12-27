import { useQuery, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { useSession } from "@/features/auth/use-session";
import { useScopedMutation } from "@/features/auth/use-scoped-mutation";
import { taskKeys } from "@/lib/user-query-keys";

import { insertTaskCache, syncTaskCache, removeTaskCache } from "./task-cache";
import { createTask, deleteTask, fetchTasks, updateTask } from "./tasks-api";

// Fetch only the authenticated identity's task list.
export function useTasks() {
	const { user, firebaseUid } = useSession();

	return useQuery({
		queryKey: taskKeys.list(firebaseUid),

		queryFn: ({ queryKey: [, uid], signal }) => fetchTasks(uid, signal),

		enabled: Boolean(user && firebaseUid),
	});
}

// Invalidate only one identity's task queries.
function useRefreshTasks() {
	const queryClient = useQueryClient();

	return (uid) =>
		queryClient.invalidateQueries({
			queryKey: taskKeys.all(uid),
		});
}

// Create a task and refresh its owner's cache.
export function useCreateTask() {
	const queryClient = useQueryClient();

	const refresh = useRefreshTasks();

	return useScopedMutation({
		mutationFn: createTask,

		onSuccess: (task, _values, uid) => {
			// Insert the confirmed task into the owner's cached list.
			insertTaskCache(queryClient, uid, task);

			toast.success("Task created successfully");

			// Reconcile the scoped cache with the server.
			return refresh(uid);
		},

		onError: () => toast.error("Could not create task"),
	});
}

// Update the saved task only within its owner's cache.
export function useUpdateTask() {
	const queryClient = useQueryClient();

	const refresh = useRefreshTasks();

	return useScopedMutation({
		mutationFn: updateTask,

		onSuccess: (updatedTask, variables, uid) => {
			// Synchronize only the task caches belonging to this identity.
			syncTaskCache(queryClient, uid, updatedTask);

			// Keep the existing checkbox completion notifications.
			const isStatusOnlyUpdate =
				Object.keys(variables.values).length === 1 &&
				"status" in variables.values;

			if (isStatusOnlyUpdate && updatedTask.status === "DONE") {
				toast.success("Task completed successfully");
			} else if (isStatusOnlyUpdate && updatedTask.status === "TODO") {
				toast.success("Task reopened successfully");
			} else {
				toast.success("Task updated successfully");
			}

			// Reconcile the scoped cache with the server.
			return refresh(uid);
		},
	});
}

// Delete a task and refresh its owner's cache.
export function useDeleteTask() {
	const queryClient = useQueryClient();

	const refresh = useRefreshTasks();

	return useScopedMutation({
		mutationFn: deleteTask,

		onSuccess: (_data, id, uid) => {
			// Remove the confirmed deletion from the owner's cache.
			removeTaskCache(queryClient, uid, id);

			toast.success("Task deleted successfully");

			// Reconcile the scoped cache with the server.
			return refresh(uid);
		},

		onError: () => toast.error("Could not delete task"),
	});
}
