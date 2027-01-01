import { test, expect } from "./fixtures/workspace.js";

// Use a predictable calendar timezone.
test.use({
	timezoneId: "UTC",
});

// Define predictable planner deadlines.
const TODAY = "2026-12-30";

const YESTERDAY = "2026-12-29";

const TOMORROW = "2026-12-31";

// Define isolated task identifiers.
const OVERDUE_ID = "00000000-0000-4000-8000-000000000010";

const TODAY_ID = "00000000-0000-4000-8000-000000000011";

const COMPLETED_ID = "00000000-0000-4000-8000-000000000012";

// Generate isolated planner task data.
function createTask(id, title, projectId, dueDate, status = "TODO") {
	return {
		id,

		title,

		projectId,

		dueDate,

		status,

		description: null,

		priority: "MEDIUM",

		createdAt: "2026-01-01T00:00:00.000Z",

		updatedAt: "2026-01-01T00:00:00.000Z",
	};
}

// Retrieve task mutation requests.
function taskWrites(workspace) {
	return workspace.taskRequests.filter(({ method }) => method !== "GET");
}

// Locate a daily planner statistic card.
function getStatCard(page, label) {
	return page
		.getByRole("group", {
			name: "Daily planner overview",
			exact: true,
		})
		.locator('[data-slot="card"]')
		.filter({
			has: page.getByText(label, {
				exact: true,
			}),
		});
}

// Verify the current statistic value.
async function expectStat(page, label, value) {
	await expect(
		getStatCard(page, label).getByText(String(value), { exact: true }),
	).toBeVisible();
}

// Locate the daily completion progress bar.
function getProgress(page) {
	return page.getByRole("progressbar", {
		name: "Tasks due today completion",
		exact: true,
	});
}

// Locate the primary task creation action.
function getCreateButton(page) {
	return page.getByRole("main").locator("header").getByRole("button", {
		name: "New task",
		exact: true,
	});
}

// Locate the action menu trigger for a task.
function getActions(page, title) {
	return page.getByRole("button", {
		name: `Actions for ${title}`,
		exact: true,
	});
}

// Select an action from a task menu.
async function selectTaskAction(page, title, action) {
	await getActions(page, title).click();

	await page
		.getByRole("menuitem", {
			name: action,
			exact: true,
		})
		.click();
}

// Initialize isolated workspace resources.
test.beforeEach(async ({ page, workspace }) => {
	// Freeze calendar calculations without freezing timers.
	await page.clock.setFixedTime(new Date(`${TODAY}T12:00:00.000Z`));

	const projectId = workspace.projects[0].id;

	// Populate planner task groups.
	workspace.tasks = [
		createTask(OVERDUE_ID, "Overdue task", projectId, YESTERDAY),
		createTask(TODAY_ID, "Today task", projectId, TODAY, "IN_PROGRESS"),
		createTask(COMPLETED_ID, "Completed task", projectId, TODAY, "DONE"),
		createTask(
			"00000000-0000-4000-8000-000000000013",
			"Upcoming task",
			projectId,
			TOMORROW,
		),
		createTask(
			"00000000-0000-4000-8000-000000000014",
			"Undated task",
			null,
			null,
		),
	];
});

// Open the authenticated daily planner.
async function openPlanner(page, workspace) {
	await workspace.signIn("/today");

	await expect(
		page.getByRole("heading", {
			name: "Today",
			exact: true,
			level: 1,
		}),
	).toBeVisible();
}

// Test 1: Expand and collapse completed tasks.
test("expands and collapses completed tasks without changing data", async ({
	page,
	workspace,
}) => {
	await openPlanner(page, workspace);

	// Locate the completed task section.
	const section = page.getByRole("region", {
		name: "Completed · Due today",
		exact: true,
	});

	const toggle = section.getByRole("button", {
		name: "Toggle completed tasks",
		exact: true,
	});

	// Verify the initially expanded section.
	await expect(toggle).toHaveAttribute("aria-expanded", "true");

	await expect(section.getByRole("list")).toBeVisible();

	// Preserve the original task collection.
	const originalTasks = structuredClone(workspace.tasks);

	// Collapse using the keyboard.
	await toggle.focus();

	await toggle.press("Enter");

	await expect(toggle).toHaveAttribute("aria-expanded", "false");

	// Verify that the list remains mounted but hidden.
	await expect(section.locator("ul")).toHaveCount(1);

	await expect(section.locator("ul")).toBeHidden();

	// Verify that hidden task controls are not accessible.
	await expect(
		section.getByRole("checkbox", {
			name: "Complete Completed task",
			exact: true,
		}),
	).toHaveCount(0);

	// Keep the completed task count visible.
	await expect(
		section.getByText("1", {
			exact: true,
		}),
	).toBeVisible();

	// Verify progress remains unchanged while collapsed.
	await expect(getProgress(page)).toHaveAttribute("aria-valuenow", "50");

	// Expand using the keyboard.
	await toggle.press("Space");

	await expect(toggle).toHaveAttribute("aria-expanded", "true");

	await expect(section.getByRole("list")).toBeVisible();

	await expect(
		section.getByText("Completed task", {
			exact: true,
		}),
	).toBeVisible();

	await expect(toggle).toBeFocused();

	// Collapsing sections must never modify task data.
	expect(workspace.tasks).toEqual(originalTasks);

	expect(taskWrites(workspace)).toEqual([]);
});

