import { test, expect } from "./fixtures/workspace.js";

// Define the expected public route titles.
const publicRoutes = [
	{
		path: "/login",
		title: "Login | PlanBoard",
	},
	{
		path: "/register",
		title: "Register | PlanBoard",
	},
	{
		path: "/forgot-password",
		title: "Forgot Password | PlanBoard",
	},
	{
		path: "/unknown-planboard-route",
		title: "Page not found | PlanBoard",
	},
];

// Verify descriptive titles when public routes are loaded directly.
for (const route of publicRoutes) {
	test(`sets the correct browser title for ${route.path}`, async ({
		page,
	}) => {
		await page.goto(route.path);

		await expect(page).toHaveTitle(route.title);
	});
}

// Verify title changes during public client-side navigation.
test("updates browser titles during authentication page navigation", async ({
	page,
}) => {
	await page.goto("/login");

	await expect(page).toHaveTitle("Login | PlanBoard");

	// Navigate to registration.
	await page
		.getByRole("link", {
			name: "Register",
			exact: true,
		})
		.click();

	await expect(page).toHaveURL("/register");

	await expect(page).toHaveTitle("Register | PlanBoard");

	// Return to login.
	await page
		.getByRole("link", {
			name: "Log in",
			exact: true,
		})
		.click();

	await expect(page).toHaveTitle("Login | PlanBoard");

	// Navigate to password recovery.
	await page
		.getByRole("link", {
			name: "Forgot password?",
		})
		.click();

	await expect(page).toHaveTitle("Forgot Password | PlanBoard");

	// Return to login again.
	await page
		.getByRole("link", {
			name: "Back to log in",
		})
		.click();

	await expect(page).toHaveTitle("Login | PlanBoard");
});

// Verify the daily planner browser title.
test("sets the correct daily planner title", async ({ page, workspace }) => {
	await workspace.signIn("/today");

	await expect(page).toHaveTitle("Today | PlanBoard");
});

// Verify title changes across authentication boundaries.
test("updates browser titles after login and logout", async ({
	page,
	workspace,
}) => {
	await workspace.signIn("/projects");

	await expect(page).toHaveTitle("Projects | PlanBoard");

	// Open the authenticated account menu.
	await page
		.getByRole("button", {
			name: `${workspace.profile.name}, open account menu`,
			exact: true,
		})
		.click();

	// Sign out using the mocked authentication service.
	await page
		.getByRole("menuitem", {
			name: "Log out",
			exact: true,
		})
		.click();

	await expect(page).toHaveURL("/login");

	// Verify that the previous workspace title is not retained.
	await expect(page).toHaveTitle("Login | PlanBoard");
});
