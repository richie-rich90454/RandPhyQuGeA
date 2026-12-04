import { describe, expect, it } from "vitest";
import { allLessons } from "../../src/content";
import { curriculum } from "../../src/curriculum";

describe("objective-level curriculum coverage", () => {
	it("maps every learning objective to at least one lesson", () => {
		const missing = curriculum.objectives.filter(
			(objective) => !allLessons.some((lesson) => lesson.objectiveIds.includes(objective.id))
		);
		expect(missing.map((objective) => `${objective.id} ${objective.statement}`)).toEqual([]);
	});

	it("maps every topic to at least one lesson and question family", async () => {
		const { allFamilies } = await import("../../src/generation/api");
		const families = allFamilies();
		const misses: string[] = [];
		for (const unit of curriculum.units) {
			for (const topic of unit.topics) {
				if (!allLessons.some((lesson) => lesson.topicIds.includes(topic.id))) misses.push(`${topic.id} lesson`);
				if (!families.some((family) => family.topicIds.includes(topic.id))) misses.push(`${topic.id} family`);
			}
		}
		expect(misses).toEqual([]);
	});

	it("maps every learning objective to at least one question family", async () => {
		const { allFamilies } = await import("../../src/generation/api");
		const families = allFamilies();
		const missing = curriculum.objectives.filter((objective) => !families.some((family) => family.objectiveIds.includes(objective.id)));
		expect(missing.map((objective) => `${objective.id} ${objective.statement}`)).toEqual([]);
	});

	it("represents every science practice across the objective register", () => {
		const practices = new Set(curriculum.objectives.flatMap((objective) => objective.practices));
		expect(
			[
				"representation.create",
				"representation.graph",
				"mathematics.derive",
				"mathematics.calculate",
				"mathematics.compare",
				"mathematics.predict",
				"questioning.design",
				"argumentation.claim",
				"argumentation.justify"
			].filter((practice) => !practices.has(practice as never))
		).toEqual([]);
	});
});
