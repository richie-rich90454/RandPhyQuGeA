import { stableId } from "../core/ids";
import type { CurriculumTopic, LearningObjective } from "../curriculum/types";
import type { MasterySummary, ObjectiveMastery, Recommendation, ReviewItem } from "./types";

export interface RecommendationContext {
	readonly now?: string;
	readonly reviewItems?: readonly ReviewItem[];
	readonly objectives?: readonly LearningObjective[];
	readonly topics?: readonly CurriculumTopic[];
	readonly limit?: number;
}

function resolveNow(context: RecommendationContext): number {
	if (!context.now) return Date.now();
	const parsed = Date.parse(context.now);
	return Number.isNaN(parsed) ? Date.now() : parsed;
}

function percent(value: number): string {
	return `${Math.round(value * 100)}%`;
}

function truncate(text: string, maximum: number): string {
	return text.length <= maximum ? text : `${text.slice(0, maximum - 1)}…`;
}

function evidenceText(mastery: ObjectiveMastery): string {
	const parts = [
		`${mastery.evidenceCount} evidence record${mastery.evidenceCount === 1 ? "" : "s"}`,
		`${percent(mastery.mastery)} weighted mastery`,
		`${mastery.confidence} confidence`
	];
	if (mastery.misconceptionCodes.length > 0) parts.push(`recurring errors: ${mastery.misconceptionCodes.slice(0, 3).join(", ")}`);
	return parts.join("; ");
}

export function buildRecommendations(summary: MasterySummary, context: RecommendationContext = {}): Recommendation[] {
	const nowMs = resolveNow(context);
	const objectiveMap = new Map((context.objectives ?? []).map((objective) => [objective.id, objective]));
	const topicMap = new Map((context.topics ?? []).map((topic) => [topic.id, topic]));
	const masteryMap = new Map(summary.objectives.map((objective) => [objective.objectiveId, objective]));
	const recommendations = new Map<string, Recommendation>();
	const add = (recommendation: Recommendation): void => {
		const existing = recommendations.get(recommendation.id);
		if (!existing || recommendation.priority > existing.priority) recommendations.set(recommendation.id, recommendation);
	};
	const label = (objectiveId: string): string => objectiveMap.get(objectiveId)?.code ?? objectiveId;
	const dueIds = new Set((context.reviewItems ?? []).filter((item) => Date.parse(item.dueAt) <= nowMs).map((item) => item.objectiveId));
	for (const objective of summary.objectives) {
		const labelText = label(objective.objectiveId);
		const meta = objectiveMap.get(objective.objectiveId);
		if (dueIds.has(objective.objectiveId)) {
			const item = (context.reviewItems ?? []).find((entry) => entry.objectiveId === objective.objectiveId)!;
			const overdueDays = Math.max(0, Math.floor((nowMs - Date.parse(item.dueAt)) / 86400000));
			add({
				id: stableId("rec", "review", objective.objectiveId),
				kind: "review",
				title: `Review ${labelText}`,
				reason: overdueDays > 0 ? `Spaced review was due ${overdueDays} day${overdueDays === 1 ? "" : "s"} ago.` : "Spaced review is due today.",
				evidence: `Scheduled interval ${item.intervalDays} day${item.intervalDays === 1 ? "" : "s"}; ${evidenceText(objective)}.`,
				targetId: objective.objectiveId,
				priority: 100 + Math.min(20, overdueDays)
			});
		}
		if (objective.evidenceCount === 0) {
			add({
				id: stableId("rec", "lesson", objective.objectiveId),
				kind: "lesson",
				title: `Study ${labelText}${meta ? ` — ${truncate(meta.statement, 80)}` : ""}`,
				reason: "No graded evidence exists for this objective yet, so the next step is learning the model before practice.",
				evidence: "No attempts reference this objective.",
				targetId: meta?.topicId ?? objective.objectiveId,
				priority: 45
			});
			continue;
		}
		if (objective.mastery >= 0.6) continue;
		const severity = (0.6 - objective.mastery) * 60;
		add({
			id: stableId("rec", "practice", objective.objectiveId),
			kind: "practice",
			title: `Practice ${labelText}${meta ? ` — ${truncate(meta.statement, 80)}` : ""}`,
			reason: `Weighted mastery is ${percent(objective.mastery)}, below the 60% practice threshold. ${objective.confidence === "low" ? "Evidence is still thin, so collect a few more attempts." : "Repeated evidence points to a stable gap."}`,
			evidence: evidenceText(objective),
			targetId: objective.objectiveId,
			priority: 70 + severity + (objective.confidence === "low" ? 5 : 0)
		});
		if (meta && context.topics) {
			const topic = topicMap.get(meta.topicId);
			for (const prerequisiteTopicId of topic?.prerequisites ?? []) {
				const candidates = (context.objectives ?? []).filter((candidate) => candidate.topicId === prerequisiteTopicId);
				const weakest = candidates
					.map((candidate) => ({ candidate, mastery: masteryMap.get(candidate.id) }))
					.filter((entry) => !entry.mastery || entry.mastery.mastery < 0.7)
					.sort((left, right) => (left.mastery?.mastery ?? 0) - (right.mastery?.mastery ?? 0))[0];
				if (!weakest) continue;
				add({
					id: stableId("rec", "prerequisite", weakest.candidate.id),
					kind: "prerequisite",
					title: `Rebuild prerequisite ${weakest.candidate.code}`,
					reason: `${labelText} depends on ${weakest.candidate.code}. Strengthening the prerequisite is likely to remove the current gap.`,
					evidence: weakest.mastery ? evidenceText(weakest.mastery) : "No evidence exists for this prerequisite objective.",
					targetId: weakest.candidate.id,
					priority: 85
				});
			}
		}
	}
	if (summary.objectives.length > 0 && summary.overall >= 0.75 && summary.missingEvidence.length === 0) {
		add({
			id: stableId("rec", "exam", "ap-physics-1.full"),
			kind: "exam",
			title: "Take a full-length AP Physics 1 practice exam",
			reason: "Overall weighted mastery is at least 75% with evidence for every tracked objective.",
			evidence: `${summary.objectives.length} objectives measured; ${percent(summary.overall)} overall weighted mastery.`,
			targetId: "ap-physics-1.full",
			priority: 25
		});
	}
	const limit = context.limit === undefined ? 8 : Math.max(0, context.limit);
	return [...recommendations.values()].sort((left, right) => right.priority - left.priority || left.id.localeCompare(right.id)).slice(0, limit);
}
