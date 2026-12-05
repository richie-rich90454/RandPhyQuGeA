import type { GeneratedQuestion } from "../generation/types";

export type ExamKind = "full" | "topic" | "mixed" | "custom";
export type ExamSectionKind = "multiple-choice" | "calculation" | "free-response";

export interface ExamSectionBlueprint {
	readonly id: string;
	readonly title: string;
	readonly kind: ExamSectionKind;
	readonly questionCount: number;
	readonly durationMinutes: number;
	readonly pointsPerQuestion: number;
	readonly familyIds?: readonly string[];
	readonly unitIds?: readonly string[];
}

export interface ExamBlueprint {
	readonly id: string;
	readonly title: string;
	readonly description: string;
	readonly kind: ExamKind;
	readonly curriculumId: string;
	readonly sections: readonly ExamSectionBlueprint[];
	readonly totalMinutes: number;
	readonly totalPoints: number;
	readonly calculatorAllowed: boolean;
	readonly referenceSheetIds: readonly string[];
	readonly scoringNote: string;
	readonly untimed?: boolean;
}

export interface ExamQuestion {
	readonly order: number;
	readonly sectionId: string;
	readonly question: GeneratedQuestion;
	readonly points: number;
}

export interface ExamInstance {
	readonly id: string;
	readonly blueprintId: string;
	readonly title: string;
	readonly seed: string;
	readonly createdAt: string;
	readonly questions: readonly ExamQuestion[];
	readonly totalPoints: number;
	readonly totalMinutes: number;
	readonly calculatorAllowed: boolean;
	readonly referenceSheetIds: readonly string[];
	readonly untimed?: boolean;
}

export type Submission =
	| { readonly kind: "numeric"; readonly text: string; readonly unitText?: string }
	| { readonly kind: "symbolic"; readonly text: string }
	| { readonly kind: "choice"; readonly selectedIds: readonly string[] }
	| { readonly kind: "free-response"; readonly parts: Readonly<Record<string, string>> };

export interface PartScore {
	readonly partId: string;
	readonly score: number;
	readonly maxScore: number;
	readonly status: "correct" | "partially-correct" | "incorrect" | "undetermined";
	readonly feedback: readonly string[];
}

export interface ExamResult {
	readonly scoredAt: string;
	readonly totalScore: number;
	readonly maximumScore: number;
	readonly percentage: number;
	readonly sectionScores: readonly { readonly sectionId: string; readonly score: number; readonly maximum: number }[];
	readonly questionScores: readonly {
		readonly questionId: string;
		readonly score: number;
		readonly maximum: number;
		readonly status: string;
	}[];
	readonly notes: readonly string[];
}

export interface ExamAttempt {
	readonly id: string;
	readonly instanceId: string;
	readonly profileId: string;
	readonly startedAt: string;
	readonly finishedAt?: string;
	readonly submissions: Readonly<Record<string, Submission>>;
	readonly flaggedQuestionIds: readonly string[];
	readonly currentIndex: number;
	readonly remainingSeconds: number;
	readonly status: "in-progress" | "submitted" | "reviewed";
	readonly result?: ExamResult;
}

export interface ReferenceSheet {
	readonly id: string;
	readonly title: string;
	readonly sections: readonly { readonly heading: string; readonly equations: readonly { readonly latex: string; readonly description: string }[] }[];
	readonly constants: readonly { readonly symbol: string; readonly value: string; readonly unit: string }[];
}
