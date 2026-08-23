import type {GeneratedQuestion} from "../types/models";
import {QUESTION_TYPES} from "../types/models";
import type {QuestionTypeExtension} from "./types";
/** Registry mapping a question `type` to its UI extension (renderer + input + grader). */
export class QuestionTypeUIRegistry {
	private readonly map = new Map<string, QuestionTypeExtension>();
	public register(extension: QuestionTypeExtension): void {
		this.map.set(extension.type, extension);
	}
	public get(type: string): QuestionTypeExtension | undefined {
		return this.map.get(type);
	}
	public has(type: string): boolean {
		return this.map.has(type);
	}
}
/** Shared registry instance. Question-type modules self-register on import. */
export const questionTypeUIRegistry = new QuestionTypeUIRegistry();
/**
 * Resolve how a question should be PRESENTED, decoupled from its intrinsic
 * template type: intrinsic interaction types (multi-select, ordering) keep
 * their dedicated extensions; everything else is presented as single-choice
 * when it carries choices (natively or synthesized by the input-mode toggle)
 * and as free input when it does not.
 */
export function resolveExtension(question: GeneratedQuestion): QuestionTypeExtension | undefined {
	if (question.question_type === QUESTION_TYPES.MS) {
		return questionTypeUIRegistry.get(QUESTION_TYPES.MS);
	}
	if (question.question_type === QUESTION_TYPES.OR) {
		return questionTypeUIRegistry.get(QUESTION_TYPES.OR);
	}
	const hasChoices = question.choices !== undefined && question.choices.length > 0;
	return questionTypeUIRegistry.get(hasChoices ? QUESTION_TYPES.MC : QUESTION_TYPES.SA);
}
