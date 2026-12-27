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
