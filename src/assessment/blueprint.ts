import { stableId } from "../core/ids";
import { listFamilies } from "../generation/api";
import type { ExamBlueprint, ExamSectionBlueprint } from "./types";

export const AP_PHYSICS_1_CURRICULUM_ID = "ap-physics-1";
export const AP_PHYSICS_1_FULL_BLUEPRINT_ID = "ap-physics-1.full";
export const AP_PHYSICS_1_REFERENCE_ID = "ap-physics-1.reference";
export const AP_PHYSICS_1_SCORING_NOTE =
	"The multiple-choice section and the free-response section are each worth 50% of the total score. Free-response responses are scored with the question rubric and may require self or teacher review.";

export interface FullExamBlueprintOptions {
	readonly unitIds?: readonly string[];
	readonly familyIds?: readonly string[];
}

export function createFullExamBlueprint(options: FullExamBlueprintOptions = {}): ExamBlueprint {
	const sections: readonly ExamSectionBlueprint[] = [
		{
			id: "mcq",
			title: "Section I: Multiple Choice",
			kind: "multiple-choice",
			questionCount: 42,
			durationMinutes: 85,
			pointsPerQuestion: 1,
			familyIds: options.familyIds,
			unitIds: options.unitIds
		},
		{
			id: "frq",
			title: "Section II: Free Response",
			kind: "free-response",
			questionCount: 4,
			durationMinutes: 95,
			pointsPerQuestion: 10.5,
			familyIds: options.familyIds,
			unitIds: options.unitIds
		}
	];
	return finalize({
		id: AP_PHYSICS_1_FULL_BLUEPRINT_ID,
		title: "AP Physics 1 Full-Length Practice Exam",
		description:
			"Full-length practice blueprint matching the current AP Physics 1 examination structure: 42 multiple-choice questions in 85 minutes and 4 free-response questions in 95 minutes, with the two sections equally weighted. This is an independent practice environment, not a College Board product.",
		kind: "full",
		curriculumId: AP_PHYSICS_1_CURRICULUM_ID,
		sections,
		calculatorAllowed: true,
		referenceSheetIds: [AP_PHYSICS_1_REFERENCE_ID],
		scoringNote: AP_PHYSICS_1_SCORING_NOTE
	});
}

export interface TopicBlueprintOptions {
	readonly unitId: string;
	readonly title?: string;
	readonly familyIds?: readonly string[];
	readonly questionCount?: number;
	readonly durationMinutes?: number;
	readonly freeResponseCount?: number;
	readonly freeResponseMinutes?: number;
}

export function createTopicBlueprint(options: TopicBlueprintOptions): ExamBlueprint {
	const questionCount = options.questionCount ?? 10;
	const durationMinutes = options.durationMinutes ?? 20;
	const freeResponseCount = options.freeResponseCount ?? 1;
	const freeResponseMinutes = options.freeResponseMinutes ?? 25;
	const formats = new Set(listFamilies({ unitIds: [options.unitId] }).flatMap((family) => family.formats));
	const hasKnownFamilies = formats.size > 0;
	const hasChoice = !hasKnownFamilies || formats.has("multiple-choice") || formats.has("multi-select");
	const hasFreeResponse = !hasKnownFamilies || formats.has("free-response");
	const sections: readonly ExamSectionBlueprint[] = [
		{
			id: hasChoice ? "mcq" : "calc",
			title: hasChoice ? "Multiple Choice" : "Calculations",
			kind: hasChoice ? "multiple-choice" : "calculation",
			questionCount,
			durationMinutes,
			pointsPerQuestion: 1,
			familyIds: options.familyIds,
			unitIds: [options.unitId]
		},
		...(hasFreeResponse
			? [
					{
						id: "frq",
						title: "Free Response",
						kind: "free-response" as const,
						questionCount: freeResponseCount,
						durationMinutes: freeResponseMinutes,
						pointsPerQuestion: 10.5,
						familyIds: options.familyIds,
						unitIds: [options.unitId]
					}
				]
			: [])
	];
	return finalize({
		id: stableId("ap-physics-1.topic", options.unitId),
		title: options.title ?? `AP Physics 1 Topic Practice: ${options.unitId}`,
		description:
			"Topic-focused practice blueprint. It uses AP Physics 1 question families and formats but is not a full-length or officially timed examination.",
		kind: "topic",
		curriculumId: AP_PHYSICS_1_CURRICULUM_ID,
		sections,
		calculatorAllowed: true,
		referenceSheetIds: [AP_PHYSICS_1_REFERENCE_ID],
		scoringNote: "Practice set: each section contributes its configured points. Free-response responses use the question rubric."
	});
}

