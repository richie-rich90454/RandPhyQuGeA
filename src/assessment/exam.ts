import { localId, stableId } from "../core/ids";
import { fail, ok, type Result } from "../core/result";
import type { GeneratedQuestion, GenerationRequest } from "../generation/types";
import type { GradeQuestion, GradingOptions } from "../grading/types";
import type { AttemptRecord } from "../storage/types";
import { contentVersion, generateQuestions } from "../generation/api";
import { gradeQuestion } from "../grading/grade";
import type { ExamAttempt, ExamBlueprint, ExamInstance, ExamQuestion, Submission } from "./types";
import { scoreExam } from "./scoring";

export type QuestionGenerator = (request: GenerationRequest) => readonly GeneratedQuestion[] | Result<readonly GeneratedQuestion[]>;

export interface CreateExamOptions {
	readonly generator?: QuestionGenerator;
	readonly difficulty?: number;
	readonly now?: string;
	readonly id?: string;
}

const defaultGenerator = generateQuestions as unknown as QuestionGenerator;
const defaultGrade = gradeQuestion as unknown as GradeQuestion;

function formatsFor(kind: ExamBlueprint["sections"][number]["kind"]): GenerationRequest["formats"] {
	if (kind === "multiple-choice") return ["multiple-choice", "multi-select"];
	if (kind === "calculation") return ["numeric", "symbolic"];
	return ["free-response"];
}

function unwrapGenerated(value: readonly GeneratedQuestion[] | Result<readonly GeneratedQuestion[]>): Result<readonly GeneratedQuestion[]> {
	if ("ok" in value) return value;
	return ok(value);
}

function normalizeDifficulty(value: number): number {
	// Storage settings use a 1–5 scale while question families use 0–1; accept both at this boundary.
	const bounded = Number.isFinite(value) ? value : 0.5;
	return bounded > 1 ? Math.min(1, Math.max(0, bounded / 5)) : Math.min(1, Math.max(0, bounded));
}

export function createExam(blueprint: ExamBlueprint, seed: string, options: CreateExamOptions = {}): Result<ExamInstance> {
	if (!seed) return fail("EXAM_SEED_REQUIRED", "validation", "A seed is required to create a deterministic exam.");
	if (blueprint.sections.length === 0) return fail("EXAM_BLUEPRINT_EMPTY", "validation", "The exam blueprint has no sections.");
	const generator = options.generator ?? defaultGenerator;
	const now = options.now ?? new Date().toISOString();
	const difficulty = normalizeDifficulty(options.difficulty ?? 0.5);
	const questions: ExamQuestion[] = [];
	const usedQuestionIds = new Set<string>();
	let order = 0;
	for (const section of blueprint.sections) {
		if (section.questionCount <= 0 || section.pointsPerQuestion <= 0) {
			return fail("EXAM_BLUEPRINT_SECTION_INVALID", "validation", `Section "${section.title}" must have a positive question count and point value.`);
		}
		if (!Number.isFinite(section.durationMinutes) || section.durationMinutes <= 0) {
			return fail("EXAM_BLUEPRINT_DURATION_INVALID", "validation", `Section "${section.title}" must have a positive duration.`);
		}
		const request: GenerationRequest = {
			seed: `${seed}/${section.id}`,
			difficulty,
			familyIds: section.familyIds,
			unitIds: section.unitIds,
			formats: formatsFor(section.kind),
			count: section.questionCount
		};
		let generated: Result<readonly GeneratedQuestion[]>;
		try {
			generated = unwrapGenerated(generator(request));
		} catch (error) {
			return fail(
				"EXAM_GENERATION_FAILED",
				"generation",
				`Question generation failed for section "${section.title}".`,
				error instanceof Error ? error.message : String(error),
				"Try a different seed or a narrower family filter."
			);
		}
		if (!generated.ok) return generated;
		const compatible = generated.value.filter((question) => request.formats?.includes(question.format));
		const selected: GeneratedQuestion[] = [];
		for (const question of compatible) {
			if (usedQuestionIds.has(question.id)) continue;
			usedQuestionIds.add(question.id);
			selected.push(question);
			if (selected.length >= section.questionCount) break;
		}
		if (selected.length < section.questionCount) {
			return fail(
				"EXAM_GENERATION_SHORT",
				"generation",
				`Section "${section.title}" requested ${section.questionCount} questions but only ${selected.length} compatible, unique questions were generated.`,
				undefined,
				"Widen the family or unit filters, reduce the question count, or try another seed."
			);
		}
		for (const question of selected) {
			questions.push({ order: order++, sectionId: section.id, question, points: section.pointsPerQuestion });
		}
	}
	if (questions.length === 0) return fail("EXAM_GENERATION_EMPTY", "generation", "The generated exam contains no questions.");
	const totalPoints = questions.reduce((total, entry) => total + entry.points, 0);
	const totalMinutes = blueprint.sections.reduce((total, section) => total + section.durationMinutes, 0);
	return ok({
		id: options.id ?? stableId("exam", blueprint.id, seed, contentVersion),
		blueprintId: blueprint.id,
		title: blueprint.title,
		seed,
		createdAt: now,
		questions,
		totalPoints,
		totalMinutes,
		calculatorAllowed: blueprint.calculatorAllowed,
		referenceSheetIds: blueprint.referenceSheetIds,
		untimed: blueprint.untimed === true
	});
}

