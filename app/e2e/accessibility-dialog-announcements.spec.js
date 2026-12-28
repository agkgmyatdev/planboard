import { test, expect } from "./fixtures/workspace.js";

// Define representative desktop and mobile viewports.
const viewports = [
	{
		name: "desktop",
		width: 1280,
		height: 800,
	},
	{
		name: "mobile",
		width: 375,
		height: 812,
	},
];

const projectName = "Website redesign";

const taskTitle = "Write homepage copy";

// Populate disposable task data.
function seedTasks(workspace) {
	workspace.tasks = [
		{
			id: "00000000-0000-4000-8000-000000000002",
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
}

// Open a resource action and preserve its original trigger.
async function openResourceAction(page, resourceName, action) {
	const trigger = page.getByRole("button", {
		name: `Actions for ${resourceName}`,
		exact: true,
	});

	await trigger.click();

	await page
		.getByRole("menuitem", {
			name: action,
			exact: true,
		})
		.click();

	return trigger;
}

// Verify dialog semantics and accessible descriptions.
async function expectDialogSemantics(dialog, title, description) {
	await expect(dialog).toBeVisible();

	await expect(dialog).toHaveAccessibleName(title);

	await expect(dialog).toHaveAccessibleDescription(description);

	// Confirm that both accessibility relationships exist.
	await expect(dialog).toHaveAttribute("aria-labelledby", /\S+/);

	await expect(dialog).toHaveAttribute("aria-describedby", /\S+/);

	// Preserve the visible dialog heading.
	await expect(
		dialog.getByRole("heading", {
			name: title,
			exact: true,
		}),
	).toBeVisible();

	// Confirm that keyboard focus is inside the dialog.
	await expect
		.poll(() =>
			dialog.evaluate((element) =>
				element.contains(element.ownerDocument.activeElement),
			),
		)
		.toBe(true);
}

// Dismiss the dialog and restore the original focus.
async function dismissDialog(page, dialog, trigger) {
	await page.keyboard.press("Escape");

	await expect(dialog).toBeHidden();

	await expect(trigger).toBeFocused();
}

// Verify all workspace dialogs on desktop and mobile.
for (const viewport of viewports) {
	test.describe(`Dialog announcements — ${viewport.name}`, () => {
		test.beforeEach(async ({ page, workspace }) => {
			await page.setViewportSize({
				width: viewport.width,
				height: viewport.height,
			});

			seedTasks(workspace);
		});

		// Test 1: Create project dialog.
		test("exposes the create project title and description", async ({
			page,
			workspace,
		}) => {
			await workspace.signIn("/projects");

			const trigger = page.getByRole("button", {
				name: "New project",
				exact: true,
			});

			await trigger.click();

			const dialog = page.getByRole("dialog", {
				name: "New project",
				exact: true,
			});

			await expectDialogSemantics(
				dialog,
				"New project",
				"Organize related tasks in one place.",
			);

			await expect(
				dialog.getByLabel("Project name", {
					exact: true,
				}),
			).toBeFocused();

			await dismissDialog(page, dialog, trigger);
		});

		// Test 2: Edit project dialog.
		test("exposes the edit project title and description", async ({
			page,
			workspace,
		}) => {
			await workspace.signIn("/projects");

			const trigger = await openResourceAction(
				page,
				projectName,
				"Edit project",
			);

			const dialog = page.getByRole("dialog", {
				name: "Edit project",
				exact: true,
			});

			await expectDialogSemantics(
				dialog,
				"Edit project",
				"Update your project details.",
			);

			await expect(
				dialog.getByLabel("Project name", {
					exact: true,
				}),
			).toBeFocused();

			await dismissDialog(page, dialog, trigger);
		});

		// Test 3: Delete project confirmation.
		test("exposes the delete project confirmation", async ({
			page,
			workspace,
		}) => {
			await workspace.signIn("/projects");

			const trigger = await openResourceAction(
				page,
				projectName,
				"Delete project",
			);

			const title = `Delete ${projectName}?`;

			const dialog = page.getByRole("alertdialog", {
				name: title,
				exact: true,
			});

			await expectDialogSemantics(
				dialog,
				title,
				"This project and its associated tasks will be permanently deleted. This action cannot be undone.",
			);

			// Focus the safe action by default.
			await expect(
				dialog.getByRole("button", {
					name: "Cancel",
					exact: true,
				}),
			).toBeFocused();

			await dismissDialog(page, dialog, trigger);

			// Never delete data during accessibility checks.
			expect(
				workspace.projectRequests.some(
					(request) => request.method === "DELETE",
				),
			).toBe(false);
		});

		// Test 4: Create task dialog.
		test("exposes the create task title and description", async ({
			page,
			workspace,
		}) => {
			await workspace.signIn("/tasks");

			const trigger = page.getByRole("button", {
				name: "New task",
				exact: true,
			});

			await trigger.click();

			const dialog = page.getByRole("dialog", {
				name: "New task",
				exact: true,
			});

			await expectDialogSemantics(
				dialog,
				"New task",
				"Add a new task to your workspace.",
			);

			await expect(
				dialog.getByLabel("Task title", {
					exact: true,
				}),
			).toBeFocused();

			await dismissDialog(page, dialog, trigger);
		});

		// Test 5: Edit task dialog.
		test("exposes the edit task title and description", async ({
			page,
			workspace,
		}) => {
			await workspace.signIn("/tasks");

			const trigger = await openResourceAction(
				page,
				taskTitle,
				"Edit task",
			);

			const dialog = page.getByRole("dialog", {
				name: "Edit task",
				exact: true,
			});

			await expectDialogSemantics(
				dialog,
				"Edit task",
				"Update your task details.",
			);

			await expect(
				dialog.getByLabel("Task title", {
					exact: true,
				}),
			).toBeFocused();

			await dismissDialog(page, dialog, trigger);
		});

		// Test 6: Delete task confirmation.
		test("exposes the delete task confirmation", async ({
			page,
			workspace,
		}) => {
			await workspace.signIn("/tasks");

			const trigger = await openResourceAction(
				page,
				taskTitle,
				"Delete task",
			);

			const dialog = page.getByRole("alertdialog", {
				name: "Delete task?",
				exact: true,
			});

			await expectDialogSemantics(
				dialog,
				"Delete task?",
				`Permanently delete ${taskTitle}? This action cannot be undone`,
			);

			await expect(
				dialog.getByRole("button", {
					name: "Cancel",
					exact: true,
				}),
			).toBeFocused();

			await dismissDialog(page, dialog, trigger);

			expect(
				workspace.taskRequests.some(
					(request) => request.method === "DELETE",
				),
			).toBe(false);
		});

		// Test 7: Delete account confirmation.
		test("exposes the delete account confirmation", async ({
			page,
			workspace,
		}) => {
			await workspace.signIn("/settings");

			const trigger = page.getByRole("button", {
				name: "Delete account",
				exact: true,
			});

			await trigger.click();

			const dialog = page.getByRole("alertdialog", {
				name: "Delete your account?",
				exact: true,
			});

			await expectDialogSemantics(
				dialog,
				"Delete your account?",
				"Your account, projects and tasks will be permanently deleted. This action cannot be undone.",
			);

			await expect(
				dialog.getByRole("button", {
					name: "Cancel",
					exact: true,
				}),
			).toBeFocused();

			await dismissDialog(page, dialog, trigger);

			// Ensure no account deletion request was sent.
			expect(workspace.accountRequests).toEqual([]);
		});
	});
}
