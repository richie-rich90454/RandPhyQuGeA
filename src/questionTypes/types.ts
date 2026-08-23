import type {ComponentType} from "react";
import type {GeneratedQuestion} from "../types/models";
/** Result of grading a submitted answer for a question type. */
export interface GradeResult {
	/** Whether the answer is fully correct. */
	isCorrect: boolean;
	/** Partial-credit score in the range [0, 1]. */
	score: number;
	/** Optional human-readable explanation. */
	feedback?: string;
}
/** Props for a question-type renderer (displays the prompt + any static content). */
export interface QuestionSurfaceProps {
	question: GeneratedQuestion;
}
/** Props for a question-type answer input (captures the user's response). */
export interface AnswerInputProps {
	question: GeneratedQuestion;
	/** Current submitted value (type-specific). */
	value: unknown;
	/** Called when the user changes their answer. */
	onChange: (value: unknown) => void;
	/** Whether input is disabled (e.g. after feedback is shown). */
	disabled?: boolean;
}
/**
 * A self-contained question type: its generation is handled by the matching
 * physics `QuestionTypeHandler` (same `type` key); the UI side supplies a
 * renderer, an answer input, and a grading function. Registering one makes a
 * new type instantly available across generation, rendering, and grading.
 */
export interface QuestionTypeExtension {
	type: string;
	label: string;
	Renderer: ComponentType<QuestionSurfaceProps>;
	AnswerInput: ComponentType<AnswerInputProps>;
	grade(submitted: unknown, question: GeneratedQuestion): GradeResult;
}
