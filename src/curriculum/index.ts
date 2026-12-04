import type { CurriculumCoverageRow, CurriculumTopic, CurriculumUnit, EquationDefinition, LearningObjective, MisconceptionRecord } from "./types";
import type { Lesson } from "../content/types";
import { apPhysics1, apPhysics1Objectives, apPhysics1Topics, apPhysics1Units } from "./ap-physics-1";
import { equationById, equationIndex, equations } from "./equations";
import { misconceptions } from "./misconceptions";
export { apPhysics1, apPhysics1Objectives, apPhysics1Topics, apPhysics1Units } from "./ap-physics-1";
export { equationById, equationIndex, equations } from "./equations";
export { misconceptions } from "./misconceptions";
export const curriculum = apPhysics1;
export const objectiveById: ReadonlyMap<string, LearningObjective> = new Map(apPhysics1Objectives.map((objective) => [objective.id, objective]));
export const topicById: ReadonlyMap<string, CurriculumTopic> = new Map(apPhysics1Topics.map((topic) => [topic.id, topic]));
export const unitById: ReadonlyMap<string, CurriculumUnit> = new Map(apPhysics1Units.map((unit) => [unit.id, unit]));
export const misconceptionById: ReadonlyMap<string, MisconceptionRecord> = new Map(misconceptions.map((record) => [record.id, record]));
export function getObjective(id: string): LearningObjective | undefined {
	return objectiveById.get(id);
}
export function getTopic(id: string): CurriculumTopic | undefined {
	return topicById.get(id);
}
export function getUnit(id: string): CurriculumUnit | undefined {
	return unitById.get(id);
}
export function getEquation(id: string): EquationDefinition | undefined {
	return equationIndex.get(id);
}
export function getMisconception(id: string): MisconceptionRecord | undefined {
	return misconceptionById.get(id);
}
export function objectivesForTopic(topicId: string): readonly LearningObjective[] {
	const topic = topicById.get(topicId);
	return topic ? topic.objectiveIds.flatMap((id) => {
		const objective = objectiveById.get(id);
		return objective ? [objective] : [];
	}) : [];
}
export function equationsForTopic(topicId: string): readonly EquationDefinition[] {
	return equations.filter((equation) => equation.topicIds.includes(topicId));
}
export function misconceptionsForTopic(topicId: string): readonly MisconceptionRecord[] {
	return misconceptions.filter((record) => record.topicId === topicId);
}
export interface CoverageLessonInput {
	readonly id: string;
	readonly unitId: string;
	readonly topicIds: readonly string[];
	readonly objectiveIds: readonly string[];
	readonly simulationIds: readonly string[];
	readonly practiceFamilyIds: readonly string[];
}
export interface CoverageFamilyInput {
	readonly id: string;
	readonly topicIds: readonly string[];
}
export function computeCoverage(lessons: readonly CoverageLessonInput[], families: readonly CoverageFamilyInput[] = []): readonly CurriculumCoverageRow[] {
	return apPhysics1Units.flatMap((unit) => unit.topics.map((topic) => {
		const topicLessons = lessons.filter((lesson) => lesson.topicIds.includes(topic.id));
		const topicFamilies = families.filter((family) => family.topicIds.includes(topic.id));
		const simulationIds = new Set(topicLessons.flatMap((lesson) => lesson.simulationIds));
		const lessonObjectiveIds = new Set(topicLessons.flatMap((lesson) => lesson.objectiveIds));
		const gaps: string[] = [];
		if (topic.objectiveIds.length < 2) {
			gaps.push("fewer than two objectives");
		}
		if (topicLessons.length === 0) {
			gaps.push("no lesson in the current build");
		}
		const unnamedObjectives = topic.objectiveIds.filter((id) => !lessonObjectiveIds.has(id));
		if (topicLessons.length > 0 && unnamedObjectives.length > 0) {
			gaps.push(`objectives not named in lesson headers: ${unnamedObjectives.join(", ")}`);
		}
		if (topic.equationIds.length === 0) {
			gaps.push("no equation mapping");
		}
		if (families.length > 0 && topicFamilies.length === 0) {
			gaps.push("no question family");
		}
		return {
			unitId: unit.id,
			topicId: topic.id,
			objectiveCount: topic.objectiveIds.length,
			lessonCount: topicLessons.length,
			questionFamilyCount: topicFamilies.length,
			experimentCount: 0,
			simulationCount: simulationIds.size,
			gaps,
		};
	}));
}
export function coverageLessons(lessons: readonly Lesson[]): readonly CoverageLessonInput[] {
	return lessons;
}
export * from "./graph";
