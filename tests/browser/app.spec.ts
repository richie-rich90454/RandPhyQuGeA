import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("RandPhyQuGeA static application", () => {
	test("loads the home environment and renders navigation", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator("h1")).toContainText("Motion, forces, energy, and fluids");
		const navigation = page.getByRole("complementary", { name: "Primary navigation" });
		await expect(navigation.getByRole("link", { name: "Learn", exact: true })).toBeVisible();
		await expect(navigation.getByRole("link", { name: "Practice", exact: true })).toBeVisible();
		await expect(navigation.getByRole("link", { name: "Examine", exact: true })).toBeVisible();
		await expect(navigation.getByRole("link", { name: "Explore", exact: true })).toBeVisible();
		await expect(navigation.getByRole("link", { name: "Library", exact: true })).toBeVisible();
		await expect(navigation.getByRole("link", { name: "Create", exact: true })).toBeVisible();
	});

	test("reads a curriculum unit and lesson with typeset mathematics", async ({ page }) => {
		await page.goto("/#/learn");
		await expect(page.locator("h1")).toContainText("Physics");
		await page.getByRole("link", { name: /Unit 1/ }).first().click();
		await expect(page.locator("h1")).toContainText("Kinematics");
		await page.locator("a.list-link").first().click();
		await expect(page.locator("article.lesson h1")).toBeVisible();
		await expect(page.locator("h1")).toHaveCount(1);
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
		await expect(page.locator("h1")).toContainText("Examinations");
		await expect(page.getByText("42", { exact: true }).first()).toBeVisible();
		await expect(page.getByText("95 min").first()).toBeVisible();
	});

	test("begins a full generated examination and shows timer and navigator", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await expect(page.getByText(/^\d+:\d{2}:\d{2} remaining$/)).toBeVisible();
		await expect(page.getByRole("heading", { name: /Question navigator/i })).toBeVisible();
		await expect(page.getByRole("button", { name: /Submit examination/i })).toBeVisible();
	});

	test("counts examination time once per second without auto-submitting", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		const timer = page.getByText(/^\d+:\d{2}:\d{2} remaining$/);
		const read = async () => {
			const [hours, minutes, seconds] = (await timer.innerText()).split(" ")[0]!.split(":").map(Number);
			return hours! * 3600 + minutes! * 60 + seconds!;
		};
		const start = await read();
		await page.waitForTimeout(3200);
		const elapsed = start - (await read());
		expect(elapsed).toBeGreaterThanOrEqual(2);
		expect(elapsed).toBeLessThanOrEqual(5);
		await expect(page.getByRole("button", { name: /Submit examination/i })).toBeVisible();
	});

	test("opens printable practice and examination papers without a popup error", async ({ page }) => {
		await page.goto("/#/practice");
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		await page.getByRole("button", { name: "Finish session" }).click();
		const practicePopupPromise = page.waitForEvent("popup");
		await page.getByRole("button", { name: "Print worksheet" }).click();
		const practicePopup = await practicePopupPromise;
		await expect(practicePopup.locator("h1")).toContainText("AP Physics 1 Practice");
		await practicePopup.close();

		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await page.getByRole("button", { name: "Submit examination" }).click();
		await page.getByRole("button", { name: "Submit and score" }).click();
		await expect(page.getByText("Examination report")).toBeVisible({ timeout: 30000 });
		const examPopupPromise = page.waitForEvent("popup");
		await page.getByRole("button", { name: "Print paper" }).click();
		const examPopup = await examPopupPromise;
		await expect(examPopup.locator("h1")).toContainText("AP Physics 1");
		await examPopup.close();
	});

	test("submits a full examination and reports a score", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await page.getByRole("button", { name: "Submit examination" }).click();
		await page.getByRole("button", { name: "Submit and score" }).click();
		await expect(page.getByText("Examination report")).toBeVisible({ timeout: 30000 });
		await expect(page.getByText("Question review")).toBeVisible();
		await expect(page.getByText(/Total points/)).toBeVisible();
		await page.locator("section[aria-labelledby='review-heading'] details").first().locator("summary").click();
		await page.getByRole("button", { name: "Save to library" }).first().click();
		await expect(page.getByText("Question saved to the library.")).toBeVisible();
	});

	test("grades a practice response and records it in the library", async ({ page }) => {
		await page.goto("/#/practice");
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
		const numeric = page.getByLabel("Your answer");
		const symbolic = page.getByLabel("Your expression");
		const part = page.getByLabel(/Answer for part/).first();
		if (await numeric.count()) {
			await numeric.fill("0");
		} else if (await page.locator("button.choice").count()) {
			await page.locator("button.choice").first().click();
		} else if (await symbolic.count()) {
			await symbolic.fill("0");
		} else {
			await part.fill("0");
		}
		await page.getByRole("button", { name: "Check answer" }).click();
		await expect(page.locator(".feedback")).toBeVisible();
		await page.goto("/#/library");
		await expect(page.getByText("Recorded attempts")).toBeVisible();
		await expect(page.getByText("Mean score")).toBeVisible();
	});

	test("has no serious accessibility violations on primary pages", async ({ page }) => {
		for (const route of ["/", "/#/learn", "/#/learn/ap1.u1/ap1.u1.l1", "/#/practice", "/#/explore", "/#/library", "/#/settings"]) {
			await page.goto(route);
			await page.waitForTimeout(300);
			const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
			const serious = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
			expect(serious.map((violation) => `${route} ${violation.id}: ${violation.nodes.map((node) => `${node.target.join(" ")} ${node.failureSummary ?? ""}`).join(" | ")}`)).toEqual([]);
		}
		await page.goto("/#/settings");
		await page.getByRole("radio", { name: /Dark/ }).check();
		await page.goto("/");
		const darkResults = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
		const darkSerious = darkResults.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
		expect(darkSerious.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(" | ")}`)).toEqual([]);
		await page.goto("/#/settings");
		await page.getByRole("checkbox", { name: /High contrast/ }).check();
		await page.goto("/#/learn");
		const contrastResults = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
		const contrastSerious = contrastResults.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
		expect(contrastSerious.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(" | ")}`)).toEqual([]);
	});

	test("validates and saves an authoring draft and exports a profile backup", async ({ page }) => {
		await page.goto("/#/create");
		await expect(page.getByText("Learner").first()).toBeVisible();
		await page.getByRole("button", { name: "Validate" }).click();
		await expect(page.getByText("Valid question draft.")).toBeVisible();
		await page.getByRole("button", { name: "Save draft" }).click();
		await expect(page.getByText("Draft saved locally.")).toBeVisible();
		await expect(page.getByText("Untitled draft").first()).toBeVisible();

		await page.goto("/#/library");
		await expect(page.getByText("Recorded attempts")).toBeVisible();
		const downloadPromise = page.waitForEvent("download");
		await page.getByRole("button", { name: "Export backup" }).first().click();
		const download = await downloadPromise;
		expect(download.suggestedFilename()).toMatch(/randphyqugea-backup-.*\.json/);
	});

	test("exports and restores a profile backup", async ({ page }) => {
		await page.goto("/#/library?tab=notebook");
		await expect(page.getByRole("button", { name: "New entry" })).toBeEnabled();
		await page.getByRole("button", { name: "New entry" }).click();
		const noteDialog = page.getByRole("dialog", { name: "New notebook entry" });
		await noteDialog.getByLabel("Title").fill("Restore target");
		await noteDialog.getByLabel("Notes").fill("This note should return after restoring the exported profile.");
		await noteDialog.getByRole("button", { name: "Save entry" }).click();
		await expect(page.getByText("Restore target")).toBeVisible();
		await page.getByRole("tab", { name: "Profiles and data" }).click();
		const downloadPromise = page.waitForEvent("download");
		await page.getByRole("button", { name: "Export active profile" }).click();
		const download = await downloadPromise;
		const filePath = await download.path();
		expect(filePath).toBeTruthy();
		await page.getByRole("tab", { name: "Notebook" }).click();
		await page.getByText("Restore target").click();
		page.once("dialog", (dialog) => dialog.accept());
		await page.locator("details").filter({ hasText: "Restore target" }).getByRole("button", { name: "Delete" }).click();
		await expect(page.getByText("Restore target")).toHaveCount(0);
		await page.getByRole("tab", { name: "Profiles and data" }).click();
		page.once("dialog", (dialog) => dialog.accept());
		await page.locator('input[type="file"]').setInputFiles(filePath!);
		await expect(page.getByText("Backup restored. Reloading records.")).toBeVisible({ timeout: 30000 });
		await page.getByRole("tab", { name: "Notebook" }).click();
		await expect(page.getByText("Restore target")).toBeVisible();
	});

	test("opens the examination calculator and evaluates an expression", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/);
		await page.getByRole("button", { name: "Calculator" }).click();
		await page.getByLabel("Expression").fill("2+2");
		await page.getByRole("button", { name: "=", exact: true }).click();
		await expect(page.locator(".stat-value")).toContainText("4");
		await page.getByRole("button", { name: "(", exact: true }).click();
		await expect(page.getByLabel("Expression")).toHaveValue("2+2(");
		await page.getByRole("button", { name: "Clear" }).click();
		await expect(page.getByLabel("Expression")).toHaveValue("");
	});

	test("exports and re-imports a verified content package with its collection", async ({ page }) => {
		await page.goto("/#/library?tab=saved");
		await page.getByRole("button", { name: "New collection" }).click();
		const collectionDialog = page.getByRole("dialog", { name: "New collection" });
		await collectionDialog.getByLabel("Name").fill("Package collection");
		await collectionDialog.getByRole("button", { name: "Create" }).click();
		await expect(page.getByText("Package collection")).toBeVisible();
		await page.goto("/#/create");
		await page.getByRole("tab", { name: "Packages" }).click();
		const downloadPromise = page.waitForEvent("download");
		await page.getByRole("button", { name: "Export package" }).click();
		const download = await downloadPromise;
		const filePath = await download.path();
		expect(filePath).toBeTruthy();
		await page.goto("/#/library?tab=saved");
		page.once("dialog", (dialog) => dialog.accept());
		await page.locator(".list-link").filter({ hasText: "Package collection" }).getByRole("button", { name: "Delete" }).click();
		await expect(page.getByText("Package collection")).toHaveCount(0);
		await page.goto("/#/create");
		await page.getByRole("tab", { name: "Packages" }).click();
		await page.locator('input[type="file"]').last().setInputFiles(filePath!);
		await expect(page.getByText(/1 collections added/)).toBeVisible({ timeout: 30000 });
		await page.goto("/#/library?tab=saved");
		await expect(page.getByText("Package collection")).toBeVisible();
	});

	test("reproduces the same practice set from a fixed seed", async ({ page }) => {
		await page.goto("/#/practice");
		await page.getByLabel("Seed (optional)").fill("repro-2026");
		await page.getByRole("button", { name: "Start practice" }).click();
		const firstPrompt = await page.locator("h2").first().textContent();
		await page.goto("/#/practice");
		await page.getByLabel("Seed (optional)").fill("repro-2026");
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page.locator("h2").first()).toHaveText(firstPrompt ?? "");
	});

	test("resumes an active practice session after reload", async ({ page }) => {
		await page.goto("/#/practice");
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		const seed = await page.getByText(/Seed /).first().textContent();
		await page.waitForTimeout(600);
		await page.reload();
		await expect(page).toHaveURL(/practice\/session/);
		await expect(page.getByText(/Seed /).first()).toHaveText(seed ?? "");
	});

	test("generates, analyzes, exports, and saves a synthetic experiment", async ({ page }) => {
		await page.goto("/#/explore/lab/constant-acceleration");
		await page.getByRole("button", { name: "Generate synthetic dataset" }).first().click();
		await expect(page.getByRole("heading", { name: "Analysis" })).toBeVisible();
		await expect(page.getByText("Slope", { exact: true })).toBeVisible();
		const downloadPromise = page.waitForEvent("download");
		await page.getByRole("button", { name: "Export CSV" }).click();
		const download = await downloadPromise;
		expect(download.suggestedFilename()).toMatch(/\.csv$/);
		await page.getByRole("button", { name: "Save to notebook" }).click();
		await expect(page.getByText("Experiment record saved to the library.")).toBeVisible();
		await page.goto("/#/library");
		await page.getByRole("tab", { name: "Experiments" }).click();
		await expect(page.getByText("Constant Acceleration on a Ramp").first()).toBeVisible();
	});

	test("selects and grades a multiple-choice problem", async ({ page }) => {
		await page.goto("/#/practice");
		await page.getByLabel("Multiple choice", { exact: true }).check();
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		const choice = page.locator("button.choice").first();
		await expect(choice).toBeVisible();
		await choice.click();
		await expect(choice).toHaveAttribute("aria-checked", "true");
		await expect
			.poll(() => choice.evaluate((node) => getComputedStyle(node).backgroundColor))
			.not.toBe("rgb(255, 255, 255)");
		const check = page.getByRole("button", { name: "Check answer" });
		await expect(check).toBeEnabled();
		await check.click();
		await expect(page.locator(".feedback")).toBeVisible();
	});

	test("selects and grades a multi-select problem", async ({ page }) => {
		await page.goto("/#/practice");
		await page.getByLabel("Multi-select", { exact: true }).check();
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		const choices = page.locator("button.choice");
		await expect(choices.first()).toBeVisible();
		await choices.nth(0).click();
		await choices.nth(1).click();
		await expect(choices.nth(0)).toHaveAttribute("aria-checked", "true");
		await expect(choices.nth(1)).toHaveAttribute("aria-checked", "true");
		await page.getByRole("button", { name: "Check answer" }).click();
		await expect(page.locator(".feedback")).toBeVisible();
	});

	test("saves a free-response part and restores it after navigation", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/);
		await page.getByRole("button", { name: /^Question 46/ }).click();
		const panel = page.locator(".workspace-panel").first();
		const firstPart = panel.locator("input.input").first();
		await expect(firstPart).toBeVisible();
		await firstPart.fill("9.8");
		await page.getByRole("button", { name: "Save answer" }).click();
		await page.getByRole("button", { name: /^Question 45/ }).click();
		await page.getByRole("button", { name: /^Question 46/ }).click();
		await expect(panel.locator("input.input").first()).toHaveValue("9.8");
	});

	test("runs every simulation model and draws to the canvas", async ({ page }) => {
		const models = ["projectile", "incline", "spring-oscillator", "pendulum", "circular-motion", "spin", "fluid-column"];
		for (const model of models) {
			await page.goto(`/#/explore/sim/${model}`);
			await expect(page.locator("h1")).toBeVisible();
			await page.getByRole("button", { name: /Run/ }).click();
			await page.waitForTimeout(500);
			const painted = await page.locator("canvas").first().evaluate((element) => {
				const canvas = element as HTMLCanvasElement;
				const context = canvas.getContext("2d");
				if (!context) return 0;
				const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
				let count = 0;
				for (let index = 3; index < data.length; index += 4) {
					if (data[index] !== 0) count++;
				}
				return count;
			});
			expect(painted).toBeGreaterThan(100);
			await page.getByRole("button", { name: "Reset" }).click();
			await expect(page.locator(".sim-time")).toHaveText("0.00 s");
			await page.getByRole("button", { name: /Run/ }).click();
			await page.waitForTimeout(400);
			await expect(page.locator("figcaption").first()).not.toContainText("final value none");
			await page.getByRole("button", { name: "Reset" }).click();
		}
	});

	test("resets the dataset when switching experiments", async ({ page }) => {
		await page.goto("/#/explore/lab/constant-acceleration");
		await page.getByRole("button", { name: "Generate synthetic dataset" }).first().click();
		await expect(page.getByRole("heading", { name: "Analysis" })).toBeVisible();
		await page.goto("/#/explore/lab/hookes-law");
		await expect(page.locator("h1")).toContainText("Hooke's Law");
		await expect(page.getByRole("button", { name: "Generate synthetic dataset" })).toBeVisible();
		await expect(page.getByRole("button", { name: "Generate synthetic dataset" })).toHaveCount(1);
	});

	test("toggles from a dark system preference to the light theme", async ({ page }) => {
		await page.emulateMedia({ colorScheme: "dark" });
		await page.goto("/");
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
		await page.getByRole("button", { name: "Switch to light theme" }).click();
		await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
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
		await expect(page.locator("h1")).toContainText("Motion, forces, energy, and fluids");
		await page.goto("/#/learn");
		await expect(page.locator("h1")).toContainText("Physics");
		await page.getByRole("link", { name: /Unit 1/ }).first().click();
		await expect(page.locator("h1")).toContainText("Kinematics");
		await page.locator("a.list-link").first().click();
		await expect(page.locator("article.lesson h1")).toBeVisible();
		await context.setOffline(false);
	});
});
