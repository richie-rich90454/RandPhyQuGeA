import { describe, expect, it } from "vitest";
import type { AttemptRecord } from "../../src/storage/types";
import { computeMasterySummary, computeObjectiveMastery } from "../../src/learning/mastery";
import { buildRecommendations } from "../../src/learning/recommendations";
import { createReviewItem, isReviewDue, qualityFromAttempt, updateReviewSchedule } from "../../src/learning/review";

const NOW = "2026-03-01T00:00:00.000Z";
let sequence = 0;

function daysBefore(days: number): string {
	return new Date(Date.parse(NOW) - days * 86400000).toISOString();
}

function attempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
	sequence++;
	return {
		id: `attempt-${sequence}`,
		profileId: "profile-1",
		questionId: `question-${sequence}`,
		familyId: "family-1",
		seed: "seed-1",
		submittedAt: daysBefore(1),
		correct: true,
		score: 1,
		maxScore: 1,
		difficulty: 3,
		objectiveIds: ["objective.one"],
		errorCodes: [],
		hintsUsed: 0,
		timeSpentSeconds: 60,
		mode: "practice",
		...overrides
	};
}

function wrong(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
	return attempt({ correct: false, score: 0, errorCodes: ["SIGN_ERROR"], ...overrides });
}

describe("objective mastery", () => {
	it("does not infer high mastery from one correct answer", () => {
		const mastery = computeObjectiveMastery([attempt({ objectiveIds: ["objective.one"] })], "objective.one", { now: NOW });
		expect(mastery.evidenceCount).toBe(1);
		expect(mastery.mastery).toBeLessThan(0.7);
		expect(mastery.confidence).toBe("low");
	});

	it("raises mastery as repeated correct evidence accumulates", () => {
		const one = computeObjectiveMastery([attempt({ questionId: "q-repeat", objectiveIds: ["objective.repeat"] })], "objective.repeat", { now: NOW });
		const repeated = computeObjectiveMastery(
			[4, 3, 2, 1].map((days) => attempt({ questionId: "q-repeat", objectiveIds: ["objective.repeat"], submittedAt: daysBefore(days) })),
			"objective.repeat",
			{ now: NOW }
		);
		expect(repeated.mastery).toBeGreaterThan(one.mastery);
	});

	it("gives recent evidence more weight than old evidence", () => {
		const oldCorrect = computeObjectiveMastery([attempt({ objectiveIds: ["objective.recency"], submittedAt: daysBefore(240) })], "objective.recency", { now: NOW });
		const recentCorrect = computeObjectiveMastery([attempt({ objectiveIds: ["objective.recency"], submittedAt: daysBefore(1) })], "objective.recency", { now: NOW });
		expect(recentCorrect.mastery).toBeGreaterThan(oldCorrect.mastery);
		const oldCorrectRecentWrong = computeObjectiveMastery(
			[
				attempt({ questionId: "q-a", objectiveIds: ["objective.mixed"], submittedAt: daysBefore(180) }),
				wrong({ questionId: "q-b", objectiveIds: ["objective.mixed"], submittedAt: daysBefore(1) })
			],
			"objective.mixed",
			{ now: NOW }
		);
		const oldWrongRecentCorrect = computeObjectiveMastery(
			[
				wrong({ questionId: "q-a", objectiveIds: ["objective.mixed"], submittedAt: daysBefore(180) }),
				attempt({ questionId: "q-b", objectiveIds: ["objective.mixed"], submittedAt: daysBefore(1) })
			],
			"objective.mixed",
			{ now: NOW }
		);
		expect(oldWrongRecentCorrect.mastery).toBeGreaterThan(oldCorrectRecentWrong.mastery);
	});

	it("reduces the evidence weight when hints are used", () => {
		const clean = computeObjectiveMastery(
			[10, 5].map((days) => attempt({ questionId: `q-clean-${days}`, objectiveIds: ["objective.hints"], submittedAt: daysBefore(days) })),
			"objective.hints",
			{ now: NOW }
		);
		const hinted = computeObjectiveMastery(
			[10, 5].map((days) =>
				attempt({ questionId: `q-hinted-${days}`, objectiveIds: ["objective.hints"], submittedAt: daysBefore(days), hintsUsed: 3 })
			),
			"objective.hints",
			{ now: NOW }
		);
		expect(hinted.mastery).toBeLessThan(clean.mastery);
	});

	it("summarizes strengths, weaknesses, and missing evidence", () => {
		const attempts = [
			...[12, 9, 6, 3].map((days, index) =>
				attempt({ questionId: `q-strong-${index}`, objectiveIds: ["objective.strong"], submittedAt: daysBefore(days) })
			),
			...[8, 4].map((days, index) =>
				wrong({ questionId: `q-weak-${index}`, objectiveIds: ["objective.weak"], submittedAt: daysBefore(days) })
			)
		];
		const summary = computeMasterySummary(attempts, { now: NOW, objectiveIds: ["objective.strong", "objective.weak", "objective.missing"] });
		expect(summary.strengths).toContain("objective.strong");
		expect(summary.weaknesses).toContain("objective.weak");
		expect(summary.missingEvidence).toContain("objective.missing");
		expect(summary.overall).toBeGreaterThan(0);
		expect(summary.overall).toBeLessThan(1);
	});
});

describe("recommendations", () => {
	it("recommends practice for a weak objective with evidence attached", () => {
		const attempts = [8, 4].map((days, index) => wrong({ questionId: `q-weak-${index}`, objectiveIds: ["objective.weak"], submittedAt: daysBefore(days) }));
		const summary = computeMasterySummary(attempts, { now: NOW, objectiveIds: ["objective.weak", "objective.missing"] });
		const recommendations = buildRecommendations(summary, { now: NOW });
		const practice = recommendations.find((entry) => entry.kind === "practice" && entry.targetId === "objective.weak");
		expect(practice).toBeDefined();
		expect(practice?.evidence).toContain("2 evidence records");
		const lesson = recommendations.find((entry) => entry.kind === "lesson" && entry.targetId === "objective.missing");
		expect(lesson).toBeDefined();
	});
});

describe("review scheduling", () => {
	it("expands successful intervals and resets after a lapse", () => {
		const initial = createReviewItem("objective.review", NOW);
		const first = updateReviewSchedule(initial, 5, NOW);
		expect(first.intervalDays).toBe(1);
		expect(isReviewDue(first, NOW)).toBe(false);
		expect(isReviewDue(first, first.dueAt)).toBe(true);
		const second = updateReviewSchedule(first, 5, first.dueAt);
		expect(second.intervalDays).toBe(3);
		const third = updateReviewSchedule(second, 4, second.dueAt);
		expect(third.intervalDays).toBeGreaterThan(3);
		const lapse = updateReviewSchedule(third, 2, third.dueAt);
		expect(lapse.intervalDays).toBe(1);
		expect(lapse.dueAt).toBe(new Date(Date.parse(third.dueAt) + 86400000).toISOString());
	});

	it("derives review quality from correctness and hint use", () => {
		expect(qualityFromAttempt(attempt())).toBe(5);
		expect(qualityFromAttempt(attempt({ hintsUsed: 1 }))).toBe(4);
		expect(qualityFromAttempt(attempt({ hintsUsed: 4 }))).toBe(3);
		expect(qualityFromAttempt(wrong())).toBe(2);
	});
});
