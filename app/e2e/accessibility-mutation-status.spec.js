import { test, expect } from "./fixtures/workspace.js";

import { installApiFault, INTERNAL_MESSAGE } from "./fixtures/api-faults.js";

// Verify that success feedback uses the existing live notification region.
async function expectSuccessNotification(page, message) {
	const notifications = page.getByRole("region", {
		name: /PlanBoard notifications/,
	});

	await expect(notifications).toHaveAttribute("aria-live", "polite");

	await expect(
		notifications.getByText(message, {
			exact: true,
		}),
	).toBeVisible();
}

// Verify pending feedback outside aria-busy content.
async function expectPendingStatus(page, message) {
	const status = page.getByRole("status").filter({
		hasText: message,
	});

	await expect(status).toHaveText(message);

	await expect
		.poll(() =>
			status.evaluate(
				(element) => element.closest('[aria-busy="true"]') === null,
			),
		)
		.toBe(true);

	return status;
}

// Verify failed requests and explicit recovery.
async function verifyMutationFeedback({
	page,
	pathname,
	method,
	scope,
	submit,
	pendingMessage,
	successMessage,
}) {
	// Control the failed API response.
	let release;

	const wait = new Promise((resolve) => {
		release = resolve;
	});

	const fault = await installApiFault(page, {
		pathname,
		method,
		status: 503,
		wait,
	});

	// Confirm that the error region exists before submission.
	const alert = scope.getByRole("alert");

	await expect(alert).toHaveText("");

	try {
		await submit();

		await expect.poll(() => fault.attempts.length).toBe(1);

		await expectPendingStatus(page, pendingMessage);

		// Never announce success before server confirmation.
		await expect(
			page.getByText(successMessage, {
				exact: true,
			}),
		).toHaveCount(0);
	} finally {
		// Always release the intercepted request.
		release();
	}

	// Verify sanitized failure feedback.
	await expect(alert).toContainText("Service temporarily unavailable.");

	await expect(alert).toHaveAttribute("aria-atomic", "true");

	await expect(
		page.getByText(INTERNAL_MESSAGE, {
			exact: false,
		}),
	).toHaveCount(0);

	// Verify that the pending announcement is cleared.
	await expect(
		page.getByRole("status").filter({
			hasText: pendingMessage,
		}),
	).toHaveCount(0);

	// Allow only an explicit retry.
	fault.recover();

	await submit();

	await expectSuccessNotification(page, successMessage);

	expect(fault.attempts).toHaveLength(1);
}

// Test 1: Project creation mutation announcements.
test("announces project creation progress failure and success", async ({
	page,
	workspace,
}) => {
	await workspace.signIn("/projects");

	await page
		.getByRole("button", {
			name: "New project",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("dialog", {
		name: "New project",
	});

	await dialog.getByLabel("Project name").fill("Accessibility project");

	await verifyMutationFeedback({
		page,
		pathname: "/api/projects",
		method: "POST",
		scope: dialog,

		submit: () =>
			dialog
				.getByRole("button", {
					name: "Create project",
					exact: true,
				})
				.click(),

		pendingMessage: "Saving project...",
		successMessage: "Project created successfully",
	});

	await expect(dialog).toBeHidden();

	await expect(
		page.getByText("Accessibility project", {
			exact: true,
		}),
	).toBeVisible();

	expect(
		workspace.projectRequests.filter(
			(request) => request.method === "POST",
		),
	).toHaveLength(1);
});

// Test 2: Task creation mutation announcements.
test("announces task creation progress failure and success", async ({
	page,
	workspace,
}) => {
	await workspace.signIn("/tasks");

	// Select the primary action from the task page header.
	await page
		.getByRole("button", {
			name: "New task",
			exact: true,
		})
		.first()
		.click();

	const dialog = page.getByRole("dialog", {
		name: "New task",
	});

	await dialog.getByLabel("Task title").fill("Accessibility task");

	await verifyMutationFeedback({
		page,
		pathname: "/api/tasks",
		method: "POST",
		scope: dialog,

		submit: () =>
			dialog
				.getByRole("button", {
					name: "Create task",
					exact: true,
				})
				.click(),

		pendingMessage: "Saving task...",
		successMessage: "Task created successfully",
	});

	await expect(dialog).toBeHidden();

	await expect(
		page.getByText("Accessibility task", {
			exact: true,
		}),
	).toBeVisible();

	expect(
		workspace.taskRequests.filter((request) => request.method === "POST"),
	).toHaveLength(1);
});

// Test 3: Project deletion mutation announcements.
test("announces project deletion progress failure and success", async ({
	page,
	workspace,
}) => {
	await workspace.signIn("/projects");

	const project = workspace.projects[0];

	await page
		.getByRole("button", {
			name: `Actions for ${project.name}`,
			exact: true,
		})
		.click();

	await page
		.getByRole("menuitem", {
			name: "Delete project",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("alertdialog", {
		name: `Delete ${project.name}?`,
	});

	await verifyMutationFeedback({
		page,
		pathname: `/api/projects/${project.id}`,
		method: "DELETE",
		scope: dialog,

		submit: () =>
			dialog
				.getByRole("button", {
					name: "Delete",
					exact: true,
				})
				.click(),

		pendingMessage: "Deleting project...",
		successMessage: "Project deleted successfully",
	});

	await expect(dialog).toBeHidden();

	expect(workspace.projects).toEqual([]);

	expect(
		workspace.projectRequests.filter(
			(request) => request.method === "DELETE",
		),
	).toHaveLength(1);
});

// Test 4: Profile update mutation announcements.
test("announces profile update progress failure and success", async ({
	page,
	workspace,
}) => {
	await workspace.signIn("/settings");

	const name = page.getByLabel("Full name", {
		exact: true,
	});

	const form = page.locator("form").filter({
		has: name,
	});

	await name.fill("Accessibility Tester");

	await verifyMutationFeedback({
		page,
		pathname: "/api/auth/me",
		method: "PATCH",
		scope: form,

		submit: () =>
			form
				.getByRole("button", {
					name: "Save changes",
					exact: true,
				})
				.click(),

		pendingMessage: "Saving profile...",
		successMessage: "Profile updated successfully.",
	});

	await expect(name).toHaveValue("Accessibility Tester");

	await expect(form.getByRole("alert")).toHaveText("");

	expect(workspace.profile.name).toBe("Accessibility Tester");

	expect(
		workspace.profileRequests.filter(
			(request) => request.method === "PATCH",
		),
	).toHaveLength(1);
});
