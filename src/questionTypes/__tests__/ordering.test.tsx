import {describe, it, expect} from "vitest";
import {questionTypeUIRegistry} from "../registry";
import {orderingExtension} from "../ordering";
import type {GeneratedQuestion} from "../../types/models";
function makeQuestion(): GeneratedQuestion {
	return {
		id: "q1", topic_id: "t1", skill_id: "s1", question_type: "OR", difficulty: 3,
		text: "Arrange from smallest to largest",
		answer: "2,0,1",
		choices: ["10", "5", "2"],
		correct_indices: [2, 1, 0],
		solution_text: "", solution_latex: "", variables: {},
	};
}
describe("ordering extension", () => {
	it("is registered under the OR type", () => {
		expect(questionTypeUIRegistry.get("OR")).toBe(orderingExtension);
	});
	it("grades the correct permutation as correct", () => {
		const result = orderingExtension.grade("2,1,0", makeQuestion());
		expect(result.isCorrect).toBe(true);
		expect(result.score).toBe(1);
	});
	it("grades wrong orders and malformed input as incorrect", () => {
		expect(orderingExtension.grade("0,1,2", makeQuestion()).isCorrect).toBe(false);
		expect(orderingExtension.grade("2,0,1", makeQuestion()).isCorrect).toBe(false);
		expect(orderingExtension.grade("", makeQuestion()).isCorrect).toBe(false);
		expect(orderingExtension.grade(undefined, makeQuestion()).isCorrect).toBe(false);
	});
});
