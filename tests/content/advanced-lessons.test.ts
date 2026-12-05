import { describe, expect, it } from "vitest";
import type { Lesson, LessonBlock } from "../../src/content/types";
import { unit5Lessons } from "../../src/content/lessons/unit5";
import { unit6Lessons } from "../../src/content/lessons/unit6";
import { unit7Lessons } from "../../src/content/lessons/unit7";
import { unit8Lessons } from "../../src/content/lessons/unit8";
import { apPhysics1Objectives, apPhysics1Topics } from "../../src/curriculum";
const allLessons: readonly Lesson[] = [...unit5Lessons, ...unit6Lessons, ...unit7Lessons, ...unit8Lessons];
const expectedLessonIds = ["ap1.u5.l1", "ap1.u5.l2", "ap1.u5.l3", "ap1.u6.l1", "ap1.u6.l2", "ap1.u6.l3", "ap1.u7.l1", "ap1.u7.l2", "ap1.u7.l3", "ap1.u8.l1", "ap1.u8.l2", "ap1.u8.l3"];
const allowedSimulationIds = ["spin", "pendulum", "spring-oscillator", "fluid-column"];
const expectedTopics: Readonly<Record<string, readonly string[]>> = {
	"ap1.u5": ["ap1.u5.t1", "ap1.u5.t2", "ap1.u5.t3", "ap1.u5.t4", "ap1.u5.t5", "ap1.u5.t6"],
	"ap1.u6": ["ap1.u6.t1", "ap1.u6.t2", "ap1.u6.t3"],
	"ap1.u7": ["ap1.u7.t1", "ap1.u7.t2", "ap1.u7.t3", "ap1.u7.t4"],
	"ap1.u8": ["ap1.u8.t1", "ap1.u8.t2", "ap1.u8.t3", "ap1.u8.t4"]
};
function findEmptyStrings(value: unknown, path: string, found: string[]): void {
	if (typeof value === "string") {
		if (value.trim().length === 0) found.push(path);
		return;
	}
	if (Array.isArray(value)) {
		value.forEach((entry, index) => findEmptyStrings(entry, `${path}[${index}]`, found));
		return;
	}
	if (value !== null && typeof value === "object") {
		for (const [key, entry] of Object.entries(value)) findEmptyStrings(entry, `${path}.${key}`, found);
	}
}
function blocksOfKind<K extends LessonBlock["kind"]>(lesson: Lesson, kind: K): Extract<LessonBlock, { kind: K }>[] {
	return lesson.blocks.filter((block): block is Extract<LessonBlock, { kind: K }> => block.kind === kind);
}
describe("advanced textbook lessons, units 5-8", () => {
	it("provides exactly twelve lessons with the expected unique IDs", () => {
		expect(allLessons).toHaveLength(12);
		const ids = allLessons.map((lesson) => lesson.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect([...ids].sort()).toEqual([...expectedLessonIds].sort());
	});
	it("includes every required Lesson field on every lesson", () => {
		const fields = ["id", "unitId", "topicIds", "title", "summary", "readingMinutes", "objectiveIds", "blocks", "keyEquations", "misconceptions", "sources", "simulationIds", "practiceFamilyIds"] as const;
		for (const lesson of allLessons) {
			for (const field of fields) expect(lesson).toHaveProperty(field);
			expect(Array.isArray(lesson.topicIds)).toBe(true);
			expect(Array.isArray(lesson.objectiveIds)).toBe(true);
			expect(Array.isArray(lesson.blocks)).toBe(true);
			expect(Array.isArray(lesson.keyEquations)).toBe(true);
			expect(Array.isArray(lesson.misconceptions)).toBe(true);
			expect(Array.isArray(lesson.sources)).toBe(true);
			expect(Array.isArray(lesson.simulationIds)).toBe(true);
			expect(Array.isArray(lesson.practiceFamilyIds)).toBe(true);
			expect(typeof lesson.readingMinutes).toBe("number");
		}
	});
	it("uses eight to fourteen substantive blocks per lesson", () => {
		for (const lesson of allLessons) {
			expect(lesson.blocks.length).toBeGreaterThanOrEqual(8);
			expect(lesson.blocks.length).toBeLessThanOrEqual(14);
			expect(blocksOfKind(lesson, "paragraph").length).toBeGreaterThanOrEqual(2);
			expect(blocksOfKind(lesson, "definition").length).toBeGreaterThanOrEqual(1);
			expect(blocksOfKind(lesson, "equation").length).toBeGreaterThanOrEqual(1);
			expect(blocksOfKind(lesson, "example").length).toBeGreaterThanOrEqual(1);
			expect(blocksOfKind(lesson, "diagram").length).toBeGreaterThanOrEqual(1);
			expect(blocksOfKind(lesson, "practice").length).toBeGreaterThanOrEqual(1);
			expect(blocksOfKind(lesson, "callout").some((callout) => callout.tone === "warning")).toBe(true);
		}
	});
	it("uses valid topic and objective identifiers tied to the lesson unit", () => {
		const topicPattern = /^ap1\.u([5-8])\.t([1-6])$/;
		const objectivePattern = /^ap1\.u([5-8])\.t([1-6])\.o([1-3])$/;
		const allObjectiveIds: string[] = [];
		for (const lesson of allLessons) {
			expect(lesson.unitId).toMatch(/^ap1\.u[5-8]$/);
			expect(lesson.topicIds.length).toBeGreaterThanOrEqual(1);
			expect(new Set(lesson.topicIds).size).toBe(lesson.topicIds.length);
			expect(new Set(lesson.objectiveIds).size).toBe(lesson.objectiveIds.length);
			for (const topicId of lesson.topicIds) {
				expect(topicId).toMatch(topicPattern);
				expect(topicId.startsWith(`${lesson.unitId}.`)).toBe(true);
				const objectivesForTopic = lesson.objectiveIds.filter((objectiveId) => objectiveId.startsWith(`${topicId}.o`));
				expect(objectivesForTopic.length).toBeGreaterThanOrEqual(1);
			}
			for (const objectiveId of lesson.objectiveIds) {
				expect(objectiveId).toMatch(objectivePattern);
				expect(lesson.topicIds.some((topicId) => objectiveId.startsWith(`${topicId}.o`))).toBe(true);
			}
			allObjectiveIds.push(...lesson.objectiveIds);
		}
		expect(new Set(allObjectiveIds).size).toBe(allObjectiveIds.length);
	});
	it("contains a complete worked example with steps and a numeric answer in every lesson", () => {
		for (const lesson of allLessons) {
			const examples = blocksOfKind(lesson, "example");
			expect(examples.length).toBeGreaterThanOrEqual(1);
			for (const example of examples) {
				expect(example.title.trim().length).toBeGreaterThan(0);
				expect(example.problem.trim().length).toBeGreaterThan(30);
				expect(example.steps.length).toBeGreaterThanOrEqual(3);
				expect(example.answer).toMatch(/\d/);
				for (const step of example.steps) expect(step.text.trim().length).toBeGreaterThan(0);
			}
		}
	});
	it("contains a diagram, a practice reference, and an allowed simulation in every lesson", () => {
		for (const lesson of allLessons) {
			const diagrams = blocksOfKind(lesson, "diagram");
			expect(diagrams.length).toBeGreaterThanOrEqual(1);
			for (const diagram of diagrams) expect(diagram.spec.caption.trim().length).toBeGreaterThan(0);
			const practiceBlocks = blocksOfKind(lesson, "practice");
			expect(practiceBlocks.length).toBeGreaterThanOrEqual(1);
			for (const practice of practiceBlocks) {
				expect(practice.title.trim().length).toBeGreaterThan(0);
				expect(practice.familyIds).toEqual([]);
			}
			expect(lesson.practiceFamilyIds).toEqual([]);
			expect(lesson.simulationIds.length).toBeGreaterThanOrEqual(1);
			for (const simulationId of lesson.simulationIds) expect(allowedSimulationIds).toContain(simulationId);
			const simulationBlocks = blocksOfKind(lesson, "simulation");
			expect(simulationBlocks.length).toBeGreaterThanOrEqual(1);
			for (const block of simulationBlocks) {
				expect(allowedSimulationIds).toContain(block.simulationId);
				expect(lesson.simulationIds).toContain(block.simulationId);
			}
		}
	});
	it("contains no empty strings anywhere in the lesson data", () => {
		const emptyStrings: string[] = [];
		for (const lesson of allLessons) findEmptyStrings(lesson, lesson.id, emptyStrings);
		expect(emptyStrings).toEqual([]);
	});
	it("covers every unit 5-8 topic at least once and no unexpected topic", () => {
		const coveredTopics = new Set(allLessons.flatMap((lesson) => lesson.topicIds));
		const expectedTopicSet = new Set(Object.values(expectedTopics).flat());
		for (const topicIds of Object.values(expectedTopics)) {
			for (const topicId of topicIds) expect(coveredTopics.has(topicId)).toBe(true);
		}
		for (const topicId of coveredTopics) expect(expectedTopicSet.has(topicId)).toBe(true);
	});
	it("references only topic and objective IDs that exist in the curriculum", () => {
		const curriculumTopicIds = new Set(apPhysics1Topics.map((topic) => topic.id));
		const curriculumObjectiveIds = new Set(apPhysics1Objectives.map((objective) => objective.id));
		for (const lesson of allLessons) {
			for (const topicId of lesson.topicIds) expect(curriculumTopicIds.has(topicId)).toBe(true);
			for (const objectiveId of lesson.objectiveIds) expect(curriculumObjectiveIds.has(objectiveId)).toBe(true);
		}
	});
	it("supplies complete key equations, at least two misconceptions, and sources", () => {
		for (const lesson of allLessons) {
			expect(lesson.keyEquations.length).toBeGreaterThanOrEqual(3);
			for (const equation of lesson.keyEquations) {
				expect(equation.latex.trim().length).toBeGreaterThan(0);
				expect(equation.description.trim().length).toBeGreaterThan(0);
			}
			expect(lesson.misconceptions.length).toBeGreaterThanOrEqual(2);
			for (const misconception of lesson.misconceptions) {
				expect(misconception.statement.trim().length).toBeGreaterThan(0);
				expect(misconception.correction.trim().length).toBeGreaterThan(0);
			}
			expect(lesson.sources.length).toBeGreaterThanOrEqual(1);
			expect(lesson.readingMinutes).toBeGreaterThanOrEqual(5);
			expect(lesson.readingMinutes).toBeLessThanOrEqual(30);
		}
	});
});
