import {describe, it, expect} from "vitest";
import {questionTypeUIRegistry} from "../registry";
import {multiSelectExtension} from "../multiSelect";
import type {GeneratedQuestion} from "../../types/models";

function makeQuestion(): GeneratedQuestion {
	return {
		id: "q1", topic_id: "t1", skill_id: "s1", question_type: "MS", difficulty: 2,
		text: "Select all primes", answer: "0,2",
		choices: ["2", "4", "5", "9"], correct_indices: [0, 2],
		solution_text: "", solution_latex: "", variables: {},
	};
}
describe("multiSelect extension", () => {
  it("is registered under the MS type", () => {
    expect(questionTypeUIRegistry.get("MS")).toBe(multiSelectExtension);
  });
  it("grades an exact subset as correct", () => {
    const r = multiSelectExtension.grade([0, 2], makeQuestion());
    expect(r.isCorrect).toBe(true);
    expect(r.score).toBe(1);
  });
  it("rejects partial or wrong selections", () => {
    expect(multiSelectExtension.grade([0], makeQuestion()).isCorrect).toBe(false);
    expect(multiSelectExtension.grade([0, 1, 2], makeQuestion()).isCorrect).toBe(false);
    expect(multiSelectExtension.grade([], makeQuestion()).isCorrect).toBe(false);
  });
});
