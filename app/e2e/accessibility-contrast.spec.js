import { test, expect } from "./fixtures/workspace.js";

for (const theme of ["light", "dark"]) {
	for (const route of ["/projects", "/tasks"]) {
		test(`uses accessible completion colors on ${route} in ${theme} mode`, async ({
			page,
			workspace,
		}) => {
			// Use a deterministic theme.
			await page.addInitScript((value) => {
				localStorage.setItem("planboard-theme", value);
			}, theme);

			// Populate a fully completed project with disposable data.
			workspace.tasks = [
				{
					id: "00000000-0000-4000-8000-000000000002",
					projectId: workspace.projects[0].id,
					title: "Completed accessibility test task",
					description: "",
					status: "DONE",
					priority: "LOW",
					dueDate: null,
					createdAt: "2026-01-01T00:00:00.000Z",
					updatedAt: "2026-01-01T00:00:00.000Z",
				},
			];

			await workspace.signIn(route);

			// Confirm the expected theme is active.
			await expect(page.locator("html")).toHaveClass(
				new RegExp(`\\b${theme}\\b`),
			);

			// Verify the completed project state.
			const percentage = page.getByText("100%", {
				exact: true,
			});

			const message = page.getByText("All tasks completed", {
				exact: true,
			});

			await expect(percentage).toBeVisible();
			await expect(message).toBeVisible();

			// Verify the theme-specific semantic foreground color.
			const expectedColor =
				theme === "light" ? "rgb(4, 120, 87)" : "rgb(52, 211, 153)";

			await expect(percentage).toHaveCSS("color", expectedColor);

			await expect(message).toHaveCSS("color", expectedColor);
		});
	}
}

for (const theme of ["light", "dark"]) {
	test(`uses accessible amber colors in ${theme} mode`, async ({
		page,
		workspace,
	}) => {
		// Use a deterministic theme.
		await page.addInitScript((value) => {
			localStorage.setItem("planboard-theme", value);
		}, theme);

		// Use a predictable calendar date.
		await page.clock.setFixedTime(new Date(2026, 0, 15, 12));

		// Seed an in-progress task with medium priority.
		workspace.tasks = [
			{
				id: "00000000-0000-4000-8000-000000000002",
				projectId: workspace.projects[0].id,
				title: "Accessibility contrast test",
				description: "",
				status: "IN_PROGRESS",
				priority: "MEDIUM",
				dueDate: "2026-01-15T00:00:00.000Z",
				createdAt: "2026-01-01T00:00:00.000Z",
				updatedAt: "2026-01-01T00:00:00.000Z",
			},
		];

		await workspace.signIn("/tasks");

		// Confirm the active theme.
		await expect(page.locator("html")).toHaveClass(
			new RegExp(`\\b${theme}\\b`),
		);

		// Resolve the expected semantic amber color.
		const expectedColor =
			theme === "light" ? "rgb(133, 77, 14)" : "rgb(251, 191, 36)";

		// Scope assertions to the disposable task.
		const task = page.getByRole("listitem").filter({
			hasText: "Accessibility contrast test",
		});

		await expect(task).toBeVisible();

		// Verify status, priority and deadline colors.
		for (const label of ["In Progress", "Medium", "Due today"]) {
			const badge = task.getByText(label, {
				exact: true,
			});

			await expect(badge).toBeVisible();

			await expect(badge).toHaveCSS("color", expectedColor);
		}

		// Open the create-task form.
		await page
			.getByRole("button", {
				name: "New task",
				exact: true,
			})
			.click();

		const dialog = page.getByRole("dialog", {
			name: "New task",
		});

		await expect(dialog).toBeVisible();

		// Verify the default medium-priority badge.
		await expect(
			dialog.getByText("Medium", {
				exact: true,
			}),
		).toHaveCSS("color", expectedColor);
	});
}

// Verify destructive action colors on the project deletion dialog.
test("uses accessible destructive colors for project deletion", async ({
	page,
	workspace,
}) => {
	// Use the light theme where the contrast failure occurred.
	await page.addInitScript(() => {
		localStorage.setItem("planboard-theme", "light");
	});

	await workspace.signIn("/projects");

	const projectName = workspace.projects[0].name;

	await page
		.getByRole("button", {
			name: `Actions for ${projectName}`,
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
		name: `Delete ${projectName}?`,
	});

	const action = dialog.getByRole("button", {
		name: "Delete",
		exact: true,
	});

	// Verify the foreground color in normal and hover states.
	await expect(action).toHaveCSS("color", "rgb(153, 27, 27)");

	await action.hover();

	await expect(action).toHaveCSS("color", "rgb(153, 27, 27)");

	// Cancel without deleting project data.
	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	expect(
		workspace.projectRequests.filter(({ method }) => method === "DELETE"),
	).toEqual([]);
});

