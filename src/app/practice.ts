import { createSignal } from "solid-js";
import { newSeed } from "../core/rng";
import { localId } from "../core/ids";
import type { GradeOutcome } from "../grading/types";
import { gradeQuestion } from "../grading";
import { generateQuestions, listFamilies } from "../generation/api";
import type { GeneratedQuestion, QuestionFormat } from "../generation/types";
import type { Submission } from "../assessment/types";
import { sigFigs } from "./preferences";
import { difficultyFraction } from "./format";
import { profileIdOrNull } from "./profile";
import { deleteSetting, getSetting, saveAttempt, setSetting } from "../storage";
import { getReviewItem, saveReviewItem } from "../storage";
import { qualityFromAttempt, updateReviewSchedule } from "../learning";
import type { AttemptRecord } from "../storage/types";

export interface PracticeConfig {
	readonly unitId?: string;
	readonly topicId?: string;
	readonly difficulty: number;
	readonly count: number;
	readonly formats: readonly QuestionFormat[];
	readonly seed?: string;
}

export interface PracticeEntry {
	readonly question: GeneratedQuestion;
	submission?: Submission;
	grade?: GradeOutcome;
	hintsRevealed: number;
	showSolution: boolean;
	flagged?: boolean;
}

export interface PracticeSession {
	readonly id: string;
	readonly config: PracticeConfig;
	readonly entries: PracticeEntry[];
	readonly startedAt: number;
	finishedAt?: number;
	readonly seed: string;
}

const [practiceSession, setPracticeSession] = createSignal<PracticeSession | null>(null);
const [practiceSaveError, setPracticeSaveError] = createSignal("");

export { practiceSession, practiceSaveError };

function sessionSettingKey(profileId: string): string {
	return `practice.session.${profileId}`;
}

function persistSession(session: PracticeSession | null = practiceSession()): void {
	const id = profileIdOrNull();
	if (!id || !session) return;
	void setSetting(sessionSettingKey(id), session);
}

export async function restorePracticeSession(): Promise<boolean> {
	const id = profileIdOrNull();
	if (!id) return false;
	const stored = await getSetting<PracticeSession>(sessionSettingKey(id));
	if (!stored.ok || !stored.value) return false;
	const candidate = stored.value;
	if (!candidate || typeof candidate.id !== "string" || !Array.isArray(candidate.entries) || candidate.entries.length === 0) return false;
	setPracticeSession(candidate);
	return true;
}

export interface StartPracticeResult {
	readonly ok: boolean;
	readonly message?: string;
}

export function startPractice(config: PracticeConfig): StartPracticeResult {
	try {
		const requestedSeed = config.seed?.trim();
		const seed = requestedSeed && /^[a-zA-Z0-9-]{4,64}$/.test(requestedSeed) ? requestedSeed : newSeed();
		if (requestedSeed && seed !== requestedSeed) {
			return { ok: false, message: "The seed must be 4 to 64 letters, digits, or hyphens." };
		}
		const families = listFamilies({
			unitIds: config.unitId ? [config.unitId] : undefined,
			topicIds: config.topicId ? [config.topicId] : undefined,
			formats: config.formats.length > 0 ? config.formats : undefined
		});
		if (families.length === 0) {
			return { ok: false, message: "No question families match these filters." };
		}
		const questions = generateQuestions({
			seed,
			difficulty: difficultyFraction(config.difficulty),
			count: config.count,
			unitIds: config.unitId ? [config.unitId] : undefined,
			familyIds: families.map((family) => family.id),
			formats: config.formats.length > 0 ? config.formats : undefined
		});
		if (questions.length === 0) {
			return { ok: false, message: "The generator produced no valid questions for these filters." };
		}
		const nextSession: PracticeSession = {
			id: localId("practice"),
			config,
			entries: questions.map((question) => ({ question, hintsRevealed: 0, showSolution: false })),
			startedAt: Date.now(),
			seed
		};
		setPracticeSession(nextSession);
		persistSession(nextSession);
		return { ok: true };
	} catch (error) {
		return { ok: false, message: error instanceof Error ? error.message : "Practice generation failed." };
	}
}

