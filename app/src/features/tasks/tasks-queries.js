import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	createTask,
	deleteTask,
	fetchTask,
	fetchTasks,
	updateTask,
} from "./tasks-api";
import { toast } from "sonner";

// Root cache key for all task-related queries
export const TASKS_KEY = ["tasks"];

// Cache key for the task list
const TASKS_LIST_KEY = [...TASKS_KEY, "list"];

// Generate a unique cache key for each task
const taskDetailKey = (id) => [...TASKS_KEY, "detail", id];

// Fetch and cache the authenticated user's task list
export function useTasks() {
	return useQuery({
		queryKey: TASKS_LIST_KEY,
		queryFn: fetchTasks,
	});
}

// Fetch the details of a single task
export function useTask(id) {
	return useQuery({
		queryKey: taskDetailKey(id),
		queryFn: () => fetchTask(id),
		enabled: Boolean(id),
	});
}

// Invalidate task queries after a successful mutation
function useRefreshTasks() {
	const queryClient = useQueryClient();

	return () => queryClient.invalidateQueries({ queryKey: TASKS_KEY });
}

// Create a task and refresh cached task data
export function useCreateTask() {
	const refresh = useRefreshTasks();

	return useMutation({
		mutationFn: createTask,
		// Notify the user after successful task creation
		onSuccess: () => {
			toast.success("Task created successfully");

			return refresh();
		},
		// Notify the user when task creation fails
		onError: () => {
			toast.error("Could not create task");
		},
	});
}

// Update a task and refresh cached task data
export function useUpdateTask() {
	const queryClient = useQueryClient();
	const refresh = useRefreshTasks();

	return useMutation({
		mutationFn: updateTask,
		onSuccess: (updatedTask, variables) => {
			// Update the cached task list with the saved task
			queryClient.setQueryData(TASKS_LIST_KEY, (tasks) =>
				tasks?.map((task) =>
					task.id === updatedTask.id ? updatedTask : task,
				),
			);
			// Synchronize the individual task cache
			queryClient.setQueryData(
				taskDetailKey(updatedTask.id),
				updatedTask,
			);

			// Detect updates triggered by the task checkbox
			const isStatusOnlyUpdate =
				Object.keys(variables.values).length === 1 &&
				"status" in variables.values;

			// Display a notification matching the completed action
			if (isStatusOnlyUpdate && updatedTask.status === "DONE") {
				toast.success("Task completed successfully");
			} else if (isStatusOnlyUpdate && updatedTask.status === "TODO") {
				toast.success("Task reopened successfully");
			} else {
				toast.success("Task updated successfully");
			}

			// Refresh task queries to reconcile with server data
			return refresh();
		},
	});
}

// Delete a task and refresh cached task data
export function useDeleteTask() {
	const refresh = useRefreshTasks();

	return useMutation({
		mutationFn: deleteTask,
		// Notify the user after successful task deletion
		onSuccess: () => {
			toast.success("Task deleted successfully");

			return refresh();
		},
		// Notify the user when task deletion fails
		onError: () => {
			toast.error("Could not delete task");
		},
	});
}
