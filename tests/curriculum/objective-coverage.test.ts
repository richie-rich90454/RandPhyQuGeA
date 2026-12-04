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
});
