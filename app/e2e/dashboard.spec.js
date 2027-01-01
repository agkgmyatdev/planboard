import { test, expect } from "./fixtures/workspace.js";

import { installApiFault, INTERNAL_MESSAGE } from "./fixtures/api-faults.js";

// Use a predictable timezone.
test.use({
	timezoneId: "UTC",
});

// Define isolated dashboard test data.
const TODAY = "2026-12-30";

const YESTERDAY = "2026-12-29";

const TASK_ID = "00000000-0000-4000-8000-000000000010";

const COMPLETED_TASK_ID = "00000000-0000-4000-8000-000000000011";

const PROJECT_NAME = "Website redesign";

const TASK_TITLE = "Review homepage design";

// Retrieve project write requests.
function projectWrites(workspace) {
	return workspace.projectRequests.filter(({ method }) => method !== "GET");
}

// Retrieve task write requests.
function taskWrites(workspace) {
	return workspace.taskRequests.filter(({ method }) => method !== "GET");
}

// Locate a dashboard statistic card.
function getStatCard(page, label) {
	return page
		.getByRole("region", {
			name: "Workspace overview",
		})
		.locator('[data-slot="card"]')
		.filter({
			has: page.getByText(label, {
				exact: true,
			}),
		});
}

// Verify a dashboard statistic value.
async function expectStat(page, label, value) {
	await expect(
		getStatCard(page, label).getByText(String(value), {
			exact: true,
		}),
	).toBeVisible();
}

// Locate the project completion progress bar.
function getProjectProgress(page, projectName = PROJECT_NAME) {
	return page.getByRole("progressbar", {
		name: `${projectName} completion progress`,
		exact: true,
	});
}

// Locate a dashboard task completion checkbox.
function getTaskCheckbox(page) {
	return page.getByRole("checkbox", {
		name: `Complete ${TASK_TITLE}`,
		exact: true,
	});
}

// Initialize the isolated dashboard resources.
test.beforeEach(async ({ page, workspace }) => {
	// Freeze calendar calculations without freezing timers.
	await page.clock.setFixedTime(new Date(`${TODAY}T12:00:00.000Z`));

	const projectId = workspace.projects[0].id;

	// Create predictable incomplete and completed tasks.
	workspace.tasks = [
		{
			id: TASK_ID,

			title: TASK_TITLE,

			description: null,

			status: "TODO",

			priority: "HIGH",

			dueDate: YESTERDAY,

			projectId,

			createdAt: "2026-01-01T00:00:00.000Z",

			updatedAt: "2026-01-01T00:00:00.000Z",
		},
		{
			id: COMPLETED_TASK_ID,

			title: "Prepare design assets",

			description: null,

			status: "DONE",

			priority: "MEDIUM",

			dueDate: null,

			projectId,

			createdAt: "2026-01-01T00:00:00.000Z",

			updatedAt: "2026-01-01T00:00:00.000Z",
		},
	];
});

// Open the dashboard and wait for resource data.
async function openDashboard(page, workspace) {
	await workspace.signIn("/");

	await expect(
		page.getByRole("heading", {
			name: "Good afternoon, PlanBoard Tester",
			level: 1,
		}),
	).toBeVisible();

	await expectStat(page, "Total projects", workspace.projects.length);

	await expectStat(page, "Total tasks", workspace.tasks.length);
}

