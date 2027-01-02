import { test, expect } from "./fixtures/test.js";

const PLANBOARD_URL = "https://planboard.from-mm.dev";

const NOTICE_TITLE = "Open PlanBoard in your browser";

const embeddedBrowsers = [
	{
		name: "Facebook",
		userAgent:
			"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) " +
			"AppleWebKit/605.1.15 Mobile/15E148 " +
			"[FBAN/FBIOS;FBAV/500.0.0]",
	},
	{
		name: "Instagram",
		userAgent:
			"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) " +
			"AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0.0",
	},
	{
		name: "Messenger",
		userAgent:
			"Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 " +
			"[FBAN/MessengerForiOS;FBAV/500.0.0]",
	},
];

const regularBrowsers = [
	{
		name: "Desktop Chrome",
		userAgent:
			"Mozilla/5.0 (X11; Linux x86_64) " +
			"AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
		viewport: {
			width: 1280,
			height: 800,
		},
	},
	{
		name: "Mobile Safari",
		userAgent:
			"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) " +
			"AppleWebKit/605.1.15 Version/18.0 " +
			"Mobile/15E148 Safari/604.1",
		viewport: {
			width: 390,
			height: 844,
		},
	},
];

const authPages = [
	{
		path: "/login",
		submit: "Log in",
	},
	{
		path: "/register",
		submit: "Create account",
	},
];

// Verify browser compatibility guidance on both authentication pages.
for (const browser of embeddedBrowsers) {
	test.describe(browser.name, () => {
		test.use({
			userAgent: browser.userAgent,
			viewport: {
				width: 390,
				height: 844,
			},
			hasTouch: true,
		});

		for (const route of authPages) {
			test(`shows browser notice on ${route.path}`, async ({ page }) => {
				await page.goto(route.path);

				const notice = page.getByRole("region", {
					name: NOTICE_TITLE,
				});

				// Verify the compatibility notice is accessible.
				await expect(notice).toBeVisible();

				await expect(
					notice.getByRole("heading", {
						name: NOTICE_TITLE,
						level: 2,
					}),
				).toBeVisible();

				// Keep the public application address available.
				await expect(
					notice.getByText(PLANBOARD_URL, {
						exact: true,
					}),
				).toBeVisible();

				await expect(
					notice.getByRole("button", {
						name: "Copy PlanBoard link",
						exact: true,
					}),
				).toBeEnabled();

				// Prevent access to the Google popup action.
				await expect(
					page.getByRole("button", {
						name: "Sign in with Google",
						exact: true,
					}),
				).toHaveCount(0);

				// Preserve email and password authentication.
				await expect(
					page.getByLabel("Email", { exact: true }),
				).toBeEnabled();

				await expect(
					page.getByLabel("Password", { exact: true }),
				).toBeEnabled();

				await expect(
					page.getByRole("button", {
						name: route.submit,
						exact: true,
					}),
				).toBeEnabled();
			});
		}
	});
}

// Verify supported browsers retain their original authentication controls.
for (const browser of regularBrowsers) {
	test.describe(browser.name, () => {
		test.use({
			userAgent: browser.userAgent,
			viewport: browser.viewport,
		});

		for (const route of authPages) {
			test(`retains Google sign-in on ${route.path}`, async ({
				page,
			}) => {
				await page.goto(route.path);

				await expect(
					page.getByRole("button", {
						name: "Sign in with Google",
						exact: true,
					}),
				).toBeVisible();

				await expect(
					page.getByRole("button", {
						name: "Sign in with Google",
						exact: true,
					}),
				).toBeEnabled();

				await expect(
					page.getByRole("region", {
						name: NOTICE_TITLE,
					}),
				).toHaveCount(0);
			});
		}
	});
}

// Verify clipboard behavior without accessing the real clipboard.
test.describe("In-app browser notice actions", () => {
	test.use({
		userAgent: embeddedBrowsers[1].userAgent,
		viewport: {
			width: 390,
			height: 844,
		},
	});

	test("copies the public PlanBoard URL and announces success", async ({
		page,
	}) => {
		// Replace clipboard access with an isolated test implementation.
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value: {
					writeText: async (value) => {
						window.__copiedPlanBoardLink = value;
					},
				},
			});
		});

		await page.goto("/login");

		const notice = page.getByRole("region", {
			name: NOTICE_TITLE,
		});

		await notice
			.getByRole("button", {
				name: "Copy PlanBoard link",
				exact: true,
			})
			.click();

		// Verify that only the public URL was copied.
		const copiedUrl = await page.evaluate(
			() => window.__copiedPlanBoardLink,
		);

		expect(copiedUrl).toBe(PLANBOARD_URL);

		await expect(notice.getByRole("status")).toHaveText(
			"Link copied. Open it in Safari or Chrome.",
		);

		// Copying the address must not submit the login form.
		await expect(page).toHaveURL("/login");

		await expect(
			page.getByText("Email is required", {
				exact: true,
			}),
		).toHaveCount(0);
	});

	test("provides manual copying when clipboard access is rejected", async ({
		page,
	}) => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value: {
					writeText: async () => {
						throw new Error("Clipboard access denied");
					},
				},
			});
		});

		await page.goto("/login");

		const notice = page.getByRole("region", {
			name: NOTICE_TITLE,
		});

		await notice
			.getByRole("button", {
				name: "Copy PlanBoard link",
				exact: true,
			})
			.click();

		await expect(notice.getByRole("status")).toHaveText(
			"Unable to copy automatically. Please copy the address above manually.",
		);

		await expect(
			notice.getByText(PLANBOARD_URL, {
				exact: true,
			}),
		).toBeVisible();

		await expect(
			notice.getByRole("button", {
				name: "Copy PlanBoard link",
				exact: true,
			}),
		).toBeEnabled();
	});

	test("handles an unavailable clipboard API", async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "clipboard", {
				configurable: true,
				value: undefined,
			});
		});

		await page.goto("/register");

		const notice = page.getByRole("region", {
			name: NOTICE_TITLE,
		});

		await notice
			.getByRole("button", {
				name: "Copy PlanBoard link",
				exact: true,
			})
			.click();

		await expect(notice.getByRole("status")).toHaveText(
			"Unable to copy automatically. Please copy the address above manually.",
		);

		await expect(
			notice.getByText(PLANBOARD_URL, {
				exact: true,
			}),
		).toBeVisible();

		await expect(page).toHaveURL("/register");
	});

	test("preserves email login validation in embedded browsers", async ({
		page,
	}) => {
		await page.goto("/login");

		await page
			.getByRole("button", {
				name: "Log in",
				exact: true,
			})
			.click();

		await expect(
			page.getByText("Email is required", {
				exact: true,
			}),
		).toBeVisible();

		await expect(
			page.getByText("Password is required", {
				exact: true,
			}),
		).toBeVisible();

		await expect(
			page.getByRole("region", {
				name: NOTICE_TITLE,
			}),
		).toBeVisible();

		await expect(page).toHaveURL("/login");
	});
});
