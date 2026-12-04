import type { AttemptRecord } from "../storage/types";
import type { ReviewItem } from "./types";

const DAY_MS = 86400000;
const DEFAULT_STABILITY = 2.5;
const MIN_STABILITY = 1.3;
const MAX_STABILITY = 3.2;
const MAX_INTERVAL_DAYS = 365;

function clamp(value: number, minimum: number, maximum: number): number {
	return Math.min(maximum, Math.max(minimum, value));
}

export function updateReviewSchedule(item: ReviewItem | undefined, quality: number, reviewedAt: string, objectiveId?: string): ReviewItem {
	const reviewedMs = Date.parse(reviewedAt);
	if (Number.isNaN(reviewedMs)) throw new RangeError("reviewedAt must be a valid ISO timestamp.");
	const grade = Number.isFinite(quality) ? clamp(Math.round(quality), 0, 5) : 0;
	const previousInterval = item?.intervalDays !== undefined && item.intervalDays > 0 ? item.intervalDays : 0;
	const previousStability = item?.stability !== undefined && Number.isFinite(item.stability) ? item.stability : DEFAULT_STABILITY;
	let intervalDays: number;
	let stability: number;
	if (grade < 3) {
		intervalDays = 1;
		stability = clamp(previousStability - 0.2, MIN_STABILITY, MAX_STABILITY);
	} else {
		intervalDays = previousInterval === 0 ? 1 : previousInterval === 1 ? 3 : Math.round(previousInterval * previousStability);
		const distance = 5 - grade;
		stability = clamp(previousStability + 0.1 - distance * (0.08 + distance * 0.02), MIN_STABILITY, MAX_STABILITY);
	}
	intervalDays = clamp(intervalDays, 1, MAX_INTERVAL_DAYS);
	return {
		objectiveId: item?.objectiveId ?? objectiveId ?? "",
		dueAt: new Date(reviewedMs + intervalDays * DAY_MS).toISOString(),
		intervalDays,
		stability,
		lastReviewedAt: new Date(reviewedMs).toISOString()
	};
}

export function createReviewItem(objectiveId: string, now = new Date().toISOString()): ReviewItem {
	const nowMs = Date.parse(now);
	if (Number.isNaN(nowMs)) throw new RangeError("now must be a valid ISO timestamp.");
	return {
		objectiveId,
		dueAt: new Date(nowMs).toISOString(),
		intervalDays: 0,
		stability: DEFAULT_STABILITY
	};
}

export function isReviewDue(item: ReviewItem, now = new Date().toISOString()): boolean {
	const nowMs = Date.parse(now);
	if (Number.isNaN(nowMs)) return false;
	return Date.parse(item.dueAt) <= nowMs;
}

export function dueReviewItems(items: readonly ReviewItem[], now = new Date().toISOString()): ReviewItem[] {
	const nowMs = Date.parse(now);
	if (Number.isNaN(nowMs)) return [];
	return items.filter((item) => Date.parse(item.dueAt) <= nowMs).sort((left, right) => left.dueAt.localeCompare(right.dueAt));
}

export function qualityFromAttempt(attempt: AttemptRecord): number {
	if (!attempt.correct) {
		const fraction = attempt.maxScore > 0 ? attempt.score / attempt.maxScore : 0;
		return fraction >= 0.5 ? 3 : 2;
	}
	if (attempt.hintsUsed <= 0) return 5;
	if (attempt.hintsUsed <= 2) return 4;
	return 3;
}
