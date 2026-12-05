import type { DiagramSpec } from "../content/types";
import type { GeneratedQuestion } from "../generation/types";
import type { Lesson } from "../content/types";
import type { ExamAttempt, ExamInstance } from "../assessment/types";

export interface Profile {
	readonly id: string;
	readonly name: string;
	readonly createdAt: string;
	readonly updatedAt: string;
	readonly settings: ProfileSettings;
}

export interface ProfileSettings {
	readonly theme: "system" | "light" | "dark" | "paper";
	readonly highContrast: boolean;
	readonly reducedMotion: boolean;
	readonly sigFigs: number;
	readonly feedbackMode: "immediate" | "deferred";
	readonly mathInput: "text" | "latex";
	readonly defaultDifficulty: number;
}

export const DEFAULT_SETTINGS: ProfileSettings = {
	theme: "system",
	highContrast: false,
	reducedMotion: false,
	sigFigs: 3,
	feedbackMode: "immediate",
	mathInput: "text",
	defaultDifficulty: 2
};

export interface AttemptRecord {
	readonly id: string;
	readonly profileId: string;
	readonly questionId: string;
	readonly familyId: string;
	readonly seed: string;
	readonly submittedAt: string;
	readonly correct: boolean;
	readonly score: number;
	readonly maxScore: number;
	readonly difficulty: number;
	readonly objectiveIds: readonly string[];
	readonly errorCodes: readonly string[];
	readonly hintsUsed: number;
	readonly timeSpentSeconds: number;
	readonly mode: "practice" | "exam" | "review";
}

export interface SavedQuestion {
	readonly id: string;
	readonly profileId: string;
	readonly question: GeneratedQuestion;
	readonly savedAt: string;
	readonly note?: string;
	readonly tags: readonly string[];
}

export interface Collection {
	readonly id: string;
	readonly profileId: string;
	readonly name: string;
	readonly description: string;
	readonly createdAt: string;
	readonly updatedAt: string;
	readonly questionIds: readonly string[];
	readonly lessonIds: readonly string[];
}

export interface NotebookEntry {
	readonly id: string;
	readonly profileId: string;
	readonly title: string;
	readonly body: string;
	readonly createdAt: string;
	readonly updatedAt: string;
	readonly tags: readonly string[];
	readonly linkedTopicId?: string;
	readonly linkedSimulationId?: string;
}

export interface ExperimentMeasurement {
	readonly trial: number;
	readonly independent: number;
	readonly dependent: number;
	readonly independentUncertainty: number;
	readonly dependentUncertainty: number;
}

export interface ExperimentRecord {
	readonly id: string;
	readonly profileId: string;
	readonly experimentId: string;
	readonly title: string;
	readonly researchQuestion: string;
	readonly hypothesis: string;
	readonly procedure: string;
	readonly measurements: readonly ExperimentMeasurement[];
	readonly createdAt: string;
	readonly updatedAt: string;
	readonly conclusion: string;
	readonly limitations: string;
	readonly seed: string;
	readonly settings: Readonly<Record<string, number | string | boolean>>;
}

export interface AuthoringDraft {
	readonly id: string;
	readonly profileId: string;
	readonly kind: "lesson" | "question" | "collection";
	readonly title: string;
	readonly updatedAt: string;
	readonly payload: unknown;
	readonly validation: readonly { readonly severity: "error" | "warning"; readonly message: string }[];
}

export interface StoredDiagram {
	readonly id: string;
	readonly spec: DiagramSpec;
	readonly caption: string;
}

export interface BackupEnvelope {
	readonly format: "randphyqugea-backup";
	readonly schemaVersion: number;
	readonly createdAt: string;
	readonly appVersion: string;
	readonly profiles: readonly Profile[];
	readonly attempts: readonly AttemptRecord[];
	readonly savedQuestions: readonly SavedQuestion[];
	readonly collections: readonly Collection[];
	readonly notebook: readonly NotebookEntry[];
	readonly experiments: readonly ExperimentRecord[];
	readonly drafts: readonly AuthoringDraft[];
	readonly reviewItems: readonly {
		readonly profileId: string;
		readonly objectiveId: string;
		readonly dueAt: string;
		readonly intervalDays: number;
		readonly stability?: number;
		readonly lastReviewedAt?: string;
	}[];
	readonly examInstances: readonly { readonly id: string; readonly profileId: string; readonly instance: ExamInstance; readonly createdAt: string }[];
	readonly examAttempts: readonly ExamAttempt[];
	readonly importedLessons: readonly ImportedLessonRecord[];
}

export interface ImportedLessonRecord {
	readonly id: string;
	readonly packageId: string;
	readonly importedAt: string;
	readonly lesson: Lesson;
}

export interface ContentPackageManifest {
	readonly format: "randphyqugea-package";
	readonly id: string;
	readonly name: string;
	readonly version: string;
	readonly schemaVersion: number;
	readonly author: string;
	readonly license: string;
	readonly description: string;
	readonly curriculumIds: readonly string[];
	readonly dependencies: readonly { readonly id: string; readonly version: string }[];
	readonly createdAt: string;
	readonly integrity: string;
	readonly provenance: string;
}

export interface ContentPackage {
	readonly manifest: ContentPackageManifest;
	readonly lessons: readonly unknown[];
	readonly questions: readonly unknown[];
	readonly collections: readonly unknown[];
}
