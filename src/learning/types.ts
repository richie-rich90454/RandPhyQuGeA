export type MasteryDimension =
	| "conceptual"
	| "mathematical"
	| "modeling"
	| "representational"
	| "experimental"
	| "argumentation";

export interface MasteryEvidence {
	readonly id: string;
	readonly profileId: string;
	readonly objectiveId: string;
	readonly familyId: string;
	readonly questionId: string;
	readonly difficulty: number;
	readonly correct: boolean;
	readonly score: number;
	readonly maxScore: number;
	readonly hintsUsed: number;
	readonly errorCodes: readonly string[];
	readonly timeSpentSeconds: number;
	readonly recordedAt: string;
	readonly dimensions: readonly MasteryDimension[];
}

export interface ObjectiveMastery {
	readonly objectiveId: string;
	readonly evidenceCount: number;
	readonly weightedCorrect: number;
	readonly weightedTotal: number;
	readonly mastery: number;
	readonly confidence: "none" | "low" | "moderate" | "high";
	readonly lastPracticedAt?: string;
	readonly misconceptionCodes: readonly string[];
}

export interface MasterySummary {
	readonly profileId: string;
	readonly generatedAt: string;
	readonly overall: number;
	readonly objectives: readonly ObjectiveMastery[];
	readonly strengths: readonly string[];
	readonly weaknesses: readonly string[];
	readonly missingEvidence: readonly string[];
}

export type RecommendationKind =
	| "prerequisite"
	| "practice"
	| "review"
	| "lesson"
	| "experiment"
	| "simulation"
	| "exam";

export interface Recommendation {
	readonly id: string;
	readonly kind: RecommendationKind;
	readonly title: string;
	readonly reason: string;
	readonly evidence: string;
	readonly targetId: string;
	readonly priority: number;
}

export interface ReviewItem {
	readonly objectiveId: string;
	readonly dueAt: string;
	readonly intervalDays: number;
	readonly stability: number;
	readonly lastReviewedAt?: string;
}