export function createExamAttempt(instance: ExamInstance, profileId: string, now = new Date().toISOString(), id?: string): ExamAttempt {
	return {
		id: id ?? localId("attempt"),
		instanceId: instance.id,
		profileId,
		startedAt: now,
		submissions: {},
		flaggedQuestionIds: [],
		currentIndex: 0,
		remainingSeconds: instance.untimed ? -1 : instance.totalMinutes * 60,
		status: "in-progress"
	};
}

export function navigateTo(attempt: ExamAttempt, instance: ExamInstance, index: number): Result<ExamAttempt> {
	if (!Number.isInteger(index) || index < 0 || index >= instance.questions.length) {
		return fail("EXAM_NAVIGATION_INVALID", "validation", `Question index ${index} is outside the exam.`);
	}
	return ok({ ...attempt, currentIndex: index });
}

export function nextQuestion(attempt: ExamAttempt, instance: ExamInstance): Result<ExamAttempt> {
	return navigateTo(attempt, instance, Math.min(attempt.currentIndex + 1, instance.questions.length - 1));
}

export function previousQuestion(attempt: ExamAttempt, instance: ExamInstance): Result<ExamAttempt> {
	return navigateTo(attempt, instance, Math.max(attempt.currentIndex - 1, 0));
}

export function setQuestionFlag(attempt: ExamAttempt, instance: ExamInstance, questionId: string, flagged: boolean): Result<ExamAttempt> {
	if (!instance.questions.some((entry) => entry.question.id === questionId)) {
		return fail("EXAM_QUESTION_NOT_FOUND", "validation", "The question does not belong to this exam.", questionId);
	}
	const existing = new Set(attempt.flaggedQuestionIds);
	if (flagged) existing.add(questionId);
	else existing.delete(questionId);
	return ok({ ...attempt, flaggedQuestionIds: [...existing] });
}

export function updateTimer(attempt: ExamAttempt, remainingSeconds: number): ExamAttempt {
	return { ...attempt, remainingSeconds: Math.max(0, Math.round(remainingSeconds)) };
}

export function tickTimer(attempt: ExamAttempt, elapsedSeconds: number): ExamAttempt {
	return updateTimer(attempt, attempt.remainingSeconds - Math.max(0, elapsedSeconds));
}

export function recordSubmission(attempt: ExamAttempt, instance: ExamInstance, questionId: string, submission: Submission): Result<ExamAttempt> {
	if (!instance.questions.some((entry) => entry.question.id === questionId)) {
		return fail("EXAM_QUESTION_NOT_FOUND", "validation", "The question does not belong to this exam.", questionId);
	}
	return ok({ ...attempt, submissions: { ...attempt.submissions, [questionId]: submission } });
}

export function resumeAttempt(attempt: ExamAttempt, instance: ExamInstance): Result<ExamAttempt> {
	if (attempt.instanceId !== instance.id) {
		return fail("EXAM_ATTEMPT_MISMATCH", "storage", "The saved attempt belongs to a different exam instance.");
	}
	const index = Math.min(Math.max(0, attempt.currentIndex), Math.max(0, instance.questions.length - 1));
	return ok({ ...attempt, currentIndex: index });
}

export interface SubmitExamOptions {
	readonly grade?: GradeQuestion;
	readonly grading?: GradingOptions;
	readonly now?: string;
}

export interface SubmitExamOutcome {
	readonly attempt: ExamAttempt;
	readonly records: readonly AttemptRecord[];
}

export function submitExam(attempt: ExamAttempt, instance: ExamInstance, options: SubmitExamOptions = {}): Result<SubmitExamOutcome> {
	if (attempt.status !== "in-progress") {
		return fail("EXAM_ALREADY_SUBMITTED", "validation", "This attempt has already been submitted.");
	}
	const now = options.now ?? new Date().toISOString();
	const grade = options.grade ?? defaultGrade;
	const result = scoreExam(instance, attempt, grade, options.grading ?? {}, now);
	const records: AttemptRecord[] = [];
	for (const examQuestion of instance.questions) {
		const score = result.questionScores.find((entry) => entry.questionId === examQuestion.question.id);
		if (!score) continue;
		if (score.status === "needs-rubric" || score.status === "undetermined" || score.status === "grading-error") continue;
		records.push({
			id: localId("attempt"),
			profileId: attempt.profileId,
			questionId: examQuestion.question.id,
			familyId: examQuestion.question.familyId,
			seed: examQuestion.question.provenance.seed,
			submittedAt: now,
			correct: score.status === "correct",
			score: score.score,
			maxScore: score.maximum,
			difficulty: examQuestion.question.difficulty,
			objectiveIds: examQuestion.question.objectiveIds,
			errorCodes: [],
			hintsUsed: 0,
			timeSpentSeconds: 0,
			mode: "exam"
		});
	}
	return ok({
		attempt: {
			...attempt,
			finishedAt: now,
			status: "submitted",
			result
		},
		records
	});
}
