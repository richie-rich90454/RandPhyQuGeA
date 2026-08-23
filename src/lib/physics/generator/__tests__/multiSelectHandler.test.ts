import {describe, it, expect} from "vitest";
import {QuestionTypeRegistry} from "../QuestionTypeRegistry";
import {MultiSelectHandler} from "../MultiSelectHandler";
import type {ExpressionEvaluatorLike, RandomGenerator} from "../../contracts";
import type {QuestionTemplate} from "../../types";
function makeTemplate(): QuestionTemplate {
	return {
		id: "t-ms-1", topic_id: "unit1.topic1", skill_id: "skill1",
		question_type: "MS", difficulty: 2,
		text_template: "Select all multiples of {a}.",
		answer_expression: "a * 2",
		solution_template: "Answer: {answer}",
		solution_latex_template: "",
		variable_definitions: [{name: "a", var_type: "int", min: 2, max: 5}],
		distractor_expressions: ["a * 3 + 1", "a * 2 + 1"],
	};
}
const evaluator: ExpressionEvaluatorLike = {
	evaluate: (expr: string) => Function(`"use strict";return (${expr.replaceAll("a", "3")});`)() as number,
	formatNumeric: (value: number) => String(value),
};
const random = {
	nextInt: (min: number, _max: number) => min,
	shuffle: <T,>(items: T[]) => items,
	next: () => 0,
	nextDouble: () => 0,
	pick: <T,>(items: T[]) => items[0],
} as unknown as RandomGenerator;
describe("MultiSelectHandler", () => {
	it("marks exactly the choices equal to the answer as correct", () => {
		const question = new MultiSelectHandler().handle(makeTemplate(), {a: 3}, evaluator, random);
		expect(question.choices).toHaveLength(3);
		const answerValue = evaluator.formatNumeric(6);
		const expectedIndices = (question.choices ?? []).map((choice, index) => (choice === answerValue ? index : -1)).filter(index => index >= 0);
		expect(question.correct_indices).toEqual(expectedIndices);
		expect(question.answer).toBe(expectedIndices.join(","));
	});
	it("is registered by the default question-type registry", () => {
		expect(QuestionTypeRegistry.createDefault().get("MS")).toBeInstanceOf(MultiSelectHandler);
	});
});