// Test 2: Reopen a completed task.
test("reopens completed tasks and recalculates daily progress", async ({
	page,
	workspace,
}) => {
	await openPlanner(page, workspace);

	await expectStat(page, "Due today", 1);

	await expectStat(page, "Completed · Due today", 1);

	await expect(getProgress(page)).toHaveAttribute("aria-valuenow", "50");

	// Locate the completed task checkbox.
	const checkbox = page.getByRole("checkbox", {
		name: "Complete Completed task",
		exact: true,
	});

	await expect(checkbox).toBeChecked();

	// Reopen the completed task.
	await checkbox.click();

	// Verify the task moves back into today's schedule.
	const todayList = page.getByRole("list", {
		name: "Due Today",
		exact: true,
	});

	await expect(
		todayList.getByText("Completed task", {
			exact: true,
		}),
	).toBeVisible();

	await expect(
		todayList.getByRole("checkbox", {
			name: "Complete Completed task",
			exact: true,
		}),
	).not.toBeChecked();

	// Verify the empty completed section is removed.
	await expect(
		page.getByRole("region", {
			name: "Completed · Due today",
			exact: true,
		}),
	).toHaveCount(0);

	// Verify synchronized daily statistics.
	await expectStat(page, "Due today", 2);

	await expectStat(page, "Completed · Due today", 0);

	await expect(getProgress(page)).toHaveAttribute("aria-valuenow", "0");

	// Verify only the status field was updated.
	expect(taskWrites(workspace)).toEqual([
		{
			method: "PATCH",

			pathname: `/api/tasks/${COMPLETED_ID}`,

			body: {
				status: "TODO",
			},
		},
	]);

	// Verify the server-confirmed task state.
	expect(
		workspace.tasks.find((task) => task.id === COMPLETED_ID),
	).toMatchObject({
		status: "TODO",
	});
});

// Test 3: Cancel task creation and restore focus.
test("restores focus after cancelling task creation", async ({
	page,
	workspace,
}) => {
	await openPlanner(page, workspace);

	const trigger = getCreateButton(page);

	// Open the task form using the keyboard.
	await trigger.focus();

	await trigger.press("Enter");

	const dialog = page.getByRole("dialog", {
		name: "New task",
		exact: true,
	});

	await expect(dialog).toBeVisible();

	// Verify today's date is preselected.
	await expect(dialog.getByLabel("Due date (optional)")).toHaveValue(TODAY);

	// Enter temporary values without saving.
	await dialog.getByLabel("Task title").fill("Unsaved planner task");

	// Dismiss the task form using Escape.
	await page.keyboard.press("Escape");

	await expect(dialog).toBeHidden();

	await expect(trigger).toBeFocused();

	// Verify cancellation sends no mutation request.
	expect(taskWrites(workspace)).toEqual([]);

	// Reopen the form and verify fresh form values.
	await trigger.click();

	await expect(dialog).toBeVisible();

	await expect(dialog.getByLabel("Task title")).toHaveValue("");

	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	await expect(trigger).toBeFocused();
});

// Test 4: Cancel task editing.
test("cancels task editing and restores focus to its action menu", async ({
	page,
	workspace,
}) => {
	await openPlanner(page, workspace);

	const originalTasks = structuredClone(workspace.tasks);

	const trigger = getActions(page, "Today task");

	// Open the task edit dialog.
	await selectTaskAction(page, "Today task", "Edit task");

	const dialog = page.getByRole("dialog", {
		name: "Edit task",
		exact: true,
	});

	await expect(dialog).toBeVisible();

	// Verify the existing task title.
	await expect(dialog.getByLabel("Task title")).toHaveValue("Today task");

	// Change the title without saving.
	await dialog.getByLabel("Task title").fill("Unsaved updated title");

	// Cancel the edit operation.
	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	await expect(trigger).toBeFocused();

	// Verify the original task remains visible.
	await expect(
		page
			.getByRole("list", {
				name: "Due Today",
				exact: true,
			})
			.getByText("Today task", {
				exact: true,
			}),
	).toBeVisible();

	expect(workspace.tasks).toEqual(originalTasks);

	expect(taskWrites(workspace)).toEqual([]);
});

// Test 5: Cancel task deletion.
test("cancels task deletion without sending a delete request", async ({
	page,
	workspace,
}) => {
	await openPlanner(page, workspace);

	const originalTasks = structuredClone(workspace.tasks);

	const trigger = getActions(page, "Overdue task");

	await selectTaskAction(page, "Overdue task", "Delete task");

	const dialog = page.getByRole("alertdialog", {
		name: "Delete task?",
		exact: true,
	});

	await expect(dialog).toBeVisible();

	await expect(
		dialog.getByText("Overdue task", {
			exact: true,
		}),
	).toBeVisible();

	// Cancel deletion.
	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	await expect(trigger).toBeFocused();

	// Verify that no task was removed.
	expect(workspace.tasks).toEqual(originalTasks);

	expect(taskWrites(workspace)).toEqual([]);
});

