import { describe, expect, it } from "vitest";
import { allFamilies, contentVersion, findFamily, generateQuestion, generateQuestions, listFamilies, validateQuestion } from "../../src/generation/api";
import type { GeneratedQuestion } from "../../src/generation/types";
import { gradeQuestion } from "../../src/grading";
describe("question generation", () => {
	it("provides at least twenty families across all eight units", () => {
		const families = allFamilies();
		expect(families.length).toBeGreaterThanOrEqual(20);
		expect(contentVersion).toMatch(/^\d{4}\.\d{1,2}\.\d{1,2}$/);
		for (let unit = 1; unit <= 8; unit++) {
			const unitId = `ap1.u${unit}`;
			expect(listFamilies({ unitIds: [unitId] }).length).toBeGreaterThanOrEqual(2);
		}
	});
	it("finds families by id and filters them deterministically", () => {
		const family = allFamilies()[0]!;
		expect(findFamily(family.id)?.id).toBe(family.id);
		expect(findFamily("does.not.exist")).toBeUndefined();
		const momentum = listFamilies({ unitIds: ["ap1.u4"] });
		expect(momentum.length).toBeGreaterThanOrEqual(2);
		expect(momentum.every((entry) => entry.unitIds.includes("ap1.u4"))).toBe(true);
		const symbolic = listFamilies({ formats: ["symbolic"] });
		expect(symbolic.length).toBeGreaterThan(0);
		expect(symbolic.every((entry) => entry.formats.includes("symbolic"))).toBe(true);
	});
	it("reproduces the same question for the same family, seed, and difficulty", () => {
		for (const family of allFamilies()) {
			const first = generateQuestion({ familyId: family.id, seed: "reproducibility-seed", difficulty: 0.55 });
			const second = generateQuestion({ familyId: family.id, seed: "reproducibility-seed", difficulty: 0.55 });
			expect(second).toEqual(first);
		}
	});
	it("generates 200 valid questions covering every family", () => {
		const request = { seed: "coverage-2026", difficulty: 0.6, count: 200 };
		const questions = generateQuestions(request);
		expect(questions).toHaveLength(200);
		expect(new Set(questions.map((entry) => entry.familyId)).size).toBe(allFamilies().length);
		expect(new Set(questions.map((entry) => entry.id)).size).toBe(questions.length);
		for (const question of questions) {
			const audit = validateQuestion(question);
			expect(audit.passed, `${question.id}: ${audit.issues.map((entry) => entry.code).join(", ")}`).toBe(true);
			expect(question.prompt.length).toBeGreaterThan(20);
			expect(question.hints.length).toBeGreaterThanOrEqual(2);
			expect(question.solution.steps.length).toBeGreaterThanOrEqual(2);
			expect(question.solution.verification.length).toBeGreaterThan(10);
			expect(question.objectiveIds.length).toBeGreaterThan(0);
			expect(question.topicIds.length).toBeGreaterThan(0);
			expect(question.provenance.seed).toBeTruthy();
			if (question.answer.type === "numeric") {
				expect(Number.isFinite(question.answer.value)).toBe(true);
				expect(question.answer.unit.length).toBeGreaterThan(0);
			}
			if (question.answer.type === "choice") {
				expect(question.choices?.length).toBe(4);
				expect(question.answer.correctIds.length).toBeGreaterThan(0);
			}
			if (question.answer.type === "symbolic") {
				expect(question.answer.expression.length).toBeGreaterThan(0);
				expect(question.answer.variables.length).toBeGreaterThan(0);
			}
		}
	});
	it("reproduces a full generation request exactly", () => {
		const request = { seed: "batch-reproducibility", difficulty: 0.4, count: 40, unitIds: ["ap1.u1", "ap1.u4"] };
		expect(generateQuestions(request)).toEqual(generateQuestions(request));
	});
	it("cycles families deterministically and avoids duplicate family-seed combinations", () => {
		const families = allFamilies();
		const questions = generateQuestions({ seed: "cycle-seed", difficulty: 0.5, count: families.length * 2 });
		const familyCounts = new Map<string, number>();
		for (const question of questions) familyCounts.set(question.familyId, (familyCounts.get(question.familyId) ?? 0) + 1);
		expect(familyCounts.size).toBe(families.length);
		expect([...familyCounts.values()].every((count) => count === 2)).toBe(true);
		const combinations = new Set(questions.map((entry) => `${entry.familyId}::${entry.provenance.seed}`));
		expect(combinations.size).toBe(questions.length);
	});
	it("produces structurally diverse prompts and answers over seeds", () => {
		for (const family of allFamilies()) {
			const prompts = new Set<string>();
			const answers = new Set<string>();
			for (let index = 0; index < 12; index++) {
				const question = generateQuestion({ familyId: family.id, seed: `diversity-${index}`, difficulty: 0.5 });
				prompts.add(question.prompt);
				answers.add(JSON.stringify(question.answer.type === "choice" ? question.answer.correctIds : question.answer));
			}
			expect(prompts.size, `${family.id} prompt diversity`).toBeGreaterThanOrEqual(3);
			expect(answers.size, `${family.id} answer diversity`).toBeGreaterThanOrEqual(3);
		}
	});
	it("grades the stored answer of every generated question as correct", () => {
		const questions = generateQuestions({ seed: "self-grading", difficulty: 0.5, count: 200 });
		for (const question of questions) {
			if (question.answer.type === "numeric") {
				const outcome = gradeQuestion(question, { kind: "numeric", text: `${question.answer.value} ${question.answer.unit}` });
				expect(outcome.status, question.id).toBe("correct");
			} else if (question.answer.type === "symbolic") {
				const outcome = gradeQuestion(question, { kind: "symbolic", text: question.answer.expression });
				expect(outcome.status, question.id).toBe("correct");
			} else if (question.answer.type === "choice") {
				const outcome = gradeQuestion(question, { kind: "choice", selectedIds: question.answer.correctIds });
				expect(outcome.status, question.id).toBe("correct");
			}
		}
	});
	it("survives a broad seed and difficulty sweep without physical impossibilities", () => {
		for (const family of allFamilies()) {
			for (const difficulty of [0.2, 0.5, 0.8]) {
				for (let index = 0; index < 20; index++) {
					const question = generateQuestion({ familyId: family.id, seed: `sweep-${difficulty}-${index}`, difficulty });
					const audit = validateQuestion(question);
					expect(audit.passed, `${family.id} ${difficulty} ${index}: ${audit.issues.map((entry) => entry.code).join(", ")}`).toBe(true);
					if (question.answer.type === "numeric") expect(Number.isFinite(question.answer.value)).toBe(true);
				}
			}
		}
	});
	it("rejects unknown families and empty filter matches", () => {
		expect(() => generateQuestion({ familyId: "nope", seed: "abc", difficulty: 0.5 })).toThrow(/Unknown question family/);
		expect(() => generateQuestions({ seed: "abc", difficulty: 0.5, count: 5, unitIds: ["ap1.u99"] })).toThrow(/No question families/);
		expect(() => generateQuestions({ seed: "abc", difficulty: 0.5, count: 201 })).toThrow(/bounded at 200/);
	});
	it("detects a corrupted numeric answer", () => {
		const original = generateQuestion({ familyId: "ap1.u1.constant-acceleration", seed: "corrupt-check", difficulty: 0.5 });
		const corrupt: GeneratedQuestion = { ...original, answer: original.answer.type === "numeric" ? { ...original.answer, value: Number.NaN } : original.answer };
		const audit = validateQuestion(corrupt);
		expect(audit.passed).toBe(false);
	});
});
