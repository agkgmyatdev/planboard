import { taskKeys } from "../../lib/user-query-keys.js";

// Synchronize the saved task within one identity's list and detail caches.
export function syncTaskCache(queryClient, uid, updatedTask) {
	// Update the task inside the owner's cached list.
	queryClient.setQueryData(taskKeys.list(uid), (tasks) =>
		tasks?.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
	);

	// Synchronize the owner's individual task detail.
	queryClient.setQueryData(taskKeys.detail(uid, updatedTask.id), updatedTask);
}

// Insert a confirmed task without creating a partial list cache.
export function insertTaskCache(queryClient, uid, task) {
	queryClient.setQueryData(taskKeys.list(uid), (tasks) => {
		// Preserve an unavailable list cache.
		if (!Array.isArray(tasks)) {
			return undefined;
		}

		// Keep the newest task first and avoid duplicate IDs.
		return [task, ...tasks.filter((item) => item.id !== task.id)];
	});
}

// Remove a confirmed deletion from the owner's caches.
export function removeTaskCache(queryClient, uid, id) {
	// Remove only the deleted task from the owner's list.
	queryClient.setQueryData(taskKeys.list(uid), (tasks) =>
		Array.isArray(tasks)
			? tasks.filter((task) => task.id !== id)
			: undefined,
	);

	// Remove the exact cached task detail.
	queryClient.removeQueries({
		queryKey: taskKeys.detail(uid, id),

		exact: true,
	});
}
