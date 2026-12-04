import type { AttemptRecord } from "../storage/types";
import type { MasterySummary, ObjectiveMastery } from "./types";

export interface MasteryOptions {
	readonly now?: string;
	readonly profileId?: string;
	readonly objectiveIds?: readonly string[];
	readonly halfLifeDays?: number;
	readonly priorWeight?: number;
}

const DAY_MS = 86400000;
const DEFAULT_HALF_LIFE_DAYS = 60;
const DEFAULT_PRIOR_WEIGHT = 2;
const PRIOR_MEAN = 0.5;

function clamp(value: number, minimum: number, maximum: number): number {
	return Math.min(maximum, Math.max(minimum, value));
}

function resolveNow(options: MasteryOptions): number {
	if (!options.now) return Date.now();
	const parsed = Date.parse(options.now);
	return Number.isNaN(parsed) ? Date.now() : parsed;
}

function attemptFraction(attempt: AttemptRecord): number {
	if (Number.isFinite(attempt.maxScore) && attempt.maxScore > 0) {
		return clamp(attempt.score / attempt.maxScore, 0, 1);
	}
	return attempt.correct ? 1 : 0;
}

function attemptWeight(attempt: AttemptRecord, nowMs: number, repeatIndex: number, halfLifeDays: number): number {
	const submitted = Date.parse(attempt.submittedAt);
	const ageDays = Number.isNaN(submitted) ? 0 : Math.max(0, (nowMs - submitted) / DAY_MS);
	const recency = Math.pow(0.5, ageDays / halfLifeDays);
	const difficulty = Number.isFinite(attempt.difficulty)
		? attempt.difficulty < 1
			? 1 + clamp(attempt.difficulty, 0, 1) * 4
			: clamp(attempt.difficulty, 1, 5)
		: 3;
	const difficultyWeight = 0.8 + 0.2 * difficulty;
	const hints = Number.isFinite(attempt.hintsUsed) ? clamp(attempt.hintsUsed, 0, 10) : 0;
	const hintPenalty = 1 / (1 + 0.4 * hints);
	const repeatPenalty = 1 / (1 + 0.6 * repeatIndex);
	return recency * difficultyWeight * hintPenalty * repeatPenalty;
}

function computeOne(objectiveId: string, attempts: readonly AttemptRecord[], options: MasteryOptions): ObjectiveMastery {
	const nowMs = resolveNow(options);
	const halfLifeDays = options.halfLifeDays && options.halfLifeDays > 0 ? options.halfLifeDays : DEFAULT_HALF_LIFE_DAYS;
	const priorWeight = options.priorWeight !== undefined && options.priorWeight >= 0 ? options.priorWeight : DEFAULT_PRIOR_WEIGHT;
	const relevant = attempts.filter((attempt) => attempt.objectiveIds.includes(objectiveId));
	if (relevant.length === 0) {
		return {
			objectiveId,
			evidenceCount: 0,
			weightedCorrect: 0,
			weightedTotal: 0,
			mastery: 0,
			confidence: "none",
			misconceptionCodes: []
		};
	}
	let weightedCorrect = 0;
	let weightedTotal = 0;
	let lastPracticedMs = Number.NEGATIVE_INFINITY;
	const seenPerQuestion = new Map<string, number>();
	const errorCounts = new Map<string, number>();
	for (const attempt of relevant) {
		const repeatIndex = seenPerQuestion.get(attempt.questionId) ?? 0;
		seenPerQuestion.set(attempt.questionId, repeatIndex + 1);
		const weight = attemptWeight(attempt, nowMs, repeatIndex, halfLifeDays);
		const fraction = attemptFraction(attempt);
		weightedCorrect += fraction * weight;
		weightedTotal += weight;
		const submitted = Date.parse(attempt.submittedAt);
		if (!Number.isNaN(submitted) && submitted > lastPracticedMs) lastPracticedMs = submitted;
		if (fraction < 0.75) {
			for (const code of attempt.errorCodes) errorCounts.set(code, (errorCounts.get(code) ?? 0) + 1);
		}
	}
	const rawMastery = weightedTotal > 0 ? (weightedCorrect + priorWeight * PRIOR_MEAN) / (weightedTotal + priorWeight) : 0;
	const evidenceCount = relevant.length;
	const distinctQuestions = seenPerQuestion.size;
	const cappedMastery = evidenceCount < 2 ? Math.min(rawMastery, 0.6) : rawMastery;
	const confidence: ObjectiveMastery["confidence"] =
		evidenceCount === 0
			? "none"
			: evidenceCount < 2 || distinctQuestions < 2 || weightedTotal < 1.2
				? "low"
				: evidenceCount >= 4 && distinctQuestions >= 3 && weightedTotal >= 3
					? "high"
					: "moderate";
	const misconceptionCodes = [...errorCounts.entries()]
		.sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
		.map((entry) => entry[0]);
	return {
		objectiveId,
		evidenceCount,
		weightedCorrect,
		weightedTotal,
		mastery: clamp(cappedMastery, 0, 1),
		confidence,
		lastPracticedAt: lastPracticedMs === Number.NEGATIVE_INFINITY ? undefined : new Date(lastPracticedMs).toISOString(),
		misconceptionCodes
	};
}

export function computeObjectiveMastery(attempts: readonly AttemptRecord[], objectiveId: string, options: MasteryOptions = {}): ObjectiveMastery {
	const scoped = options.profileId ? attempts.filter((attempt) => attempt.profileId === options.profileId) : attempts;
	return computeOne(objectiveId, scoped, options);
}

export function computeMasterySummary(attempts: readonly AttemptRecord[], options: MasteryOptions = {}): MasterySummary {
	const scoped = options.profileId ? attempts.filter((attempt) => attempt.profileId === options.profileId) : attempts;
	const discovered = new Set<string>();
	for (const attempt of scoped) {
		for (const objectiveId of attempt.objectiveIds) discovered.add(objectiveId);
	}
	const requested = options.objectiveIds ?? [];
	const objectiveIds = [...new Set([...requested, ...discovered])].sort();
	const objectives = objectiveIds.map((objectiveId) => computeOne(objectiveId, scoped, options));
	const totalWeight = objectives.reduce((total, objective) => total + objective.weightedTotal, 0);
	const overall = totalWeight > 0 ? objectives.reduce((total, objective) => total + objective.mastery * objective.weightedTotal, 0) / totalWeight : 0;
	const strengths = objectives
		.filter((objective) => objective.mastery >= 0.75 && (objective.confidence === "moderate" || objective.confidence === "high"))
		.sort((left, right) => right.mastery - left.mastery)
		.map((objective) => objective.objectiveId);
	const weaknesses = objectives
		.filter((objective) => objective.evidenceCount > 0 && objective.mastery < 0.6)
		.sort((left, right) => left.mastery - right.mastery)
		.map((objective) => objective.objectiveId);
	const missingEvidence = objectives.filter((objective) => objective.evidenceCount === 0).map((objective) => objective.objectiveId);
	return {
		profileId: options.profileId ?? scoped[0]?.profileId ?? "",
		generatedAt: new Date(resolveNow(options)).toISOString(),
		overall,
		objectives,
		strengths,
		weaknesses,
		missingEvidence
	};
}
