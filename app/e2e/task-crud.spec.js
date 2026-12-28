import { test, expect } from "./fixtures/workspace.js";

const taskId = "00000000-0000-4000-8000-000000000002";

const taskTitle = "Write homepage copy";

const projectName = "Website redesign";

// Return only task write requests.
function taskWrites(workspace) {
	return workspace.taskRequests.filter(({ method }) => method !== "GET");
}

// Wait for a successful task list refresh.
function waitForTasks(page) {
	return page.waitForResponse(
		(response) =>
			new URL(response.url()).pathname === "/api/tasks" &&
			response.request().method() === "GET" &&
			response.status() === 200,
	);
}

// Locate a task by its exact title.
function taskText(page, title = taskTitle) {
	return page.getByText(title, {
		exact: true,
	});
}

// Select an accessible dropdown option.
async function selectOption(page, dialog, label, option) {
	await dialog
		.getByRole("combobox", {
			name: label,
			exact: true,
		})
		.click();

	// Select options are rendered in a portal.
	await page
		.getByRole("option", {
			name: option,
			exact: true,
		})
		.click();
}

// Open the task action dropdown.
async function openTaskAction(page, action) {
	await page
		.getByRole("button", {
			name: `Actions for ${taskTitle}`,
			exact: true,
		})
		.click();

	await page
		.getByRole("menuitem", {
			name: action,
			exact: true,
		})
		.click();
}

// Prepare fresh task data before each test.
test.beforeEach(async ({ page, workspace }) => {
	workspace.tasks = [
		{
			id: taskId,
			title: taskTitle,
			description: "Draft the landing page.",
			status: "TODO",
			priority: "MEDIUM",
			dueDate: null,
			projectId: workspace.projects[0].id,
			createdAt: "2026-01-01T00:00:00.000Z",
			updatedAt: "2026-01-01T00:00:00.000Z",
		},
	];

	// Open the authenticated task workspace.
	await workspace.signIn("/tasks");

	await expect(taskText(page)).toBeVisible();
});

// Test 1: Display an assigned task.
test("renders a task in its assigned project group", async ({ page }) => {
	const group = page.getByRole("list", {
		name: `${projectName} tasks`,
	});

	// Verify the task belongs to the correct project.
	await expect(
		group.getByText(taskTitle, {
			exact: true,
		}),
	).toBeVisible();

	await expect(group.getByText("Draft the landing page.")).toBeVisible();

	// Verify the task is initially incomplete.
	await expect(
		group.getByRole("checkbox", {
			name: `Complete ${taskTitle}`,
		}),
	).not.toBeChecked();
});