export function submitPracticeAnswer(index: number, submission: Submission): void {
	const session = practiceSession();
	if (!session || session.finishedAt) return;
	const entry = session.entries[index];
	if (!entry) return;
	const grade = gradeQuestion(entry.question, submission, { sigFigs: sigFigs() });
	const updated = { ...entry, submission, grade };
	const entries = session.entries.map((item, itemIndex) => (itemIndex === index ? updated : item));
	const next = { ...session, entries };
	setPracticeSession(next);
	persistSession(next);

	const profileId = profileIdOrNull();
	if (profileId) {
		const record: AttemptRecord = {
			id: localId("attempt"),
			profileId,
			questionId: entry.question.id,
			familyId: entry.question.familyId,
			seed: entry.question.provenance.seed,
			submittedAt: new Date().toISOString(),
			correct: grade.status === "correct",
			score: grade.score,
			maxScore: grade.maxScore,
			difficulty: entry.question.difficulty,
			objectiveIds: entry.question.objectiveIds,
			errorCodes: grade.issues.map((issue) => issue.code),
			hintsUsed: entry.hintsRevealed,
			timeSpentSeconds: Math.max(0, Math.round((Date.now() - session.startedAt) / 1000)),
			mode: "practice"
		};
		void saveAttempt(record).then((result) => {
			if (!result.ok) setPracticeSaveError(result.error.message);
		});
		void (async () => {
			const now = record.submittedAt;
			for (const objectiveId of record.objectiveIds) {
				const existing = await getReviewItem(profileId, objectiveId);
				const item = updateReviewSchedule(
					existing.ok && existing.value ? existing.value : undefined,
					qualityFromAttempt(record),
					now,
					objectiveId
				);
				await saveReviewItem(profileId, item);
			}
		})();
	} else {
		setPracticeSaveError("No local profile is ready, so this attempt was not recorded.");
	}
}

export function revealPracticeHint(index: number): void {
	const session = practiceSession();
	if (!session) return;
	const entry = session.entries[index];
	if (!entry) return;
	if (entry.hintsRevealed >= entry.question.hints.length) return;
	const updated = { ...entry, hintsRevealed: entry.hintsRevealed + 1 };
	const next = { ...session, entries: session.entries.map((item, itemIndex) => (itemIndex === index ? updated : item)) };
	setPracticeSession(next);
	persistSession(next);
}

export function togglePracticeFlag(index: number): void {
	const session = practiceSession();
	if (!session || session.finishedAt) return;
	const entry = session.entries[index];
	if (!entry) return;
	const updated = { ...entry, flagged: !entry.flagged };
	const next = { ...session, entries: session.entries.map((item, itemIndex) => (itemIndex === index ? updated : item)) };
	setPracticeSession(next);
	persistSession(next);
}

export function togglePracticeSolution(index: number): void {
	const session = practiceSession();
	if (!session) return;
	const entry = session.entries[index];
	if (!entry) return;
	const updated = { ...entry, showSolution: !entry.showSolution };
	const next = { ...session, entries: session.entries.map((item, itemIndex) => (itemIndex === index ? updated : item)) };
	setPracticeSession(next);
	persistSession(next);
}

export function finishPractice(): void {
	const session = practiceSession();
	if (!session || session.finishedAt) return;
	const next = { ...session, finishedAt: Date.now() };
	setPracticeSession(next);
	persistSession(next);
}

export function clearPractice(): void {
	const id = profileIdOrNull();
	if (id) void deleteSetting(sessionSettingKey(id));
	setPracticeSession(null);
}

export function practiceScore(session: PracticeSession): { score: number; maximum: number; answered: number } {
	let score = 0;
	let maximum = 0;
	let answered = 0;
	for (const entry of session.entries) {
		if (entry.grade) {
			answered += 1;
			score += entry.grade.score;
			maximum += entry.grade.maxScore;
		}
	}
	return { score, maximum, answered };
}
