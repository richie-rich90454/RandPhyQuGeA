import {describe, it, expect} from "vitest";
import {QuestionTypeRegistry} from "../QuestionTypeRegistry";
import {OrderingHandler} from "../OrderingHandler";
import type {ExpressionEvaluatorLike, RandomGenerator} from "../../contracts";
import type {QuestionTemplate} from "../../types";
function makeTemplate(): QuestionTemplate {
	return {
		id: "t-or-1", topic_id: "unit1.topic1", skill_id: "skill1",
		question_type: "OR", difficulty: 3,
		text_template: "Arrange the values {a} ascending.",
		answer_expression: "a * 2",
		solution_template: "Sorted: {answer}",
		solution_latex_template: "",
		variable_definitions: [{name: "a", var_type: "int", min: 2, max: 5}],
		distractor_expressions: ["a * 5", "a * 3", "a"],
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
describe("OrderingHandler", () => {
	it("produces shuffled choices with an ascending correct permutation", () => {
		const question = new OrderingHandler().handle(makeTemplate(), {a: 3}, evaluator, random);
		expect(question.question_type).toBe("OR");
		expect(question.choices).toHaveLength(4);
		const values = (question.choices ?? []).map(choice => Number(choice));
		const correct = question.correct_indices ?? [];
		expect(correct).toHaveLength(values.length);
		for (let i = 1; i < correct.length; i++) {
			const current = values[correct[i] as number] as number;
			const previous = values[correct[i - 1] as number] as number;
			expect(current).toBeGreaterThanOrEqual(previous);
		}
	});
	it("is registered by the default question-type registry", () => {
		expect(QuestionTypeRegistry.createDefault().get("OR")).toBeInstanceOf(OrderingHandler);
	});
});