// Test 2: Create and assign a new task.
test("creates and assigns a task and refreshes the task list", async ({
	page,
	workspace,
}) => {
	await page
		.getByRole("button", {
			name: "New task",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("dialog", {
		name: "New task",
	});

	// Enter the required title.
	await dialog.getByLabel("Task title").fill("Review mobile design");

	// Assign the task to an existing project.
	await selectOption(page, dialog, "Project (optional)", projectName);

	// Set a valid deadline.
	await dialog.getByLabel("Due date (optional)").fill("2030-01-15");

	// Open advanced task fields.
	await dialog
		.getByRole("button", {
			name: "More options",
		})
		.click();

	await dialog
		.getByLabel("Description (optional)")
		.fill("Review responsive screens.");

	// Select priority and status.
	await selectOption(page, dialog, "Priority", "High");

	await selectOption(page, dialog, "Status", "In Progress");

	// Register the list refresh listener before submission.
	const refreshed = waitForTasks(page);

	await dialog
		.getByRole("button", {
			name: "Create task",
			exact: true,
		})
		.click();

	await refreshed;

	// Verify the dialog closes.
	await expect(dialog).toBeHidden();

	// Verify the created task appears in its project.
	const group = page.getByRole("list", {
		name: `${projectName} tasks`,
	});

	await expect(
		group.getByText("Review mobile design", {
			exact: true,
		}),
	).toBeVisible();

	// Define the expected frontend request payload.
	const body = {
		title: "Review mobile design",
		description: "Review responsive screens.",
		status: "IN_PROGRESS",
		priority: "HIGH",
		dueDate: "2030-01-15",
		projectId: workspace.projects[0].id,
	};

	// Verify exactly one create request.
	expect(taskWrites(workspace)).toEqual([
		{
			method: "POST",
			pathname: "/api/tasks",
			body,
		},
	]);

	// Verify stored data and normalized deadline.
	expect(workspace.tasks).toContainEqual(
		expect.objectContaining({
			...body,
			dueDate: "2030-01-15T00:00:00.000Z",
		}),
	);
});

// Test 3: Update and unassign an existing task.
test("edits a task and moves it to the unassigned group", async ({
	page,
	workspace,
}) => {
	await openTaskAction(page, "Edit task");

	const dialog = page.getByRole("dialog", {
		name: "Edit task",
	});

	// Verify existing form values.
	await expect(dialog.getByLabel("Task title")).toHaveValue(taskTitle);

	await expect(dialog.getByLabel("Description (optional)")).toHaveValue(
		"Draft the landing page.",
	);

	// Change the title and clear the description.
	await dialog.getByLabel("Task title").fill("Review homepage copy");

	await dialog.getByLabel("Description (optional)").fill("");

	// Remove the current project assignment.
	await selectOption(page, dialog, "Project (optional)", "No project");

	// Change the task status.
	await selectOption(page, dialog, "Status", "In Progress");

	const refreshed = waitForTasks(page);

	await dialog
		.getByRole("button", {
			name: "Save changes",
			exact: true,
		})
		.click();

	await refreshed;

	await expect(dialog).toBeHidden();

	// Verify the previous title is removed.
	await expect(taskText(page)).toHaveCount(0);

	// Verify the task moved to the unassigned group.
	await expect(
		page
			.getByRole("list", {
				name: "No project tasks",
			})
			.getByText("Review homepage copy", {
				exact: true,
			}),
	).toBeVisible();

	const body = {
		title: "Review homepage copy",
		description: null,
		projectId: null,
		status: "IN_PROGRESS",
		priority: "MEDIUM",
		dueDate: null,
	};

	// Verify the task keeps its original ID.
	expect(workspace.tasks[0]).toMatchObject({
		id: taskId,
		...body,
	});

	// Verify exactly one update request.
	expect(taskWrites(workspace)).toEqual([
		{
			method: "PATCH",
			pathname: `/api/tasks/${taskId}`,
			body,
		},
	]);
});

// Test 4: Complete, reopen and recalculate progress.
test("completes and reopens a task and recalculates project progress", async ({
	page,
	workspace,
}) => {
	const checkbox = page.getByRole("checkbox", {
		name: `Complete ${taskTitle}`,
	});

	const progress = page.getByRole("progressbar", {
		name: `${projectName} completion progress`,
	});

	// Verify initial completion progress.
	await expect(progress).toHaveAttribute("aria-valuenow", "0");

	// Complete the task.
	const completed = waitForTasks(page);

	await checkbox.click();

	await completed;

	// Wait for server-confirmed state.
	await expect(checkbox).toBeChecked();

	await expect(progress).toHaveAttribute("aria-valuenow", "100");

	await expect(
		page.getByText("All tasks completed", {
			exact: true,
		}),
	).toBeVisible();

	expect(workspace.tasks[0].status).toBe("DONE");

	// Verify the same progress on the Projects page.
	await page
		.getByRole("link", {
			name: "Projects",
			exact: true,
		})
		.click();

	await expect(progress).toHaveAttribute("aria-valuenow", "100");

	// Return to the Tasks page.
	await page
		.getByRole("link", {
			name: "Tasks",
			exact: true,
		})
		.click();

	await expect(checkbox).toBeChecked();

	// Reopen the completed task.
	const reopened = waitForTasks(page);

	await checkbox.click();

	await reopened;

	await expect(checkbox).not.toBeChecked();

	// Verify project progress returns to zero.
	await expect(progress).toHaveAttribute("aria-valuenow", "0");

	expect(workspace.tasks[0].status).toBe("TODO");

	// Ensure only the changed status was submitted.
	expect(taskWrites(workspace)).toEqual([
		{
			method: "PATCH",
			pathname: `/api/tasks/${taskId}`,
			body: {
				status: "DONE",
			},
		},
		{
			method: "PATCH",
			pathname: `/api/tasks/${taskId}`,
			body: {
				status: "TODO",
			},
		},
	]);
});

// Test 5: Delete an existing task.
test("deletes a task and refreshes the task list", async ({
	page,
	workspace,
}) => {
	await openTaskAction(page, "Delete task");

	const dialog = page.getByRole("alertdialog", {
		name: "Delete task?",
	});

	// Verify the correct task is being deleted.
	await expect(
		dialog.getByText(taskTitle, {
			exact: true,
		}),
	).toBeVisible();

	const refreshed = waitForTasks(page);

	await dialog
		.getByRole("button", {
			name: "Delete task",
			exact: true,
		})
		.click();

	await refreshed;

	await expect(dialog).toBeHidden();

	// Verify the empty workspace state.
	await expect(
		page.getByRole("heading", {
			name: "No tasks yet",
		}),
	).toBeVisible();

	expect(workspace.tasks).toEqual([]);

	// Deleting a task must not delete its project.
	expect(workspace.projects).toHaveLength(1);

	expect(taskWrites(workspace)).toEqual([
		{
			method: "DELETE",
			pathname: `/api/tasks/${taskId}`,
			body: null,
		},
	]);
});

// Test 6: Cancel task deletion.
test("cancels task deletion without sending a write", async ({
	page,
	workspace,
}) => {
	// Preserve the original task data.
	const original = structuredClone(workspace.tasks);

	await openTaskAction(page, "Delete task");

	const dialog = page.getByRole("alertdialog", {
		name: "Delete task?",
	});

	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	// Verify the task remains visible and unchanged.
	await expect(taskText(page)).toBeVisible();

	expect(workspace.tasks).toEqual(original);

	// Verify cancellation sends no write request.
	expect(taskWrites(workspace)).toEqual([]);
});

// Test 7: Reject an invalid task form.
test("rejects an empty task title before sending a request", async ({
	page,
	workspace,
}) => {
	await page
		.getByRole("button", {
			name: "New task",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("dialog", {
		name: "New task",
	});

	// Submit without a task title.
	await dialog
		.getByRole("button", {
			name: "Create task",
			exact: true,
		})
		.click();

	// Verify the required field validation.
	await expect(dialog.getByText("Task title is required")).toBeVisible();

	// Invalid forms must not reach the API.
	expect(taskWrites(workspace)).toEqual([]);

	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();
});
