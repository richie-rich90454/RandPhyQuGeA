import { describe, expect, it } from "vitest";
import { computeCoverage, curriculum, equationById, equationIndex, equations, misconceptions, objectiveById, topicById, unitById } from "../../src/curriculum";
import { allLessons, lessonById, lessonsForTopic, lessonsForUnit } from "../../src/content";
const expectedUnitIds = ["ap1.u1", "ap1.u2", "ap1.u3", "ap1.u4", "ap1.u5", "ap1.u6", "ap1.u7", "ap1.u8"];
const allowedSimulations = new Set(["projectile", "incline", "spring-oscillator", "pendulum", "circular-motion", "spin", "fluid-column"]);
describe("AP Physics 1 curriculum coverage", () => {
	it("has eight units with the required identifiers and topics", () => {
		expect(curriculum.units).toHaveLength(8);
		expect(curriculum.units.map((unit) => unit.id)).toEqual(expectedUnitIds);
		for (const unitId of expectedUnitIds) {
			expect(unitById.has(unitId)).toBe(true);
		}
		for (const unit of curriculum.units) {
			expect(unit.topics.length).toBeGreaterThan(0);
			for (const topic of unit.topics) {
				expect(topic.unitId).toBe(unit.id);
				expect(topic.objectiveIds.length).toBeGreaterThanOrEqual(2);
				expect(topic.objectiveIds.length).toBeLessThanOrEqual(3);
				expect(topic.lessonIds.length).toBeGreaterThanOrEqual(1);
				expect(topic.equationIds.length).toBeGreaterThanOrEqual(1);
				expect(topic.code).toBe(`${unit.number}.${Number(topic.id.split(".t")[1])}`);
				expect(topic.summary.length).toBeGreaterThan(40);
				expect(topic.boundaries.length).toBeGreaterThanOrEqual(2);
			}
		}
	});
	it("gives every unit exactly three lesson slots", () => {
		for (const unit of curriculum.units) {
			const lessonIds = new Set(unit.topics.flatMap((topic) => topic.lessonIds));
			expect(lessonIds.size, `${unit.id} lesson slots`).toBe(3);
			for (const lessonId of lessonIds) {
				expect(lessonId).toMatch(new RegExp(`^${unit.id.replace(".", "\\.")}\\.l[1-3]$`));
			}
		}
		for (const unitId of expectedUnitIds.slice(0, 4)) {
			expect(lessonsForUnit(unitId), `${unitId} authored lessons`).toHaveLength(3);
		}
	});
	it("has no undefined curriculum references", () => {
		const objectiveIds = new Set<string>();
		for (const objective of curriculum.objectives) {
			expect(objectiveIds.has(objective.id), `duplicate objective ${objective.id}`).toBe(false);
			objectiveIds.add(objective.id);
			expect(topicById.has(objective.topicId), `objective ${objective.id} topic`).toBe(true);
			expect(objective.essentialKnowledge.length).toBeGreaterThanOrEqual(2);
			expect(objective.practices.length).toBeGreaterThanOrEqual(1);
			expect(objective.code.startsWith("AP1-"), `project-local code ${objective.code}`).toBe(true);
		}
		for (const topic of curriculum.units.flatMap((unit) => unit.topics)) {
			expect(new Set(topic.objectiveIds).size, `duplicate objectives in ${topic.id}`).toBe(topic.objectiveIds.length);
			for (const objectiveId of topic.objectiveIds) {
				expect(objectiveById.has(objectiveId), `${topic.id} objective ${objectiveId}`).toBe(true);
			}
			for (const lessonId of topic.lessonIds) {
				if (["ap1.u1", "ap1.u2", "ap1.u3", "ap1.u4"].includes(topic.unitId)) {
					expect(lessonById(lessonId), `${topic.id} lesson ${lessonId}`).toBeDefined();
				}
			}
			for (const equationId of topic.equationIds) {
				expect(equationIndex.has(equationId), `${topic.id} equation ${equationId}`).toBe(true);
			}
			for (const prerequisiteId of topic.prerequisites) {
				expect(topicById.has(prerequisiteId), `${topic.id} prerequisite ${prerequisiteId}`).toBe(true);
			}
			for (const conceptId of topic.conceptIds) {
				expect(conceptId).toMatch(/^concept\.[a-z0-9-]+\.[a-z0-9-]+$/);
			}
		}
		for (const equation of equationIndex.values()) {
			expect(equation.variables.length).toBeGreaterThanOrEqual(1);
			expect(equation.conditions.length).toBeGreaterThanOrEqual(1);
			for (const topicId of equation.topicIds) {
				expect(topicById.has(topicId), `${equation.id} topic ${topicId}`).toBe(true);
			}
		}
		for (const misconception of misconceptions) {
			expect(topicById.has(misconception.topicId), `${misconception.id} topic`).toBe(true);
		}
		expect(equationIndex.size, "duplicate equation ids").toBe(equations.length);
		expect(new Set(misconceptions.map((record) => record.id)).size, "duplicate misconception ids").toBe(misconceptions.length);
		expect(curriculum.source.retrieved).toBe("2026-12-04");
		expect(curriculum.source.effectiveYear).toContain("2024");
		expect(curriculum.source.notes).toContain("not official");
	});
	it("has valid lessons that reference real units, topics, objectives, and simulations", () => {
		const lessonIds = new Set<string>();
		for (const lesson of allLessons) {
			expect(lessonIds.has(lesson.id), `duplicate lesson ${lesson.id}`).toBe(false);
			lessonIds.add(lesson.id);
			expect(unitById.has(lesson.unitId), `${lesson.id} unit`).toBe(true);
			expect(lesson.topicIds.length).toBeGreaterThanOrEqual(1);
			expect(lesson.objectiveIds.length).toBeGreaterThanOrEqual(2);
			expect(lesson.objectiveIds.length).toBeLessThanOrEqual(5);
			expect(lesson.blocks.length).toBeGreaterThanOrEqual(8);
			expect(lesson.blocks.length).toBeLessThanOrEqual(14);
			expect(lesson.readingMinutes).toBeGreaterThan(0);
			expect(lesson.practiceFamilyIds).toEqual([]);
			for (const topicId of lesson.topicIds) {
				const topic = topicById.get(topicId);
				expect(topic, `${lesson.id} topic ${topicId}`).toBeDefined();
				expect(topic?.unitId, `${lesson.id} topic unit`).toBe(lesson.unitId);
				expect(topic?.lessonIds.includes(lesson.id), `${lesson.id} listed by ${topicId}`).toBe(true);
			}
			for (const objectiveId of lesson.objectiveIds) {
				const objective = objectiveById.get(objectiveId);
				expect(objective, `${lesson.id} objective ${objectiveId}`).toBeDefined();
				expect(lesson.topicIds.includes(objective?.topicId ?? ""), `${lesson.id} objective topic`).toBe(true);
			}
			for (const simulationId of lesson.simulationIds) {
				expect(allowedSimulations.has(simulationId), `${lesson.id} simulation ${simulationId}`).toBe(true);
				expect(lesson.blocks.some((block) => block.kind === "simulation" && block.simulationId === simulationId), `${lesson.id} simulation block`).toBe(true);
			}
			for (const block of lesson.blocks) {
				if (block.kind === "simulation") {
					expect(lesson.simulationIds.includes(block.simulationId), `${lesson.id} simulation list ${block.simulationId}`).toBe(true);
				}
			}
			expect(lesson.sources.length).toBeGreaterThanOrEqual(1);
		}
		for (const unitId of expectedUnitIds.slice(0, 4)) {
			for (const topic of unitById.get(unitId)?.topics ?? []) {
				expect(lessonsForTopic(topic.id).length, `${topic.id} authored lesson`).toBeGreaterThanOrEqual(1);
			}
		}
	});
	it("reports coverage counts and remaining gaps", () => {
		const coverage = computeCoverage(allLessons);
		expect(coverage).toHaveLength(curriculum.units.flatMap((unit) => unit.topics).length);
		for (const row of coverage) {
			expect(row.objectiveCount).toBeGreaterThanOrEqual(2);
			if (expectedUnitIds.includes(row.unitId)) {
				expect(row.lessonCount, `${row.topicId} lesson count`).toBeGreaterThanOrEqual(1);
			}
		}
		const unitSummary = curriculum.units.map((unit) => `${unit.id}: ${unit.topics.length} topics, ${new Set(unit.topics.flatMap((topic) => topic.lessonIds)).size} lesson slots, ${unit.topics.reduce((sum, topic) => sum + topic.objectiveIds.length, 0)} objectives`);
		const gapCount = coverage.reduce((sum, row) => sum + row.gaps.length, 0);
		console.log(`Curriculum: ${curriculum.units.length} units, ${coverage.length} topics, ${curriculum.objectives.length} objectives, ${allLessons.length} authored lessons, ${equationIndex.size} equations, ${misconceptions.length} misconceptions.`);
		console.log(unitSummary.join("\n"));
		console.log(`Coverage rows: ${coverage.length}; gaps reported: ${gapCount}.`);
	});
});