// Test 6: Reschedule an overdue task to tomorrow.
test("reschedules an overdue task to tomorrow and preserves focus", async ({
	page,
	workspace,
}) => {
	await openPlanner(page, workspace);

	await expectStat(page, "Overdue", 1);

	// Move the overdue task directly to tomorrow.
	await selectTaskAction(page, "Overdue task", "Move to tomorrow");

	// Verify that the task leaves today's planner.
	await expect(
		page.getByText("Overdue task", {
			exact: true,
		}),
	).toHaveCount(0);

	// Verify the empty overdue section is removed.
	await expect(
		page.getByRole("list", {
			name: "Overdue",
			exact: true,
		}),
	).toHaveCount(0);

	// Verify updated daily statistics.
	await expectStat(page, "Overdue", 0);

	await expectStat(page, "Due today", 1);

	// Preserve the current daily completion percentage.
	await expect(getProgress(page)).toHaveAttribute("aria-valuenow", "50");

	// Verify focus moves to a stable dashboard action.
	await expect(getCreateButton(page)).toBeFocused();

	// Verify the confirmed mutation notification.
	await expect(
		page.getByText("Task rescheduled successfully", { exact: true }),
	).toBeVisible();

	// Verify only the deadline was updated.
	expect(taskWrites(workspace)).toEqual([
		{
			method: "PATCH",

			pathname: `/api/tasks/${OVERDUE_ID}`,

			body: {
				dueDate: TOMORROW,
			},
		},
	]);

	expect(
		workspace.tasks.find((task) => task.id === OVERDUE_ID),
	).toMatchObject({
		dueDate: `${TOMORROW}T00:00:00.000Z`,
	});
});

// Test 7: Delete a completed task.
test("deletes a completed task and updates daily progress", async ({
	page,
	workspace,
}) => {
	await openPlanner(page, workspace);

	await expectStat(page, "Completed · Due today", 1);

	// Open the deletion confirmation dialog.
	await selectTaskAction(page, "Completed task", "Delete task");

	const dialog = page.getByRole("alertdialog", {
		name: "Delete task?",
		exact: true,
	});

	await expect(dialog).toBeVisible();

	// Confirm deletion.
	await dialog
		.getByRole("button", {
			name: "Delete task",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	// Verify the completed task is removed.
	await expect(
		page.getByText("Completed task", {
			exact: true,
		}),
	).toHaveCount(0);

	// Verify the completed section is removed.
	await expect(
		page.getByRole("region", {
			name: "Completed · Due today",
			exact: true,
		}),
	).toHaveCount(0);

	// Verify recalculated daily completion statistics.
	await expectStat(page, "Due today", 1);

	await expectStat(page, "Completed · Due today", 0);

	await expect(getProgress(page)).toHaveAttribute("aria-valuenow", "0");

	await expect(getProgress(page)).toHaveAttribute(
		"aria-valuetext",
		"0 of 1 tasks completed",
	);

	// Restore focus when the original task action is removed.
	await expect(getCreateButton(page)).toBeFocused();

	// Verify exactly one deletion request.
	expect(taskWrites(workspace)).toEqual([
		{
			method: "DELETE",

			pathname: `/api/tasks/${COMPLETED_ID}`,

			body: null,
		},
	]);

	// Verify the task no longer exists in the isolated workspace.
	expect(workspace.tasks.some((task) => task.id === COMPLETED_ID)).toBe(
		false,
	);
});

// Test 8: Display an empty daily planner.
test("renders the empty planner when no daily tasks are scheduled", async ({
	page,
	workspace,
}) => {
	// Preserve only tasks outside today's schedule.
	workspace.tasks = workspace.tasks.filter(
		(task) => task.dueDate === TOMORROW || task.dueDate === null,
	);

	await openPlanner(page, workspace);

	// Verify zero-valued daily statistics.
	await expectStat(page, "Overdue", 0);

	await expectStat(page, "Due today", 0);

	await expectStat(page, "Completed · Due today", 0);

	// Verify the correct planner empty state.
	await expect(
		page.getByRole("heading", {
			name: "Nothing scheduled for today",
			exact: true,
		}),
	).toBeVisible();

	// Hide progress when no tasks are scheduled today.
	await expect(getProgress(page)).toHaveCount(0);

	// Hide empty task sections.
	await expect(
		page.locator('[data-slot="planner-task-section"]'),
	).toHaveCount(0);

	// Exclude future and undated tasks.
	for (const title of ["Upcoming task", "Undated task"]) {
		await expect(
			page.getByText(title, {
				exact: true,
			}),
		).toHaveCount(0);
	}

	// Keep task creation available.
	await expect(getCreateButton(page)).toBeEnabled();

	// Verify no task mutation was requested.
	expect(taskWrites(workspace)).toEqual([]);
});
