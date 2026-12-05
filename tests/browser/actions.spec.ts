import { expect, test } from "@playwright/test";

test.describe("RandPhyQuGeA action audit", () => {
	test("applies and persists appearance and learning preferences", async ({ page }) => {
		await page.goto("/#/settings");
		await page.getByRole("radio", { name: /Dark/ }).check();
		await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
		await page.getByRole("checkbox", { name: /High contrast/ }).check();
		await expect(page.locator("html")).toHaveAttribute("data-contrast", "high");
		await page.getByRole("checkbox", { name: /Reduce motion/ }).check();
		await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
		await page.getByLabel("Significant figures in worked answers").selectOption("4");
		await page.getByLabel("Default difficulty").selectOption("4");
		await page.reload();
		await expect(page.getByRole("radio", { name: /Dark/ })).toBeChecked();
		await expect(page.getByRole("checkbox", { name: /High contrast/ })).toBeChecked();
		await expect(page.getByRole("checkbox", { name: /Reduce motion/ })).toBeChecked();
		await expect(page.getByLabel("Significant figures in worked answers")).toHaveValue("4");
		await expect(page.getByLabel("Default difficulty")).toHaveValue("4");
	});

	test("searches installed content and filters by kind", async ({ page }) => {
		await page.goto("/#/search");
		await page.getByLabel("Search term").fill("friction");
		await expect(page.getByText(/\d+ results/)).toBeVisible();
		await page.getByRole("button", { name: "Lesson", exact: true }).click();
		await expect(page.locator("a.list-link .badge").first()).toHaveText("Lesson");
		await page.getByRole("button", { name: "All", exact: true }).click();
		await page.getByLabel("Search term").fill("zzzz-no-match");
		await expect(page.getByText("No content matches this search.")).toBeVisible();
	});

	test("navigates lessons and starts practice for the unit", async ({ page }) => {
		await page.addInitScript(() => {
			window.print = () => {
				(document as unknown as { __printed?: boolean }).__printed = true;
			};
		});
		await page.goto("/#/learn/ap1.u1");
		const firstLesson = page.locator("a.list-link").first();
		const firstTitle = (await firstLesson.innerText()).split("\n")[0]!;
		await firstLesson.click();
		await expect(page.locator("h1")).toHaveCount(1);
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(firstTitle);
		await page.getByRole("link", { name: /→$/ }).click();
		await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(firstTitle);
		await page.getByRole("button", { name: "Print lesson" }).click();
		expect(await page.evaluate(() => (document as unknown as { __printed?: boolean }).__printed)).toBe(true);
		await page.locator("#main-content").getByRole("link", { name: "Practice", exact: true }).click();
		await expect(page.locator("#main-content select").first()).toHaveValue("ap1.u1");
	});

	test("uses the examination flag, navigator, reference sheet, and submit dialog", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await page.getByRole("button", { name: "Flag for review" }).click();
		await expect(page.getByRole("button", { name: "Unflag" })).toBeVisible();
		await page.getByRole("button", { name: "Next", exact: true }).click();
		await expect(page.getByText("Question 2 of 46")).toBeVisible();
		await page.getByRole("button", { name: "Previous", exact: true }).click();
		await expect(page.getByText("Question 1 of 46")).toBeVisible();
		await page.getByRole("button", { name: "Question 1, flagged" }).click();
		await expect(page.getByText("Question 1 of 46")).toBeVisible();
		await page.getByRole("button", { name: "Reference sheet" }).click();
		const reference = page.getByRole("dialog", { name: "AP Physics 1 reference sheet" });
		await expect(reference).toBeVisible();
		await reference.getByRole("button", { name: "Close", exact: true }).click();
		await expect(reference).toBeHidden();
		await page.getByRole("button", { name: "Submit examination" }).click();
		await expect(page.getByRole("dialog", { name: "Submit the examination?" })).toBeVisible();
		await page.getByRole("button", { name: "Keep working" }).click();
		await expect(page.getByRole("button", { name: "Submit examination" })).toBeVisible();
	});

	test("configures and starts a custom examination", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("radio", { name: /Custom examination/ }).check();
		await page.getByRole("spinbutton", { name: /Multiple-choice questions/ }).fill("3");
		await page.getByRole("spinbutton", { name: /Multiple-choice minutes/ }).fill("6");
		await page.getByRole("spinbutton", { name: /Free-response questions/ }).fill("0");
		await page.getByRole("checkbox", { name: /Untimed examination/ }).check();
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await expect(page.getByText("Question 1 of 3")).toBeVisible();
		await expect(page.getByText("Untimed", { exact: true })).toBeVisible();
	});

	test("saves an examination answer and marks the navigator", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await page.locator("button.choice").first().click();
		await page.getByRole("button", { name: "Save answer" }).click();
		await expect(page.getByText("Answer saved locally for this examination.")).toBeVisible();
		await expect(page.getByRole("button", { name: "Question 1, answered" })).toBeVisible();
	});

	test("saves a practice question, a collection, and a notebook entry", async ({ page }) => {
		await page.addInitScript(() => {
			window.open = (() => {
				const scope = window as unknown as { __printablesOpened?: number };
				scope.__printablesOpened = (scope.__printablesOpened ?? 0) + 1;
				return {} as Window;
			}) as typeof window.open;
		});
		await page.goto("/#/practice");
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		await page.getByRole("button", { name: "Flag for review" }).click();
		await expect(page.getByRole("button", { name: "Unflag" })).toBeVisible();
		await page.getByRole("button", { name: "Save question" }).click();
		await expect(page.getByText("Saved to the library.")).toBeVisible();
		await page.goto("/#/library");
		await page.getByRole("tab", { name: "Saved work" }).click();
		await page.getByRole("button", { name: "New collection" }).click();
		const collectionDialog = page.getByRole("dialog", { name: "New collection" });
		await collectionDialog.getByLabel("Name").fill("Mechanics review");
		await collectionDialog.getByLabel("Description").fill("Saved practice questions.");
		await collectionDialog.getByRole("button", { name: "Create" }).click();
		await expect(page.getByText("Mechanics review")).toBeVisible();
		await page.locator(".flat-list .list-link button").first().click();
		const questionDialog = page.getByRole("dialog");
		await questionDialog.getByLabel("Add to collection").selectOption({ label: "Mechanics review" });
		await questionDialog.getByRole("button", { name: "Add to collection" }).click();
		await expect(page.getByText("Added to Mechanics review.")).toBeVisible();
		await questionDialog.getByLabel("Annotation").fill("Check the sign convention before reusing this question.");
		await questionDialog.getByRole("button", { name: "Save annotation" }).click();
		await expect(page.getByText("Question annotation saved.")).toBeVisible();
		await questionDialog.getByRole("button", { name: "Close", exact: true }).click();
		await expect(page.getByText("Check the sign convention before reusing this question.")).toBeVisible();
		await expect(page.locator(".flat-list .list-link").filter({ hasText: "Mechanics review" }).first().getByText(/1 question/)).toBeVisible();
		await page.getByText("View questions").click();
		await page.locator(".list-link").filter({ hasText: "Mechanics review" }).getByRole("button", { name: "Print worksheet" }).click();
		expect(await page.evaluate(() => (window as unknown as { __printablesOpened?: number }).__printablesOpened)).toBe(1);
		await page.getByRole("tab", { name: "Notebook" }).click();
		await page.getByRole("button", { name: "New entry" }).click();
		const noteDialog = page.getByRole("dialog", { name: "New notebook entry" });
		await noteDialog.getByLabel("Title").fill("Momentum check");
		await noteDialog.getByLabel("Notes").fill("Verify that momentum is conserved in the collision model.");
		await noteDialog.getByRole("button", { name: "Save entry" }).click();
		await page.getByRole("tab", { name: "Notebook" }).click();
		await expect(page.getByText("Momentum check")).toBeVisible();
		await page.getByText("Momentum check").click();
		await page.locator("details").filter({ hasText: "Momentum check" }).getByRole("button", { name: "Edit" }).click();
		const editDialog = page.getByRole("dialog", { name: "Edit notebook entry" });
		await editDialog.getByLabel("Title").fill("Momentum check revised");
		await editDialog.getByRole("button", { name: "Save changes" }).click();
		await expect(page.getByText("Momentum check revised")).toBeVisible();
		await page.getByText("Momentum check revised").click();
		page.once("dialog", (dialog) => dialog.accept());
		await page.locator("details").filter({ hasText: "Momentum check revised" }).getByRole("button", { name: "Delete" }).click();
		await expect(page.getByText("Momentum check revised")).toHaveCount(0);
		await page.getByRole("tab", { name: "Saved work" }).click();
		page.once("dialog", (dialog) => dialog.accept());
		await page.locator(".list-link").filter({ hasText: "Mechanics review" }).getByRole("button", { name: "Delete" }).click();
		await expect(page.getByText("Mechanics review")).toHaveCount(0);
		await page.getByRole("tab", { name: "Profiles and data" }).click();
		await page.getByRole("button", { name: "Check integrity" }).click();
		await expect(page.getByRole("heading", { name: "Integrity check passed" })).toBeVisible();
	});

	test("validates drafts and authoring expressions", async ({ page }) => {
		await page.goto("/#/create");
		await page.getByRole("tab", { name: "Validation tools" }).click();
		await page.getByLabel("Expression").fill("m*v^2/2");
		await expect(page.getByText("Parsed successfully")).toBeVisible();
		await page.getByLabel("Unit").fill("m/s^2");
		await expect(page.getByText("Recognized unit")).toBeVisible();
		await page.getByRole("tab", { name: "Drafts" }).click();
		await page.locator("textarea").fill("{");
		await page.getByRole("button", { name: "Validate" }).click();
		await expect(page.getByText("The draft is not valid JSON.")).toBeVisible();
		await expect(page.getByRole("button", { name: "Save draft" })).toBeEnabled();
		await page.getByLabel("Draft type").selectOption("lesson");
		await page.getByLabel("Draft type").selectOption("question");
		await page.getByRole("button", { name: "Publish" }).click();
		await expect(page.getByText("Published Example question to Saved work.")).toBeVisible();
		await page.getByLabel("Draft type").selectOption("collection");
		await page.getByRole("button", { name: "Publish" }).click();
		await expect(page.getByText("Published Example collection to Saved work.")).toBeVisible();
	});

	test("shows deferred practice feedback only after the session", async ({ page }) => {
		await page.addInitScript(() => {
			localStorage.setItem("randphyqugea.learning-preferences", JSON.stringify({ feedbackMode: "deferred" }));
		});
		await page.goto("/#/practice");
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		const numeric = page.getByLabel("Your answer");
		const symbolic = page.getByLabel("Your expression");
		if (await numeric.count()) {
			await numeric.fill("0");
		} else if (await page.locator("button.choice").count()) {
			await page.locator("button.choice").first().click();
		} else if (await symbolic.count()) {
			await symbolic.fill("0");
		} else {
			await page.getByLabel(/Answer for part/).first().fill("0");
		}
		await page.getByRole("button", { name: "Check answer" }).click();
		await expect(page.locator(".feedback")).toHaveCount(0);
		await page.getByRole("button", { name: "Finish session" }).click();
		await expect(page.getByRole("heading", { name: "Session review" })).toBeVisible();
		await page.getByRole("button", { name: "Practice again" }).click();
		await expect(page.getByText(/Question 1 of \d+/)).toBeVisible();
	});

	test("keeps simulation parameters scoped to their own model", async ({ page }) => {
		await page.goto("/#/explore/sim/projectile");
		const speed = page.locator("label.slider-row").filter({ hasText: "Launch speed" }).locator("input");
		await speed.evaluate((element) => {
			const input = element as HTMLInputElement;
			input.value = "55";
			input.dispatchEvent(new Event("input", { bubbles: true }));
		});
		await expect(page.getByText("55.0 m/s")).toBeVisible();
		await page.evaluate(() => {
			location.hash = "#/explore/sim/incline";
		});
		await expect(page.getByRole("heading", { level: 1 })).toContainText(/incline/i);
		await expect(page.getByText("Simulation not found.")).toHaveCount(0);
		await expect(page.locator("label.slider-row").filter({ hasText: "Incline angle" })).toBeVisible();
		await page.evaluate(() => {
			location.hash = "#/explore/sim/projectile";
		});
		await expect(page.locator("label.slider-row").filter({ hasText: "Launch speed" })).toContainText("55.0 m/s");
	});

	test("clears the previous practice session when switching profiles", async ({ page }) => {
		await page.goto("/#/practice");
		await page.getByRole("button", { name: "Start practice" }).click();
		await expect(page).toHaveURL(/practice\/session/);
		await page.goto("/#/library");
		await page.getByRole("tab", { name: "Profiles and data" }).click();
		await page.getByRole("button", { name: "Create profile" }).click();
		const dialog = page.getByRole("dialog", { name: "Create local profile" });
		await dialog.getByLabel("Profile name").fill("Second learner");
		await dialog.getByRole("button", { name: "Create" }).click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Second learner");
		await page.goto("/#/");
		await expect(page.getByText("Practice session in progress")).toHaveCount(0);
		await page.goto("/#/library");
		await page.getByRole("tab", { name: "Profiles and data" }).click();
		await page.locator(".list-link").filter({ hasText: "Learner" }).getByRole("button", { name: "Switch" }).click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Learner");
	});

	test("starts a calculation-only unit examination", async ({ page }) => {
		await page.goto("/#/examine");
		await page.getByRole("radio", { name: /Unit examination/ }).check();
		await page.locator("#main-content select").first().selectOption("ap1.u6");
		await expect(page.getByRole("cell", { name: "Calculations", exact: true })).toBeVisible();
		await page.getByRole("button", { name: "Begin examination" }).click();
		await expect(page).toHaveURL(/examine\/session/, { timeout: 30000 });
		await expect(page.getByText("Question 1 of 10")).toBeVisible();
	});

	test("opens the matching library section from a link", async ({ page }) => {
		await page.goto("/#/library?tab=notebook");
		await expect(page.getByRole("tab", { name: "Notebook" })).toHaveAttribute("aria-selected", "true");
	});

	test("renders a single not-found heading for unknown routes and content", async ({ page }) => {
		for (const path of ["#/nope", "#/learn/nope", "#/learn/ap1.u1/nope", "#/explore/sim/nope", "#/explore/lab/nope"]) {
			await page.goto(`/${path}`);
			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
			await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page does not exist.");
		}
	});
});
