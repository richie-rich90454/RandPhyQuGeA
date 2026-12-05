import type { Submission } from "../assessment/types";
import type { GeneratedQuestion } from "../generation/types";

export type GradingStatus = "correct" | "partially-correct" | "incorrect" | "undetermined";

export type GradingIssueCategory =
	| "unit"
	| "dimension"
	| "significant-figures"
	| "mathematical"
	| "conceptual"
	| "incomplete"
	| "unsupported"
	| "syntax"
	| "ambiguity"
	| "manual-review";

export interface GradingIssue {
	readonly code: string;
	readonly category: GradingIssueCategory;
	readonly message: string;
}

export interface PartGrade {
	readonly partId: string;
	readonly status: GradingStatus;
	readonly score: number;
	readonly maxScore: number;
	readonly feedback: readonly string[];
	readonly issues: readonly GradingIssue[];
}

export interface GradeOutcome {
	readonly status: GradingStatus;
	readonly score: number;
	readonly maxScore: number;
	readonly feedback: readonly string[];
	readonly issues: readonly GradingIssue[];
	readonly correctAnswer: string;
	readonly parts: readonly PartGrade[];
}

export interface GradingOptions {
	readonly sigFigs?: number;
	readonly toleranceRelative?: number;
	readonly requireUnits?: boolean;
}

export type GradeQuestion = (question: GeneratedQuestion, submission: Submission, options?: GradingOptions) => GradeOutcome;
