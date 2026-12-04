import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
async function audit(page: Page, state: string, issues: string[]): Promise<void> {
	await page.waitForTimeout(300);
	const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
	for (const violation of results.violations) {
		if (violation.impact !== "serious" && violation.impact !== "critical") continue;
		for (const node of violation.nodes) {
			issues.push(
				`${state} | ${violation.id} | ${violation.impact} | ${node.target.join(" ")} | ${(node.failureSummary ?? "").replace(/\s+/g, " ")}`
			);
		}
	}
}
async function unnamedFormControls(page: Page): Promise<string[]> {
	return page.evaluate(() => {
		const controls = Array.from(document.querySelectorAll<HTMLElement>("input, select, textarea"));
		const unnamed: string[] = [];
		for (const control of controls) {
			if (control instanceof HTMLInputElement && control.type === "hidden") continue;
			const style = getComputedStyle(control);
			if (style.display === "none" || style.visibility === "hidden") continue;
			if (control.closest("[hidden]")) continue;
			let name = control.getAttribute("aria-label")?.trim() ?? "";
			const labelledBy = control.getAttribute("aria-labelledby");
			if (!name && labelledBy) name = labelledBy.split(/\s+/).map((id) => document.getElementById(id)?.textContent?.trim() ?? "").join(" ").trim();
			if (!name && control.id) {
				const explicit = Array.from(document.querySelectorAll("label")).find((label) => label.htmlFor === control.id);
				name = explicit?.textContent?.trim() ?? "";
			}
			if (!name) name = control.closest("label")?.textContent?.trim() ?? "";
			if (!name) name = control.getAttribute("title")?.trim() ?? "";
			if (!name) {
				const label = control.tagName.toLowerCase();
				const type = control.getAttribute("type");
				unnamed.push(`${label}${type ? `[type=${type}]` : ""}#${control.id || "(no id)"}`);
			}
		}
		return unnamed;
	});
}
test.describe("comprehensive accessibility", () => {
	test.beforeEach(async ({ browserName }) => {
		test.skip(browserName !== "chromium", "Comprehensive accessibility checks run on Chromium only.");
	});
	test("has no serious or critical axe violations across primary states", async ({ page }) => {
		test.setTimeout(240000);
		const issues: string[] = [];
		await page.goto("/");
		await expect(page.locator("h1")).toContainText("Motion, forces, energy, and fluids");
		await audit(page, "home /", issues);
		await page.goto("/#/learn");
		await expect(page.locator("h1")).toContainText("Physics");
		await audit(page, "curriculum /#/learn", issues);
		await page.goto("/#/learn/ap1.u1/ap1.u1.l1");
		await expect(page.locator("article.lesson h1")).toBeVisible();
		await audit(page, "lesson /#/learn/ap1.u1/ap1.u1.l1", issues);
		await page.goto("/#/practice");
		await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();
		await audit(page, "practice setup /#/practice", issues);
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
		await audit(page, "practice session /#/practice/session", issues);
		await page.goto("/#/examine");
		await expect(page.locator("h1")).toContainText("Examinations");
		await audit(page, "examine setup /#/examine", issues);
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await expect(page.getByRole("heading", { name: /Question navigator/i })).toBeVisible();
		await audit(page, "exam session /#/examine/session", issues);
		await page.goto("/#/explore");
		await expect(page.locator("h1")).toContainText("Simulations and experiments");
		await audit(page, "explore index /#/explore", issues);
		await page.goto("/#/explore/sim/projectile");
		await expect(page.locator("h1")).toContainText("Projectile");
		await page.getByRole("button", { name: /Run/ }).click();
		await expect(page.getByText(/Recorded x and y against time/i).first()).toBeVisible({ timeout: 15000 });
		await audit(page, "simulation running /#/explore/sim/projectile", issues);
		await page.goto("/#/explore/lab/constant-acceleration");
		await expect(page.getByRole("button", { name: "Generate synthetic dataset" }).first()).toBeVisible();
		await page.getByRole("button", { name: "Generate synthetic dataset" }).first().click();
		await expect(page.getByRole("heading", { name: "Analysis" })).toBeVisible();
		await audit(page, "experiment generated /#/explore/lab/constant-acceleration", issues);
		await page.goto("/#/library");
		await expect(page.getByText("Recorded attempts")).toBeVisible();
		for (const tab of ["Overview", "History", "Saved work", "Notebook", "Experiments", "Profiles and data"]) {
			await page.getByRole("tab", { name: tab }).click();
			await audit(page, `library tab ${tab} /#/library`, issues);
		}
		await page.goto("/#/create");
		await expect(page.getByRole("tab", { name: "Drafts" })).toBeVisible();
		for (const tab of ["Drafts", "Packages", "Validation tools"]) {
			await page.getByRole("tab", { name: tab }).click();
			await audit(page, `create tab ${tab} /#/create`, issues);
		}
		await page.goto("/#/search");
		await page.getByLabel("Search term").fill("friction");
		await expect(page.locator("a.list-link").first()).toBeVisible();
		await audit(page, "search results /#/search (term: friction)", issues);
		await page.goto("/#/settings");
		await expect(page.locator("h1")).toContainText("Application preferences");
		await audit(page, "settings /#/settings", issues);
		expect(issues, "Serious or critical WCAG A/AA axe violations").toEqual([]);
	});
	test("skip link moves focus to the main content without leaving the page", async ({ page }) => {
		await page.goto("/");
		await page.keyboard.press("Tab");
		await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
		await page.keyboard.press("Enter");
		await expect(page.locator("#main-content")).toBeFocused();
		await expect(page.locator("h1")).toContainText("Motion, forces, energy, and fluids");
	});
	test("Ctrl+K opens the command palette and Escape closes it", async ({ page }) => {
		await page.goto("/");
		await page.keyboard.press("Control+k");
		const palette = page.getByRole("dialog", { name: "Command palette" });
		await expect(palette).toBeVisible();
		await expect(page.getByLabel("Search commands")).toBeFocused();
		await page.keyboard.press("Escape");
		await expect(palette).toBeHidden();
	});
	test("tab order reaches the primary navigation", async ({ page }) => {
		await page.goto("/");
		let reached = false;
		for (let index = 0; index < 25; index++) {
			await page.keyboard.press("Tab");
			reached = await page.evaluate(() => Boolean(document.activeElement?.closest('aside[aria-label="Primary navigation"] nav, nav.mobile-nav')));
			if (reached) break;
		}
		expect(reached).toBe(true);
	});
	test("native dialogs close with Escape", async ({ page }) => {
		await page.goto("/#/library");
		await page.getByRole("button", { name: "New profile" }).click();
		await expect(page.getByRole("heading", { name: "Create local profile" })).toBeVisible();
		await expect(page.locator("dialog[open]")).toHaveCount(1);
		await page.keyboard.press("Escape");
		await expect(page.locator("dialog[open]")).toHaveCount(0);
		await page.getByRole("tab", { name: "Notebook" }).click();
		await page.getByRole("button", { name: "New entry" }).click();
		await expect(page.getByRole("heading", { name: "New notebook entry" })).toBeVisible();
		await expect(page.locator("dialog[open]")).toHaveCount(1);
		await page.keyboard.press("Escape");
		await expect(page.locator("dialog[open]")).toHaveCount(0);
	});
	test("dialogs expose their own visible title as the accessible name", async ({ page }) => {
		await page.goto("/#/library");
		await page.getByRole("button", { name: "New profile" }).click();
		await expect(page.getByRole("dialog", { name: "Create local profile" })).toBeVisible();
		await page.keyboard.press("Escape");
		await page.getByRole("tab", { name: "Notebook" }).click();
		await page.getByRole("button", { name: "New entry" }).click();
		await expect(page.getByRole("dialog", { name: "New notebook entry" })).toBeVisible();
	});
	test("form controls expose accessible names on setup pages", async ({ page }) => {
		await page.goto("/#/practice");
		expect(await unnamedFormControls(page), "practice setup controls").toEqual([]);
		await page.goto("/#/settings");
		expect(await unnamedFormControls(page), "settings controls").toEqual([]);
		await page.goto("/#/examine");
		expect(await unnamedFormControls(page), "examine setup controls").toEqual([]);
	});
	test("reduced-motion emulation loads without errors and simulation controls remain usable", async ({ page }) => {
		const pageErrors: string[] = [];
		page.on("pageerror", (error) => pageErrors.push(error.message));
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/#/explore/sim/spring-oscillator");
		await expect(page.locator("h1")).toContainText("Mass-spring");
		await page.getByRole("button", { name: /Run/ }).click();
		await expect(page.getByRole("button", { name: /Pause/ })).toBeVisible();
		await page.getByRole("button", { name: /Pause/ }).click();
		await expect(page.getByRole("button", { name: /Run/ })).toBeVisible();
		await page.getByRole("button", { name: "Step" }).click();
		await page.getByRole("button", { name: "Reset" }).click();
		// Service-worker registration failures are environmental and covered by the offline suite.
		const applicationErrors = pageErrors.filter((error) => !/ServiceWorker/i.test(error));
		expect(applicationErrors).toEqual([]);
	});
	test("dark and high-contrast modes have no serious axe violations on representative pages", async ({ page }) => {
		const issues: string[] = [];
		await page.goto("/#/settings");
		await page.getByRole("radio", { name: /Dark/ }).check();
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
		await page.goto("/");
		await expect(page.locator("h1")).toContainText("Motion, forces, energy, and fluids");
		await audit(page, "dark home /", issues);
		await page.goto("/#/learn");
		await expect(page.locator("h1")).toContainText("Physics");
		await audit(page, "dark curriculum /#/learn", issues);
		await page.goto("/#/settings");
		await page.getByRole("radio", { name: /Light/ }).check();
		await page.getByRole("checkbox", { name: /High contrast/ }).check();
		await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
		await expect(page.locator("html")).toHaveAttribute("data-contrast", "high");
		await page.goto("/#/practice");
		await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();
		await audit(page, "high-contrast practice /#/practice", issues);
		await page.goto("/#/explore");
		await expect(page.locator("h1")).toContainText("Simulations and experiments");
		await audit(page, "high-contrast explore /#/explore", issues);
		expect(issues, "Serious or critical WCAG A/AA axe violations in dark or high-contrast modes").toEqual([]);
	});
});