// Test 1: Create a project directly from the dashboard.
test("creates a project from the dashboard", async ({ page, workspace }) => {
	await openDashboard(page, workspace);

	const trigger = page.getByRole("button", {
		name: "New project",
		exact: true,
	});

	await trigger.click();

	const dialog = page.getByRole("dialog", {
		name: "New project",
		exact: true,
	});

	await expect(dialog).toBeVisible();

	// Enter the project information.
	await dialog.getByLabel("Project name").fill("Mobile application");

	await dialog
		.getByLabel(/Description/)
		.fill("Design responsive mobile screens.");

	await dialog
		.getByRole("button", {
			name: "Blue",
			exact: true,
		})
		.click();

	// Submit the project form.
	await dialog
		.getByRole("button", {
			name: "Create project",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	// Restore focus to the original dashboard action.
	await expect(trigger).toBeFocused();

	// Verify that the dashboard remains active.
	await expect(page).toHaveURL("/");

	// Verify the updated project statistics.
	await expectStat(page, "Total projects", 2);

	// Verify the new project appears in the progress list.
	const progressList = page.getByRole("list", {
		name: "Project progress",
		exact: true,
	});

	await expect(
		progressList.getByText("Mobile application", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		getProjectProgress(page, "Mobile application"),
	).toHaveAttribute("aria-valuenow", "0");

	// Verify the created project data.
	expect(workspace.projects).toContainEqual(
		expect.objectContaining({
			name: "Mobile application",
			description: "Design responsive mobile screens.",
			color: "#3b82f6",
		}),
	);

	// Verify exactly one project creation request.
	expect(projectWrites(workspace)).toEqual([
		{
			method: "POST",
			pathname: "/api/projects",
		},
	]);
});

// Test 2: Create a task directly from the dashboard.
test("creates a task from the dashboard", async ({ page, workspace }) => {
	await openDashboard(page, workspace);

	const trigger = page.getByRole("button", {
		name: "New task",
		exact: true,
	});

	await trigger.click();

	const dialog = page.getByRole("dialog", {
		name: "New task",
		exact: true,
	});

	await expect(dialog).toBeVisible();

	// Enter the required task title.
	await dialog.getByLabel("Task title").fill("Review responsive layout");

	// Assign the task to an existing project.
	await dialog
		.getByRole("combobox", {
			name: "Project (optional)",
			exact: true,
		})
		.click();

	await page
		.getByRole("option", {
			name: PROJECT_NAME,
			exact: true,
		})
		.click();

	// Assign today's deadline.
	await dialog.getByLabel("Due date (optional)").fill(TODAY);

	// Submit the task form.
	await dialog
		.getByRole("button", {
			name: "Create task",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	await expect(trigger).toBeFocused();

	await expect(page).toHaveURL("/");

	// Verify the updated task statistics.
	await expectStat(page, "Total tasks", 3);

	await expectStat(page, "Completed tasks", 1);

	// Verify the task appears in today's deadlines.
	const todayGroup = page.getByRole("list", {
		name: "Due today",
		exact: true,
	});

	await expect(
		todayGroup.getByText("Review responsive layout", {
			exact: true,
		}),
	).toBeVisible();

	// Verify the recalculated project completion rate.
	await expect(getProjectProgress(page)).toHaveAttribute(
		"aria-valuenow",
		"33",
	);

	// Verify the submitted task values.
	expect(taskWrites(workspace)).toEqual([
		{
			method: "POST",

			pathname: "/api/tasks",

			body: {
				title: "Review responsive layout",

				description: null,

				status: "TODO",

				priority: "MEDIUM",

				dueDate: TODAY,

				projectId: workspace.projects[0].id,
			},
		},
	]);

	// Verify the stored task.
	expect(workspace.tasks).toContainEqual(
		expect.objectContaining({
			title: "Review responsive layout",
			status: "TODO",
			projectId: workspace.projects[0].id,
			dueDate: `${TODAY}T00:00:00.000Z`,
		}),
	);
});

// Test 3: Complete a task and synchronize dashboard statistics.
test("completes a task and updates dashboard progress", async ({
	page,
	workspace,
}) => {
	await openDashboard(page, workspace);

	// Verify initial dashboard statistics.
	await expectStat(page, "Total tasks", 2);

	await expectStat(page, "Completed tasks", 1);

	await expectStat(page, "Overdue tasks", 1);

	await expect(getProjectProgress(page)).toHaveAttribute(
		"aria-valuenow",
		"50",
	);

	// Complete the overdue task.
	const checkbox = getTaskCheckbox(page);

	await expect(checkbox).not.toBeChecked();

	await checkbox.click();

	// Verify the completed task disappears from deadlines.
	await expect(checkbox).toHaveCount(0);

	// Verify dashboard statistics are synchronized.
	await expectStat(page, "Total tasks", 2);

	await expectStat(page, "Completed tasks", 2);

	await expectStat(page, "Overdue tasks", 0);

	// Verify the project is fully completed.
	await expect(getProjectProgress(page)).toHaveAttribute(
		"aria-valuenow",
		"100",
	);

	await expect(
		page.getByText("2 of 2 tasks completed", {
			exact: true,
		}),
	).toBeVisible();

	// Verify the empty deadline state.
	await expect(
		page.getByText("You're all caught up!", {
			exact: true,
		}),
	).toBeVisible();

	// Verify the updated task status distribution.
	const legend = page.getByRole("list", {
		name: "Task status distribution",
		exact: true,
	});

	const doneStatus = legend.getByRole("listitem").filter({
		has: page.getByText("Done", {
			exact: true,
		}),
	});

	await expect(
		doneStatus.getByText("2", {
			exact: true,
		}),
	).toBeVisible();

	// Verify that only the task status was updated.
	expect(taskWrites(workspace)).toEqual([
		{
			method: "PATCH",

			pathname: `/api/tasks/${TASK_ID}`,

			body: {
				status: "DONE",
			},
		},
	]);

	// Verify server-confirmed task state.
	expect(workspace.tasks.find((task) => task.id === TASK_ID)).toMatchObject({
		status: "DONE",
	});
});

// Test 4: Handle task completion failures and retries.
test("handles task completion errors and retries", async ({
	page,
	workspace,
}) => {
	await openDashboard(page, workspace);

	// Simulate a failed task update.
	const fault = await installApiFault(page, {
		pathname: `/api/tasks/${TASK_ID}`,

		method: "PATCH",

		status: 503,
	});

	const checkbox = getTaskCheckbox(page);

	await checkbox.click();

	// Verify readable mutation feedback.
	await expect(
		page.getByText("Could not complete task. Please try again.", {
			exact: true,
		}),
	).toBeVisible();

	// Prevent exposure of internal server messages.
	await expect(
		page.getByText(INTERNAL_MESSAGE, {
			exact: false,
		}),
	).toHaveCount(0);

	// Verify the failed task remains incomplete.
	await expect(checkbox).not.toBeChecked();

	await expect(checkbox).toBeEnabled();

	await expectStat(page, "Completed tasks", 1);

	await expectStat(page, "Overdue tasks", 1);

	await expect(getProjectProgress(page)).toHaveAttribute(
		"aria-valuenow",
		"50",
	);

	// Restore successful API behavior.
	fault.recover();

	// Retry the task completion.
	await checkbox.click();

	await expect(checkbox).toHaveCount(0);

	await expectStat(page, "Completed tasks", 2);

	await expectStat(page, "Overdue tasks", 0);

	await expect(getProjectProgress(page)).toHaveAttribute(
		"aria-valuenow",
		"100",
	);

	// Verify that the error is no longer displayed.
	await expect(
		page.getByText("Could not complete task. Please try again.", {
			exact: true,
		}),
	).toHaveCount(0);

	// Verify one failed and one successful update.
	expect(fault.attempts).toHaveLength(1);

	expect(taskWrites(workspace)).toEqual([
		{
			method: "PATCH",

			pathname: `/api/tasks/${TASK_ID}`,

			body: {
				status: "DONE",
			},
		},
	]);
});

// Test 5 and 6: Verify dialog cancellation and focus restoration.
for (const name of ["New project", "New task"]) {
	test(`dismisses the ${name.toLowerCase()} dialog without saving`, async ({
		page,
		workspace,
	}) => {
		await openDashboard(page, workspace);

		// Preserve the original resource data.
		const originalProjects = structuredClone(workspace.projects);

		const originalTasks = structuredClone(workspace.tasks);

		const trigger = page.getByRole("button", {
			name,
			exact: true,
		});

		// Open the dialog using the keyboard.
		await trigger.focus();

		await trigger.press("Enter");

		const dialog = page.getByRole("dialog", {
			name,
			exact: true,
		});

		await expect(dialog).toBeVisible();

		// Verify focus is inside the active dialog.
		await expect
			.poll(() =>
				dialog.evaluate((element) =>
					element.contains(document.activeElement),
				),
			)
			.toBe(true);

		// Dismiss the dialog using Escape.
		await page.keyboard.press("Escape");

		await expect(dialog).toBeHidden();

		// Restore focus to the original trigger.
		await expect(trigger).toBeFocused();

		// Reopen and dismiss using the Cancel action.
		await trigger.click();

		await expect(dialog).toBeVisible();

		await dialog
			.getByRole("button", {
				name: "Cancel",
				exact: true,
			})
			.click();

		await expect(dialog).toBeHidden();

		await expect(trigger).toBeFocused();

		// Verify no project or task data has changed.
		expect(workspace.projects).toEqual(originalProjects);

		expect(workspace.tasks).toEqual(originalTasks);

		// Cancellation must never submit a write request.
		expect(projectWrites(workspace)).toEqual([]);

		expect(taskWrites(workspace)).toEqual([]);
	});
}

// Test 7: Verify dashboard empty states.
test("renders an empty dashboard correctly", async ({ page, workspace }) => {
	// Initialize an empty workspace.
	workspace.projects = [];

	workspace.tasks = [];

	await openDashboard(page, workspace);

	// Verify zero-valued statistics.
	await expectStat(page, "Total projects", 0);

	await expectStat(page, "Total tasks", 0);

	await expectStat(page, "Completed tasks", 0);

	await expectStat(page, "Overdue tasks", 0);

	// Verify the task chart empty state.
	await expect(
		page.getByText("No tasks yet", {
			exact: true,
		}),
	).toBeVisible();

	// Verify the project progress empty state.
	await expect(
		page.getByText("No projects yet", {
			exact: true,
		}),
	).toBeVisible();

	// Verify the deadline empty state.
	await expect(
		page.getByText("You're all caught up!", {
			exact: true,
		}),
	).toBeVisible();

	// Verify quick creation actions remain available.
	await expect(
		page.getByRole("button", {
			name: "New project",
			exact: true,
		}),
	).toBeEnabled();

	await expect(
		page.getByRole("button", {
			name: "New task",
			exact: true,
		}),
	).toBeEnabled();

	// Empty workspaces require no mutation requests.
	expect(projectWrites(workspace)).toEqual([]);

	expect(taskWrites(workspace)).toEqual([]);
});