// Verify destructive action colors on the task deletion dialog.
test("uses accessible destructive colors for task deletion", async ({
	page,
	workspace,
}) => {
	await page.addInitScript(() => {
		localStorage.setItem("planboard-theme", "light");
	});

	// Seed a disposable task.
	const taskTitle = "Contrast test task";

	workspace.tasks = [
		{
			id: "00000000-0000-4000-8000-000000000002",
			projectId: workspace.projects[0].id,
			title: taskTitle,
			description: "",
			status: "TODO",
			priority: "MEDIUM",
			dueDate: null,
			createdAt: "2026-01-01T00:00:00.000Z",
			updatedAt: "2026-01-01T00:00:00.000Z",
		},
	];

	await workspace.signIn("/tasks");

	await page
		.getByRole("button", {
			name: `Actions for ${taskTitle}`,
			exact: true,
		})
		.click();

	await page
		.getByRole("menuitem", {
			name: "Delete task",
			exact: true,
		})
		.click();

	const dialog = page.getByRole("alertdialog", {
		name: "Delete task?",
	});

	const action = dialog.getByRole("button", {
		name: "Delete task",
		exact: true,
	});

	await expect(action).toHaveCSS("color", "rgb(153, 27, 27)");

	await action.hover();

	await expect(action).toHaveCSS("color", "rgb(153, 27, 27)");

	// Cancel without deleting task data.
	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	expect(
		workspace.taskRequests.filter(({ method }) => method === "DELETE"),
	).toEqual([]);
});

// Verify the account deletion trigger and confirmation action.
test("uses accessible destructive colors for account deletion", async ({
	page,
	workspace,
}) => {
	await page.addInitScript(() => {
		localStorage.setItem("planboard-theme", "light");
	});

	await workspace.signIn("/settings");

	const trigger = page.getByRole("button", {
		name: "Delete account",
		exact: true,
	});

	await expect(trigger).toHaveCSS("color", "rgb(153, 27, 27)");

	await trigger.hover();

	await expect(trigger).toHaveCSS("color", "rgb(153, 27, 27)");

	await trigger.click();

	const dialog = page.getByRole("alertdialog", {
		name: "Delete your account?",
	});

	const action = dialog.getByRole("button", {
		name: "Verify and delete",
		exact: true,
	});

	await expect(action).toHaveCSS("color", "rgb(153, 27, 27)");

	await action.hover();

	await expect(action).toHaveCSS("color", "rgb(153, 27, 27)");

	// Close without submitting an account deletion request.
	await dialog
		.getByRole("button", {
			name: "Cancel",
			exact: true,
		})
		.click();

	await expect(dialog).toBeHidden();

	expect(workspace.accountRequests).toEqual([]);
});

for (const theme of ["light", "dark"]) {
	test(`uses visible input boundaries in ${theme} mode`, async ({ page }) => {
		// Apply a deterministic theme before loading the page.
		await page.addInitScript((value) => {
			localStorage.setItem("planboard-theme", value);
		}, theme);

		await page.goto("/login");

		// Verify the active theme.
		await expect(page.locator("html")).toHaveClass(
			new RegExp(`\\b${theme}\\b`),
		);

		const email = page.getByLabel("Email", {
			exact: true,
		});

		const password = page.getByLabel("Password", {
			exact: true,
		});

		const expectedBorder =
			theme === "light" ? "rgb(113, 113, 122)" : "rgb(133, 133, 143)";

		// Verify visible input boundaries when not focused.
		await email.blur();
		await password.blur();

		await expect(email).toHaveCSS("border-top-color", expectedBorder);

		await expect(password).toHaveCSS("border-top-color", expectedBorder);

		// Verify that the focused input preserves a visible border.
		await email.focus();

		await expect(email).toBeFocused();

		await expect(email).toHaveCSS("border-top-color", expectedBorder);
	});
}