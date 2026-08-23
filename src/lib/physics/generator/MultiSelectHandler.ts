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
 * Multi-select handler: evaluates each distractor expression, appends the
 * answer, shuffles, and records the indices of the correct choice(s) so the
 * UI can grade a "select all that apply" question. The canonical answer string
 * is the comma-joined list of correct indices.
 */
export class MultiSelectHandler implements QuestionTypeHandler {
	public readonly type = "MS";
	public handle(template: QuestionTemplate, variables: Record<string, unknown>, evaluator: ExpressionEvaluatorLike, random: RandomGenerator): GeneratedQuestion {
		const substituter = new TemplateSubstituter();
		const text = substituter.substitute(template.text_template, variables);
		let answerValue: number;
		try {
			answerValue = evaluator.evaluate(template.answer_expression, variables);
		} catch {
			answerValue = 0;
		}
		const answerFormatted = evaluator.formatNumeric(answerValue);
		const seen: Set<string> = new Set([answerFormatted]);
		const choices: string[] = [];
		for (const expr of template.distractor_expressions) {
			let val: number;
			try {
				val = evaluator.evaluate(expr, variables);
			} catch {
				continue;
			}
			const formatted = evaluator.formatNumeric(val);
			if (seen.has(formatted)) {
				continue;
			}
			seen.add(formatted);
			choices.push(formatted);
		}
		choices.push(answerFormatted);
		const shuffled = random.shuffle(choices);
		const correctIndices = shuffled
			.map((choice, index) => (choice === answerFormatted ? index : -1))
			.filter(index => index >= 0);
		const answer = correctIndices.join(",");
		const solutionText = substituter.substitute(template.solution_template, variables).replaceAll("{answer}", answerFormatted);
		const solutionLatex = template.solution_latex_template.trim().length > 0
			? substituter.substitute(template.solution_latex_template, variables).replaceAll("{answer}", answerFormatted)
			: solutionText;
		return {
			id: generateId(),
			topic_id: template.topic_id,
			skill_id: template.skill_id,
			question_type: template.question_type,
			difficulty: template.difficulty,
			text,
			answer,
			choices: shuffled,
			correct_indices: correctIndices,
			solution_text: solutionText,
			solution_latex: solutionLatex,
			variables,
		};
	}
}
