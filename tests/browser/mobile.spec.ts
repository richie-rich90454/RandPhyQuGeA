import { expect, test } from "@playwright/test";

test.describe("mobile workflows", () => {
	test("uses bottom navigation and keeps the layout within the viewport", async ({ page }) => {
		await page.goto("/");
		await expect(page.getByRole("navigation", { name: "Primary navigation" }).last()).toBeVisible();
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
		expect(overflow).toBeLessThanOrEqual(1);
		await page.locator(".mobile-nav").getByRole("link", { name: "Learn" }).click();
		await expect(page.locator("h1")).toContainText("AP Physics 1");
		await page.locator(".mobile-nav").getByRole("link", { name: "Practice" }).click();
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
	});

	test("runs a simulation and opens settings on a phone viewport", async ({ page }) => {
		await page.goto("/#/explore/sim/spring-oscillator");
		await expect(page.locator("h1")).toContainText("Mass-spring");
		await page.getByRole("button", { name: /Run/ }).click();
		await page.waitForTimeout(600);
		await expect(page.getByText(/Recorded/).first()).toBeVisible();
		await page.locator(".mobile-nav").getByRole("link", { name: "Library" }).click();
		await expect(page.getByRole("heading", { name: /Library|Learner|Local/ }).first()).toBeVisible();
	});
});
