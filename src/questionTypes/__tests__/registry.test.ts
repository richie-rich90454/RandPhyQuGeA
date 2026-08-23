import {describe, it, expect} from "vitest";
import {questionTypeUIRegistry} from "../registry";
import type {QuestionTypeExtension} from "../types";
function makeExtension(type: string): QuestionTypeExtension {
	return {
		type,
		label: `Label ${type}`,
		Renderer: () => null,
		AnswerInput: () => null,
		grade: () => ({isCorrect: true, score: 1}),
	};
}
describe("questionTypeUIRegistry", () => {
	it("registers and retrieves extensions by type", () => {
		const extension = makeExtension("XX");
		questionTypeUIRegistry.register(extension);
		expect(questionTypeUIRegistry.get("XX")).toBe(extension);
		expect(questionTypeUIRegistry.has("XX")).toBe(true);
	});
	it("re-registration replaces the previous extension", () => {
		const first = makeExtension("YY");
		const second = makeExtension("YY");
		questionTypeUIRegistry.register(first);
		questionTypeUIRegistry.register(second);
		expect(questionTypeUIRegistry.get("YY")).toBe(second);
	});
	it("reports unknown types as absent", () => {
		expect(questionTypeUIRegistry.has("nope")).toBe(false);
		expect(questionTypeUIRegistry.get("nope")).toBeUndefined();
	});
});
