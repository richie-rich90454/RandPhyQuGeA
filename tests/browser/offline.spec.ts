import { expect, test } from "@playwright/test";

test.describe("disconnected browser acceptance", () => {
	test.skip(({ browserName }) => browserName !== "chromium", "The disconnected acceptance script runs on Chromium.");

	test("completes essential learning, practice, simulation, experiment, exam, export, and persistence workflows offline", async ({ page, context }) => {
		await page.goto("/");
		await page.evaluate(async () => {
			if ("serviceWorker" in navigator) await navigator.serviceWorker.ready;
		});
		await page.waitForTimeout(800);
		await context.setOffline(true);
		await page.reload();
		await expect(page.locator("h1")).toContainText("Motion, forces, energy, and fluids");

		await page.goto("/#/learn");
		await page.getByRole("link", { name: /Unit 1/ }).first().click();
		await page.locator("a.list-link").first().click();
		await expect(page.locator("article.lesson h1")).toBeVisible();
		await expect(page.locator(".katex").first()).toBeVisible();
		await expect(page.locator("figure svg").first()).toBeVisible();

		await page.goto("/#/practice");
		await page.getByLabel("Seed (optional)").fill("offline-acceptance");
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
		await page.getByRole("button", { name: /Show hint/ }).click();
		await expect(page.locator("ol li").first()).toBeVisible();
		const numeric = page.getByLabel("Your answer");
		const symbolic = page.getByLabel("Your expression");
		if (await numeric.count()) await numeric.fill("0");
		else if (await page.locator("button.choice").count()) await page.locator("button.choice").first().click();
		else if (await symbolic.count()) await symbolic.fill("0");
		else await page.getByLabel(/Answer for part/).first().fill("0");
		await page.getByRole("button", { name: "Check answer" }).click();
		await expect(page.locator(".feedback")).toBeVisible();
		await page.getByRole("button", { name: "Show worked solution" }).click();
		await expect(page.getByText("Final answer").first()).toBeVisible();

		await page.goto("/#/explore/sim/projectile");
		await page.getByRole("button", { name: /Run/ }).click();
		await page.waitForTimeout(600);
		await expect(page.getByText(/Recorded x and y/)).toBeVisible();

		await page.goto("/#/explore/lab/constant-acceleration");
		await page.getByRole("button", { name: "Generate synthetic dataset" }).first().click();
		await expect(page.getByRole("heading", { name: "Analysis" })).toBeVisible();
		const csvDownload = page.waitForEvent("download");
		await page.getByRole("button", { name: "Export CSV" }).click();
		expect((await csvDownload).suggestedFilename()).toMatch(/\.csv$/);

		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await page.getByRole("button", { name: "Submit examination" }).click();
		await page.getByRole("button", { name: "Submit and score" }).click();
		await expect(page.getByText("Examination report")).toBeVisible({ timeout: 30000 });
		await expect(page.getByText("Question review")).toBeVisible();

		await page.goto("/#/library");
		const backupDownload = page.waitForEvent("download");
		await page.getByRole("button", { name: "Export backup" }).first().click();
		expect((await backupDownload).suggestedFilename()).toMatch(/backup-.*\.json/);

		await page.reload();
		await expect(page.getByText("Recorded attempts")).toBeVisible();
		await expect(page.getByText("Mean score")).toBeVisible();
		await context.setOffline(false);
	});
});
