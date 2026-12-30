import { test, expect } from "./fixtures/workspace.js";

import { installApiFault } from "./fixtures/api-faults.js";

// Use a predictable calendar date.
const TODAY = "2026-12-30";

const TOMORROW = "2026-12-31";

const YESTERDAY = "2026-12-29";

test.use({ timezoneId: "UTC" });

// Generate isolated planner test data.
function createTask(id, title, dueDate, status = "TODO") {
    return {
        id: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
        title,
        description: null,
        status,
        priority: "MEDIUM",
        dueDate,
        projectId: null,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
    };
}

// Initialize the daily planner before each test.
test.beforeEach(async ({ page, workspace }) => {
    await page.clock.setFixedTime(
        new Date(`${TODAY}T12:00:00.000Z`),
    );

    workspace.tasks = [
        createTask(1, "Overdue task", YESTERDAY),
        createTask(2, "Today task", TODAY),
        createTask(3, "Completed task", TODAY, "DONE"),
        createTask(4, "Upcoming task", TOMORROW),
        createTask(5, "Undated task", null),
    ];

    await workspace.signIn("/today");

    await expect(
        page.getByRole("heading", {
            name: "Today",
            exact: true,
        }),
    ).toBeVisible();
});

// Test 1: Display only relevant daily tasks.
test("groups tasks by daily deadline", async ({ page }) => {
    await expect(
        page.getByRole("list", { name: "Overdue", exact: true })
            .getByText("Overdue task", { exact: true }),
    ).toBeVisible();

    await expect(
        page.getByRole("list", { name: "Due Today", exact: true })
            .getByText("Today task", { exact: true }),
    ).toBeVisible();

    await expect(
        page.getByRole("list", {
            name: "Completed · Due today",
            exact: true,
        }).getByText("Completed task", { exact: true }),
    ).toBeVisible();

    await expect(
        page.getByText("Upcoming task", { exact: true }),
    ).toHaveCount(0);

    await expect(
        page.getByText("Undated task", { exact: true }),
    ).toHaveCount(0);
});

// Test 2: Update daily progress after completing a task.
test("updates daily completion progress", async ({ page }) => {
    const progress = page.getByRole("progressbar", {
        name: "Tasks due today completion",
    });

    await expect(progress).toHaveAttribute(
        "aria-valuenow",
        "50",
    );

    await page.getByRole("checkbox", {
        name: "Complete Today task",
        exact: true,
    }).click();

    await expect(progress).toHaveAttribute(
        "aria-valuenow",
        "100",
    );

    await expect(
        page.getByText("All tasks due today are completed."),
    ).toBeVisible();
});

// Test 3: Preselect today's deadline when creating a task.
test("creates a task with today's deadline", async ({
    page,
    workspace,
}) => {
    await page.getByRole("button", {
        name: "New task",
        exact: true,
    }).click();

    const dialog = page.getByRole("dialog", {
        name: "New task",
    });

    await expect(
        dialog.getByLabel("Due date (optional)"),
    ).toHaveValue(TODAY);

    await dialog.getByLabel("Task title").fill("New planner task");

    await dialog.getByRole("button", {
        name: "Create task",
        exact: true,
    }).click();

    await expect(dialog).toBeHidden();

    await expect(
        page.getByRole("list", { name: "Due Today", exact: true })
            .getByText("New planner task", { exact: true }),
    ).toBeVisible();

    const request = workspace.taskRequests.find(
        ({ method }) => method === "POST",
    );

    expect(request.body.dueDate).toBe(TODAY);
});

// Select an action from a task dropdown.
async function selectTaskAction(page, title, action) {
    await page.getByRole("button", {
        name: `Actions for ${title}`,
        exact: true,
    }).click();

    await page.getByRole("menuitem", {
        name: action,
        exact: true,
    }).click();
}

// Test 4: Move an overdue task into today's schedule.
test("reschedules an overdue task to today", async ({
    page,
    workspace,
}) => {
    await selectTaskAction(
        page,
        "Overdue task",
        "Move to today",
    );

    await expect(
        page.getByRole("list", { name: "Due Today", exact: true })
            .getByText("Overdue task", { exact: true }),
    ).toBeVisible();

    const request = workspace.taskRequests.find(
        ({ method }) => method === "PATCH",
    );

    expect(request.body).toEqual({
        dueDate: TODAY,
    });

    await expect(
        page.getByText("Task rescheduled successfully", {
            exact: true,
        }),
    ).toBeVisible();
});

// Test 5: Postpone a task until tomorrow.
test("reschedules today's task to tomorrow", async ({
    page,
    workspace,
}) => {
    await selectTaskAction(
        page,
        "Today task",
        "Move to tomorrow",
    );

    await expect(
        page.getByText("Today task", { exact: true }),
    ).toHaveCount(0);

    const request = workspace.taskRequests.find(
        ({ method }) => method === "PATCH",
    );

    expect(request.body).toEqual({
        dueDate: TOMORROW,
    });

    await expect(
        page.getByRole("progressbar", {
            name: "Tasks due today completion",
        }),
    ).toHaveAttribute("aria-valuenow", "100");
});

// Test 6: Prevent completed task rescheduling.
test("hides rescheduling actions for completed tasks", async ({
    page,
}) => {
    await page.getByRole("button", {
        name: "Actions for Completed task",
        exact: true,
    }).click();

    await expect(
        page.getByRole("menuitem", {
            name: "Move to today",
            exact: true,
        }),
    ).toHaveCount(0);

    await expect(
        page.getByRole("menuitem", {
            name: "Move to tomorrow",
            exact: true,
        }),
    ).toHaveCount(0);
});

// Test 7: Preserve the task when rescheduling fails.
test("handles rescheduling errors and retries", async ({
    page,
    workspace,
}) => {
    const task = workspace.tasks[0];

    const fault = await installApiFault(page, {
        pathname: `/api/tasks/${task.id}`,
        method: "PATCH",
        status: 503,
    });

    await selectTaskAction(
        page,
        "Overdue task",
        "Move to today",
    );

    await expect(
        page.getByText(
            "Could not reschedule task. Please try again.",
            { exact: true },
        ),
    ).toBeVisible();

    await expect(
        page.getByRole("list", { name: "Overdue", exact: true })
            .getByText("Overdue task", { exact: true }),
    ).toBeVisible();

    expect(fault.attempts).toHaveLength(1);

    // Restore the normal API response.
    fault.recover();

    await selectTaskAction(
        page,
        "Overdue task",
        "Move to today",
    );

    await expect(
        page.getByText("Task rescheduled successfully", {
            exact: true,
        }),
    ).toBeVisible();
});