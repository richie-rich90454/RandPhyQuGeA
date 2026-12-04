import { expect, test } from "@playwright/test";

test.describe("RandPhyQuGeA static application", () => {
	test("loads the home environment and renders navigation", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator("h1")).toContainText("Physics from models");
		await expect(page.getByRole("link", { name: "Learn", exact: true })).toBeVisible();
		await expect(page.getByRole("link", { name: "Practice", exact: true })).toBeVisible();
		await expect(page.getByRole("link", { name: "Examine", exact: true })).toBeVisible();
		await expect(page.getByRole("link", { name: "Explore", exact: true })).toBeVisible();
		await expect(page.getByRole("link", { name: "Library", exact: true })).toBeVisible();
		await expect(page.getByRole("link", { name: "Create", exact: true })).toBeVisible();
	});

	test("reads a curriculum unit and lesson with typeset mathematics", async ({ page }) => {
		await page.goto("/#/learn");
		await expect(page.locator("h1")).toContainText("AP Physics 1");
		await page.getByRole("link", { name: /Unit 1/ }).first().click();
		await expect(page.locator("h1")).toContainText("Kinematics");
		await page.locator("a.list-link").first().click();
		await expect(page.locator("article.lesson h1")).toBeVisible();
		await expect(page.locator(".katex").first()).toBeVisible();
		await expect(page.getByRole("link", { name: "Practice" }).first()).toBeVisible();
	});

	test("generates a practice set and exposes grading controls", async ({ page }) => {
		await page.goto("/#/practice");
		await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
		await expect(page.getByRole("button", { name: /Show hint/ })).toBeVisible();
		await page.getByRole("button", { name: /Show hint/ }).click();
		await expect(page.locator("ol li").first()).toBeVisible();
	});

	test("runs a simulation and records state", async ({ page }) => {
		await page.goto("/#/explore/sim/projectile");
		await expect(page.locator("h1")).toContainText("Projectile");
		await page.getByRole("button", { name: /Run/ }).click();
		await page.waitForTimeout(900);
		await expect(page.getByText(/Recorded x and y against time/i).first()).toBeVisible();
		await expect(page.locator("canvas").first()).toBeVisible();
	});

	test("opens the examination setup with a full paper structure", async ({ page }) => {
		await page.goto("/#/examine");
		await expect(page.locator("h1")).toContainText("AP Physics 1 examinations");
		await expect(page.getByText("40", { exact: true }).first()).toBeVisible();
		await expect(page.getByText("100 min").first()).toBeVisible();
	});

	test("begins a full generated examination and shows timer and navigator", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await expect(page.getByText(/remaining/)).toBeVisible();
		await expect(page.getByRole("heading", { name: /Question navigator/i })).toBeVisible();
		await expect(page.getByRole("button", { name: /Submit examination/i })).toBeVisible();
	});

	test("persists appearance preference and works offline after caching", async ({ page, context }) => {
		await page.goto("/#/settings");
		await page.getByRole("radio", { name: /Dark/ }).check();
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
		await page.reload();
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

		await page.goto("/");
		await page.evaluate(async () => {
			if ("serviceWorker" in navigator) await navigator.serviceWorker.ready;
		});
		await page.waitForTimeout(800);
		await context.setOffline(true);
		await page.reload();
		await expect(page.locator("h1")).toContainText("Physics from models");
		await context.setOffline(false);
	});
});
