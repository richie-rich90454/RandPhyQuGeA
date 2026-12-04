import { expect, test } from "@playwright/test";

test.describe("performance budgets", () => {
	test.skip(({ browserName }) => browserName !== "chromium", "Performance budgets are captured on Chromium.");

	test("startup, search, practice generation, and full examination stay within budget", async ({ page }) => {
		await page.goto("/");
		const navigation = await page.evaluate(() => {
			const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
			return entry ? entry.domContentLoadedEventEnd : 0;
		});
		expect(navigation).toBeLessThan(3000);

		await page.goto("/#/search");
		const searchStart = Date.now();
		await page.getByLabel("Search term").fill("friction");
		await expect(page.getByText(/results/)).toBeVisible();
		expect(Date.now() - searchStart).toBeLessThan(1500);

		await page.goto("/#/practice");
		const practiceStart = Date.now();
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
		expect(Date.now() - practiceStart).toBeLessThan(3000);

		await page.goto("/#/examine");
		const examStart = Date.now();
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		expect(Date.now() - examStart).toBeLessThan(5000);
	});

	test("four-times CPU throttling still completes essential workflows within degraded budgets", async ({ page, context }) => {
		const client = await context.newCDPSession(page);
		await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
		await page.goto("/");
		const navigation = await page.evaluate(() => {
			const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
			return entry ? entry.domContentLoadedEventEnd : 0;
		});
		expect(navigation).toBeLessThan(8000);

		await page.goto("/#/practice");
		const practiceStart = Date.now();
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
		expect(Date.now() - practiceStart).toBeLessThan(6000);

		await page.goto("/#/examine");
		const examStart = Date.now();
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		expect(Date.now() - examStart).toBeLessThan(10000);
	});
});