export interface MixedBlueprintOptions {
	readonly unitIds?: readonly string[];
	readonly familyIds?: readonly string[];
	readonly questionCount?: number;
	readonly durationMinutes?: number;
	readonly freeResponseCount?: number;
	readonly freeResponseMinutes?: number;
}

export function createMixedBlueprint(options: MixedBlueprintOptions = {}): ExamBlueprint {
	const questionCount = options.questionCount ?? 20;
	const durationMinutes = options.durationMinutes ?? 40;
	const freeResponseCount = options.freeResponseCount ?? 2;
	const freeResponseMinutes = options.freeResponseMinutes ?? 50;
	const sections: readonly ExamSectionBlueprint[] = [
		{
			id: "mcq",
			title: "Mixed Multiple Choice",
			kind: "multiple-choice",
			questionCount,
			durationMinutes,
			pointsPerQuestion: 1,
			familyIds: options.familyIds,
			unitIds: options.unitIds
		},
		{
			id: "frq",
			title: "Mixed Free Response",
			kind: "free-response",
			questionCount: freeResponseCount,
			durationMinutes: freeResponseMinutes,
			pointsPerQuestion: 10.5,
			familyIds: options.familyIds,
			unitIds: options.unitIds
		}
	];
	const id = options.unitIds && options.unitIds.length > 0 ? stableId("ap-physics-1.mixed", ...options.unitIds) : "ap-physics-1.mixed";
	return finalize({
		id,
		title: "AP Physics 1 Mixed Practice Exam",
		description:
			"Mixed-topic practice blueprint combining multiple-choice and free-response tasks. It is not a reproduction of a released College Board examination.",
		kind: "mixed",
		curriculumId: AP_PHYSICS_1_CURRICULUM_ID,
		sections,
		calculatorAllowed: true,
		referenceSheetIds: [AP_PHYSICS_1_REFERENCE_ID],
		scoringNote: "Practice set: each section contributes its configured points. Free-response responses use the question rubric."
	});
}

export interface CustomBlueprintInput {
	readonly id: string;
	readonly title: string;
	readonly description?: string;
	readonly sections: readonly ExamSectionBlueprint[];
	readonly calculatorAllowed?: boolean;
	readonly referenceSheetIds?: readonly string[];
	readonly scoringNote?: string;
	readonly untimed?: boolean;
}

export function createCustomBlueprint(input: CustomBlueprintInput): ExamBlueprint {
	return finalize({
		id: input.id,
		title: input.title,
		description: input.description ?? "Custom practice examination blueprint.",
		kind: "custom",
		curriculumId: AP_PHYSICS_1_CURRICULUM_ID,
		sections: input.sections,
		calculatorAllowed: input.calculatorAllowed ?? true,
		referenceSheetIds: input.referenceSheetIds ?? [AP_PHYSICS_1_REFERENCE_ID],
		scoringNote: input.scoringNote ?? "Custom scoring: each section contributes its configured points. Free-response responses use the question rubric.",
		untimed: input.untimed
	});
}

interface BlueprintFields {
	readonly id: string;
	readonly title: string;
	readonly description: string;
	readonly kind: ExamBlueprint["kind"];
	readonly curriculumId: string;
	readonly sections: readonly ExamSectionBlueprint[];
	readonly calculatorAllowed: boolean;
	readonly referenceSheetIds: readonly string[];
	readonly scoringNote: string;
	readonly untimed?: boolean;
}

function finalize(fields: BlueprintFields): ExamBlueprint {
	const totalMinutes = fields.sections.reduce((total, section) => total + section.durationMinutes, 0);
	const totalPoints = fields.sections.reduce((total, section) => total + section.questionCount * section.pointsPerQuestion, 0);
	return { ...fields, totalMinutes, totalPoints };
}
