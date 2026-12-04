import { flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { installImportedLessons, lessonById, lessonsForUnit, removeImportedLesson } from "../../src/content";
import type { Lesson } from "../../src/content/types";

const imported: Lesson = {
	id: "imported.test.lesson",
	unitId: "ap1.u9",
	topicIds: ["ap1.u9.t1"],
	title: "Imported test lesson",
	summary: "A lesson installed from a validated content package.",
	readingMinutes: 4,
	objectiveIds: [],
	blocks: [{ kind: "paragraph", text: "Imported content." }],
	keyEquations: [],
	misconceptions: [],
	sources: ["Test package"],
	simulationIds: [],
	practiceFamilyIds: []
};

describe("imported lesson runtime", () => {
	afterEach(() => removeImportedLesson(imported.id));

	it("installs, resolves, and removes a validated imported lesson", () => {
		expect(lessonById(imported.id)).toBeUndefined();
		installImportedLessons([imported]);
		flush();
		expect(lessonById(imported.id)?.title).toBe("Imported test lesson");
		expect(lessonsForUnit("ap1.u9").map((lesson) => lesson.id)).toContain(imported.id);
		removeImportedLesson(imported.id);
		flush();
		expect(lessonById(imported.id)).toBeUndefined();
	});

	it("does not overwrite an installed core lesson", () => {
		const core = lessonById("ap1.u1.l1");
		expect(core).toBeDefined();
		installImportedLessons([{ ...imported, id: "ap1.u1.l1", title: "Should not replace" }]);
		expect(lessonById("ap1.u1.l1")?.title).not.toBe("Should not replace");
	});
});
