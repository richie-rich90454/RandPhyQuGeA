import { describe, expect, it } from "vitest";
import { apPhysics1Objectives, apPhysics1Topics, apPhysics1Units } from "../../src/curriculum";
import { allFamilies, generateQuestion, generateQuestions, listFamilies, validateQuestion } from "../../src/generation/api";
import { coverageFamilies } from "../../src/generation/families/coverage";
import { freeResponseFamilies } from "../../src/generation/families/free-response";
import { multiSelectFamilies } from "../../src/generation/families/multi-select";
import type { FreeResponsePart, GeneratedQuestion } from "../../src/generation/types";
import { gradeQuestion } from "../../src/grading";
function partSubmission(part: FreeResponsePart): string {
	if (part.answer.type === "numeric") return `${part.answer.value} ${part.answer.unit}`;
	if (part.answer.type === "symbolic") return part.answer.expression;
	if (part.answer.type === "qualitative") return part.answer.exemplar;
	return part.answer.correctIds.join(" ");
}
function gradeParts(question: GeneratedQuestion): void {
	const answer = question.answer;
	if (answer.type !== "free-response") throw new Error("Expected a free-response answer.");
	const parts = Object.fromEntries(answer.parts.map((part) => [part.id, partSubmission(part)]));
	const outcome = gradeQuestion(question, { kind: "free-response", parts });
	const hasQualitative = answer.parts.some((part) => part.answer.type === "qualitative");
	expect(outcome.status, question.id).toBe(hasQualitative ? "partially-correct" : "correct");
	expect(outcome.parts, question.id).toHaveLength(answer.parts.length);
	for (const part of answer.parts) {
		const grade = outcome.parts.find((entry) => entry.partId === part.id);
		expect(grade, `${question.id} part ${part.id}`).toBeDefined();
		if (part.answer.type === "qualitative") {
			expect(grade?.status, `${question.id} part ${part.id}`).toBe("undetermined");
			expect(grade?.score, `${question.id} part ${part.id}`).toBe(0);
		} else {
			expect(grade?.status, `${question.id} part ${part.id}`).toBe("correct");
			expect(grade?.score, `${question.id} part ${part.id}`).toBe(part.points);
		}
	}
}
describe("expanded generation coverage", () => {
	it("covers all 40 AP Physics 1 topics and at least two families per unit", () => {
		const families = allFamilies();
		expect(apPhysics1Topics).toHaveLength(40);
		const topicIds = new Set(apPhysics1Topics.map((topic) => topic.id));
		const objectiveIds = new Set(apPhysics1Objectives.map((objective) => objective.id));
		for (const family of families) {
			for (const topicId of family.topicIds) expect(topicIds.has(topicId), `${family.id} topic ${topicId}`).toBe(true);
			for (const objectiveId of family.objectiveIds) expect(objectiveIds.has(objectiveId), `${family.id} objective ${objectiveId}`).toBe(true);
		}
		for (const topic of apPhysics1Topics) {
			const matching = families.filter((family) => family.topicIds.includes(topic.id));
			expect(matching.length, topic.id).toBeGreaterThanOrEqual(1);
		}
		for (const unit of apPhysics1Units) {
			expect(listFamilies({ unitIds: [unit.id] }).length, unit.id).toBeGreaterThanOrEqual(2);
		}
	});
	it("lists multi-select and free-response families", () => {
		expect(listFamilies({ formats: ["multi-select"] }).length).toBeGreaterThanOrEqual(3);
		expect(listFamilies({ formats: ["free-response"] }).length).toBeGreaterThanOrEqual(4);
	});
	it("generates and validates 100 multi-select questions", () => {
		const questions = generateQuestions({ seed: "multi-select-sweep", difficulty: 0.55, formats: ["multi-select"], count: 100 });
		expect(questions).toHaveLength(100);
		for (const question of questions) {
			const audit = validateQuestion(question);
			expect(audit.passed, `${question.id}: ${audit.issues.map((entry) => entry.code).join(", ")}`).toBe(true);
			expect(question.format).toBe("multi-select");
			expect(question.choices?.length).toBe(4);
			expect(question.answer.type).toBe("choice");
			if (question.answer.type === "choice") {
				expect(question.answer.correctIds.length).toBeGreaterThanOrEqual(2);
				expect(question.answer.correctIds.length).toBeLessThanOrEqual(3);
			}
		}
	});
	it("generates and validates 100 free-response questions", () => {
		const questions = generateQuestions({ seed: "free-response-sweep", difficulty: 0.55, formats: ["free-response"], count: 100 });
		expect(questions).toHaveLength(100);
		for (const question of questions) {
			const audit = validateQuestion(question);
			expect(audit.passed, `${question.id}: ${audit.issues.map((entry) => entry.code).join(", ")}`).toBe(true);
			expect(question.format).toBe("free-response");
			expect(question.answer.type).toBe("free-response");
			if (question.answer.type === "free-response") {
				expect(question.answer.parts.length).toBeGreaterThanOrEqual(2);
				expect(question.answer.parts.every((part) => part.points > 0)).toBe(true);
			}
		}
	});
	it("grades every free-response part from its stored answer", () => {
		for (const family of freeResponseFamilies) {
			const question = generateQuestion({ familyId: family.id, seed: "free-response-self-grade", difficulty: 0.55 });
			const audit = validateQuestion(question);
			expect(audit.passed, `${question.id}: ${audit.issues.map((entry) => entry.code).join(", ")}`).toBe(true);
			expect(question.answer.type).toBe("free-response");
			if (question.answer.type === "free-response") {
				expect(question.answer.parts.length).toBeGreaterThanOrEqual(2);
				for (const part of question.answer.parts) {
					expect(part.points).toBeGreaterThan(0);
					expect(part.rubric.length).toBeGreaterThan(0);
				}
			}
			gradeParts(question);
		}
	});
	it("supports a four-question free-response exam with distinct families", () => {
		const questions = generateQuestions({ seed: "full-exam-frq", difficulty: 0.6, formats: ["free-response"], count: 8 });
		expect(questions).toHaveLength(8);
		expect(new Set(questions.map((question) => question.familyId)).size).toBeGreaterThanOrEqual(4);
		for (const question of questions) {
			const audit = validateQuestion(question);
			expect(audit.passed, `${question.id}: ${audit.issues.map((entry) => entry.code).join(", ")}`).toBe(true);
		}
	});
	it("is deterministic for every new family", () => {
		for (const family of [...coverageFamilies, ...multiSelectFamilies, ...freeResponseFamilies]) {
			expect(family.id.startsWith("ap1.u"), family.id).toBe(true);
			const first = generateQuestion({ familyId: family.id, seed: "expanded-determinism", difficulty: 0.55 });
			const second = generateQuestion({ familyId: family.id, seed: "expanded-determinism", difficulty: 0.55 });
			expect(second).toEqual(first);
		}
	});
});
