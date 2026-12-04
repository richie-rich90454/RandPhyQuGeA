import { createSignal } from "solid-js";
import { newSeed } from "../core/rng";
import type { ExamAttempt, ExamBlueprint, ExamInstance, ReferenceSheet, Submission } from "../assessment";
import {
	createExam,
	createExamAttempt,
	getReferenceSheet,
	nextQuestion,
	previousQuestion,
	recordSubmission,
	setQuestionFlag,
	submitExam,
	tickTimer,
	updateTimer
} from "../assessment";
import type { GradeOutcome } from "../grading/types";
import { gradeQuestion } from "../grading";
import { profileIdOrNull } from "./profile";
import { getExamAttempt, getExamInstance, saveAttempts, saveExamAttempt, saveExamInstance } from "../storage";

export interface ExamSession {
	readonly instance: ExamInstance;
	readonly attempt: ExamAttempt;
	readonly referenceSheets: readonly ReferenceSheet[];
	readonly grades: Readonly<Record<string, GradeOutcome>>;
}

const [examSession, setExamSession] = createSignal<ExamSession | null>(null);
const [examError, setExamError] = createSignal("");
const [examSaving, setExamSaving] = createSignal(false);

export { examSession, examError, examSaving };

export interface StartExamResult {
	readonly ok: boolean;
	readonly error?: string;
}

export function startExam(blueprint: ExamBlueprint, seed: string, difficulty = 2.5): StartExamResult {
	const profileId = profileIdOrNull();
	if (!profileId) {
		return { ok: false, error: "A local profile must be ready before an examination can begin." };
	}
	setExamError("");
	const instanceResult = createExam(blueprint, seed, { difficulty: 0.2 + ((Math.max(1, Math.min(5, difficulty)) - 1) / 4) * 0.7 });
	if (!instanceResult.ok) {
		return { ok: false, error: `${instanceResult.error.message}${instanceResult.error.detail ? ` ${instanceResult.error.detail}` : ""}` };
	}
	const instance = instanceResult.value;
	const attempt = createExamAttempt(instance, profileId);
	const referenceSheets = instance.referenceSheetIds
		.map((id) => getReferenceSheet(id))
		.filter((sheet): sheet is ReferenceSheet => Boolean(sheet));
	setExamSession({ instance, attempt, referenceSheets, grades: {} });
	void saveExamInstance({ id: instance.id, profileId, instance, createdAt: new Date().toISOString() });
	void saveExamAttempt(attempt);
	return { ok: true };
}

export function answerExamQuestion(questionId: string, submission: Submission): void {
	const session = examSession();
	if (!session || session.attempt.status !== "in-progress") return;
	const result = recordSubmission(session.attempt, session.instance, questionId, submission);
	if (!result.ok) {
		setExamError(result.error.message);
		return;
	}
	setExamSession({ ...session, attempt: result.value });
	void saveExamAttempt(result.value);
}

export function gradeExamQuestion(questionId: string, submission: Submission): GradeOutcome | null {
	const session = examSession();
	if (!session) return null;
	const examQuestion = session.instance.questions.find((entry) => entry.question.id === questionId);
	if (!examQuestion) return null;
	const outcome = gradeQuestion(examQuestion.question, submission);
	setExamSession({ ...session, grades: { ...session.grades, [questionId]: outcome } });
	return outcome;
}

export function moveExam(direction: 1 | -1): void {
	const session = examSession();
	if (!session) return;
	const result = direction > 0 ? nextQuestion(session.attempt, session.instance) : previousQuestion(session.attempt, session.instance);
	if (result.ok) setExamSession({ ...session, attempt: result.value });
}

export function jumpToQuestion(questionId: string): void {
	const session = examSession();
	if (!session) return;
	const index = session.instance.questions.findIndex((entry) => entry.question.id === questionId);
	if (index < 0) return;
	setExamSession({ ...session, attempt: { ...session.attempt, currentIndex: index } });
}

export function toggleExamFlag(questionId: string): void {
	const session = examSession();
	if (!session) return;
	const flagged = session.attempt.flaggedQuestionIds.includes(questionId);
	const result = setQuestionFlag(session.attempt, session.instance, questionId, !flagged);
	if (result.ok) setExamSession({ ...session, attempt: result.value });
}

export function advanceExamTimer(elapsedSeconds: number): void {
	const session = examSession();
	if (!session || session.attempt.status !== "in-progress") return;
	if (elapsedSeconds <= 0) return;
	const updated = tickTimer(session.attempt, elapsedSeconds);
	setExamSession({ ...session, attempt: updated });
}

export function setExamRemaining(seconds: number): void {
	const session = examSession();
	if (!session) return;
	setExamSession({ ...session, attempt: updateTimer(session.attempt, seconds) });
}

export async function finishExam(): Promise<void> {
	const session = examSession();
	if (!session) return;
	const result = submitExam(session.attempt, session.instance);
	if (!result.ok) {
		setExamError(result.error.message);
		return;
	}
	setExamSession({ ...session, attempt: result.value.attempt });
	void saveExamAttempt(result.value.attempt);
	setExamSaving(true);
	const saved = await saveAttempts(result.value.records);
	setExamSaving(false);
	if (!saved.ok) setExamError(`The examination was scored, but its attempt records could not be stored: ${saved.error.message}`);
}

export async function resumeExam(attemptId: string): Promise<boolean> {
	const attemptResult = await getExamAttempt(attemptId);
	if (!attemptResult.ok || !attemptResult.value) {
		setExamError(attemptResult.ok ? "The examination attempt was not found." : attemptResult.error.message);
		return false;
	}
	const instanceResult = await getExamInstance(attemptResult.value.instanceId);
	if (!instanceResult.ok || !instanceResult.value) {
		setExamError(instanceResult.ok ? "The examination definition was not found." : instanceResult.error.message);
		return false;
	}
	const instance = instanceResult.value.instance;
	const referenceSheets = instance.referenceSheetIds
		.map((id) => getReferenceSheet(id))
		.filter((sheet): sheet is ReferenceSheet => Boolean(sheet));
	setExamSession({ instance, attempt: attemptResult.value, referenceSheets, grades: {} });
	return true;
}

export function clearExam(): void {
	setExamSession(null);
	setExamError("");
}

export function examSeed(): string {
	return newSeed();
}
