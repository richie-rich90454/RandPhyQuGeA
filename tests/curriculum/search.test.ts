import { describe, expect, it } from "vitest";
import { searchContent, searchIndex } from "../../src/app/search";

describe("offline global search", () => {
	it("indexes concepts, misconceptions, and every primary content type", () => {
		const kinds = new Set(searchIndex().map((result) => result.kind));
		for (const kind of ["unit", "topic", "lesson", "objective", "equation", "misconception", "concept", "question-family"]) {
			expect(kinds.has(kind as never), kind).toBe(true);
		}
	});

	it("finds misconception statements and concept identifiers", () => {
		const misconception = searchContent("friction destroys energy");
		expect(misconception.some((result) => result.kind === "misconception")).toBe(true);

		const concept = searchContent("centripetal force");
		expect(concept.some((result) => result.kind === "concept")).toBe(true);
	});

	it("still matches every term across concept and curriculum text", () => {
		expect(searchContent("momentum conservation").length).toBeGreaterThan(0);
		expect(searchContent("zzzz-no-match")).toHaveLength(0);
	});
});
