import type { DiagramSpec } from "../content/types";

export type QuestionFormat = "numeric" | "symbolic" | "multiple-choice" | "multi-select" | "free-response";

export interface NumericAnswer {
	readonly type: "numeric";
	readonly value: number;
	readonly unit: string;
	readonly toleranceRelative: number;
	readonly sigFigs: number;
	readonly latex?: string;
}

export interface SymbolicAnswer {
	readonly type: "symbolic";
	readonly expression: string;
	readonly variables: readonly string[];
	readonly latex: string;
	readonly conditions?: readonly string[];
}

export interface ChoiceAnswer {
	readonly type: "choice";
	readonly correctIds: readonly string[];
}

export interface QualitativeAnswer {
	readonly type: "qualitative";
	readonly rubricOnly: true;
	readonly exemplar: string;
}

export interface FreeResponsePart {
	readonly id: string;
	readonly prompt: string;
	readonly points: number;
	readonly answer: NumericAnswer | SymbolicAnswer | ChoiceAnswer | QualitativeAnswer;
	readonly rubric: readonly RubricCriterion[];
}

export interface FreeResponseAnswer {
	readonly type: "free-response";
	readonly parts: readonly FreeResponsePart[];
}

export type AnswerSpec = NumericAnswer | SymbolicAnswer | ChoiceAnswer | FreeResponseAnswer | QualitativeAnswer;

export interface QuestionChoice {
	readonly id: string;
	readonly content: string;
	readonly rationale?: string;
}

export interface RubricCriterion {
	readonly id: string;
	readonly description: string;
	readonly points: number;
}

export interface SolutionStep {
	readonly id: string;
	readonly title: string;
	readonly explanation: string;
	readonly latex?: string;
	readonly principle?: string;
}

export interface AlternativeSolution {
	readonly title: string;
	readonly steps: readonly SolutionStep[];
}

export interface SolutionGraph {
	readonly steps: readonly SolutionStep[];
	readonly finalAnswer: string;
	readonly finalLatex?: string;
	readonly alternatives: readonly AlternativeSolution[];
	readonly misconceptions: readonly { readonly statement: string; readonly correction: string }[];
	readonly verification: string;
}

export interface Provenance {
	readonly generator: string;
	readonly familyVersion: string;
	readonly contentVersion: string;
	readonly seed: string;
	readonly createdAt: string;
	readonly modelKind: string;
	readonly parameters: Readonly<Record<string, number | string>>;
	readonly validation: readonly string[];
}

export interface GeneratedQuestion {
	readonly id: string;
	readonly familyId: string;
	readonly title: string;
	readonly prompt: string;
	readonly format: QuestionFormat;
	readonly choices?: readonly QuestionChoice[];
	readonly answer: AnswerSpec;
	readonly hints: readonly string[];
	readonly solution: SolutionGraph;
	readonly rubric: readonly RubricCriterion[];
	readonly difficulty: number;
	readonly unitIds: readonly string[];
	readonly topicIds: readonly string[];
	readonly objectiveIds: readonly string[];
	readonly conceptIds: readonly string[];
	readonly tags: readonly string[];
	readonly diagram?: DiagramSpec;
	readonly provenance: Provenance;
	readonly curriculumNotes?: readonly string[];
}

export interface GenerationContext {
	readonly seed: string;
	readonly difficulty: number;
	readonly rng: import("../core/rng").Rng;
	readonly contentVersion: string;
}

export interface QuestionFamily {
	readonly id: string;
	readonly version: string;
	readonly title: string;
	readonly description: string;
	readonly unitIds: readonly string[];
	readonly topicIds: readonly string[];
	readonly objectiveIds: readonly string[];
	readonly conceptIds: readonly string[];
	readonly formats: readonly QuestionFormat[];
	readonly difficultyRange: readonly [number, number];
	readonly modelKind: string;
	generate(context: GenerationContext): GeneratedQuestion;
}

export interface GenerationRequest {
	readonly seed: string;
	readonly difficulty: number;
	readonly familyIds?: readonly string[];
	readonly unitIds?: readonly string[];
	readonly objectiveIds?: readonly string[];
	readonly formats?: readonly QuestionFormat[];
	readonly count: number;
}

export interface GenerationAudit {
	readonly questionId: string;
	readonly passed: boolean;
	readonly issues: readonly { readonly code: string; readonly severity: "error" | "warning"; readonly message: string }[];
}
