import type {ExpressionEvaluatorLike, QuestionTypeHandler, RandomGenerator} from "../contracts";
import type {GeneratedQuestion, QuestionTemplate} from "../types";
import {TemplateSubstituter} from "../random/TemplateSubstituter";
function generateId(): string {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
		return crypto.randomUUID();
	}
	return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
/**
 * Ordering handler: builds a set of distinct numeric steps (the answer plus
 * distractor expressions), shuffles them, and records the index permutation
 * that sorts the steps ascending. The canonical answer string is the joined
 * correct ordering of choice indices.
 */
export class OrderingHandler implements QuestionTypeHandler {
	public readonly type = "OR";
	public handle(template: QuestionTemplate, variables: Record<string, unknown>, evaluator: ExpressionEvaluatorLike, random: RandomGenerator): GeneratedQuestion {
		const substituter = new TemplateSubstituter();
		const text = substituter.substitute(template.text_template, variables);
		let answerValue: number;
		try {
			answerValue = evaluator.evaluate(template.answer_expression, variables);
		} catch {
			answerValue = 0;
		}
		const seen: Set<number> = new Set([answerValue]);
		const steps: number[] = [answerValue];
		for (const expr of template.distractor_expressions) {
			let val: number;
			try {
				val = evaluator.evaluate(expr, variables);
			} catch {
				continue;
			}
			if (seen.has(val)) {
				continue;
			}
			seen.add(val);
			steps.push(val);
		}
		const choices = random.shuffle(steps.map(step => evaluator.formatNumeric(step)));
		const valueOf = (index: number): number => Number(choices[index]);
		const correctIndices = choices.map((_, index) => index).sort((a, b) => valueOf(a) - valueOf(b));
		const answer = correctIndices.join(",");
		const solutionText = substituter.substitute(template.solution_template, variables).replaceAll("{answer}", correctIndices.map(index => choices[index]).join(" < "));
		const solutionLatex = template.solution_latex_template.trim().length > 0
			? substituter.substitute(template.solution_latex_template, variables).replaceAll("{answer}", correctIndices.map(index => choices[index]).join(" < "))
			: solutionText;
		return {
			id: generateId(),
			topic_id: template.topic_id,
			skill_id: template.skill_id,
			question_type: template.question_type,
			difficulty: template.difficulty,
			text,
			answer,
			choices,
			correct_indices: correctIndices,
			solution_text: solutionText,
			solution_latex: solutionLatex,
			variables,
		};
	}
}
