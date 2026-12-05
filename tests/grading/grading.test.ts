import { describe, expect, it } from "vitest";
import { gradeQuestion } from "../../src/grading";
import type { AnswerSpec, GeneratedQuestion, QuestionChoice, QuestionFormat } from "../../src/generation/types";
function makeQuestion(answer: AnswerSpec, format: QuestionFormat, choices?: readonly QuestionChoice[]): GeneratedQuestion {
	return {
		id: "test-question",
		familyId: "test.family",
		title: "Test question",
		prompt: "A test prompt.",
		format,
		choices,
		answer,
		hints: ["First hint.", "Second hint."],
		solution: {
			steps: [
				{ id: "one", title: "Step one", explanation: "Do the first step." },
				{ id: "two", title: "Step two", explanation: "Do the second step." }
			],
			finalAnswer: "Answer",
			alternatives: [],
			misconceptions: [],
			verification: "Check the answer."
		},
		rubric: [{ id: "answer", description: "Correct final answer.", points: 1 }],
		difficulty: 0.5,
		unitIds: ["ap1.u1"],
		topicIds: ["ap1.u1.t1"],
		objectiveIds: ["ap1.u1.t1.o1"],
		conceptIds: ["concept.test"],
		tags: ["test"],
		provenance: {
			generator: "test.family",
			familyVersion: "1.0.0",
			contentVersion: "2026.12.1",
			seed: "test-seed",
			createdAt: "2026-12-04T00:00:00.000Z",
			modelKind: "energy-system",
			parameters: {},
			validation: ["test"]
		}
	};
}
const numericAnswer: AnswerSpec = { type: "numeric", value: 18, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 };
describe("grading", () => {
	it("grades a correct numeric answer with a unit", () => {
		const question = makeQuestion(numericAnswer, "numeric");
		const outcome = gradeQuestion(question, { kind: "numeric", text: "18 m/s" });
		expect(outcome.status).toBe("correct");
		expect(outcome.score).toBe(1);
		expect(outcome.correctAnswer).toContain("18");
	});
	it("accepts a numerically equivalent answer in a different compatible unit", () => {
		const question = makeQuestion(numericAnswer, "numeric");
		const outcome = gradeQuestion(question, { kind: "numeric", text: "64.8 km/h" });
		expect(outcome.status).toBe("correct");
	});
	it("rejects a dimensionally incompatible unit", () => {
		const question = makeQuestion(numericAnswer, "numeric");
		const outcome = gradeQuestion(question, { kind: "numeric", text: "18 kg" });
		expect(outcome.status).toBe("incorrect");
		expect(outcome.issues.some((entry) => entry.category === "dimension")).toBe(true);
	});
	it("gives significant-figure feedback without failing a correct value", () => {
		const question = makeQuestion({ type: "numeric", value: 9.8, unit: "m/s^2", toleranceRelative: 0.02, sigFigs: 3 }, "numeric");
		const outcome = gradeQuestion(question, { kind: "numeric", text: "9.8 m/s^2" });
		expect(outcome.status).toBe("correct");
		expect(outcome.issues.some((entry) => entry.category === "significant-figures")).toBe(true);
	});
	it("requires a unit by default", () => {
		const question = makeQuestion(numericAnswer, "numeric");
		const outcome = gradeQuestion(question, { kind: "numeric", text: "18" });
		expect(outcome.status).toBe("incorrect");
		expect(outcome.issues.some((entry) => entry.code === "UNIT_MISSING")).toBe(true);
	});
	it("accepts an equivalent symbolic expression", () => {
		const question = makeQuestion({ type: "symbolic", expression: "2*m*g", variables: ["m", "g"], latex: "2mg" }, "symbolic");
		const outcome = gradeQuestion(question, { kind: "symbolic", text: "m*g*2" });
		expect(outcome.status).toBe("correct");
		expect(outcome.score).toBe(1);
	});
	it("rejects an incorrect symbolic expression", () => {
		const question = makeQuestion({ type: "symbolic", expression: "2*m*g", variables: ["m", "g"], latex: "2mg" }, "symbolic");
		const outcome = gradeQuestion(question, { kind: "symbolic", text: "m*g" });
		expect(outcome.status).toBe("incorrect");
		expect(outcome.issues.some((entry) => entry.category === "mathematical")).toBe(true);
	});
	it("does not silently accept an unproven symbolic answer", () => {
		const question = makeQuestion({ type: "symbolic", expression: "sin(theta)", variables: ["theta"], latex: "\\sin\\theta" }, "symbolic");
		const outcome = gradeQuestion(question, { kind: "symbolic", text: "tan(theta)*cos(theta)" });
		expect(outcome.status).toBe("undetermined");
		expect(outcome.score).toBe(0);
		expect(outcome.feedback.join(" ")).toMatch(/could not be proven|not accepted/i);
	});
	it("grades a multiple-choice answer", () => {
		const choices: QuestionChoice[] = [
			{ id: "a", content: "Option A", rationale: "A is wrong." },
			{ id: "b", content: "Option B", rationale: "B is correct." },
			{ id: "c", content: "Option C", rationale: "C is wrong." },
			{ id: "d", content: "Option D", rationale: "D is wrong." }
		];
		const question = makeQuestion({ type: "choice", correctIds: ["b"] }, "multiple-choice", choices);
		const correct = gradeQuestion(question, { kind: "choice", selectedIds: ["b"] });
		expect(correct.status).toBe("correct");
		expect(correct.correctAnswer).toBe("Option B");
		const wrong = gradeQuestion(question, { kind: "choice", selectedIds: ["c"] });
		expect(wrong.status).toBe("incorrect");
	});
	it("requires the exact set on multi-select questions", () => {
		const choices: QuestionChoice[] = [
			{ id: "a", content: "Option A", rationale: "A is correct." },
			{ id: "b", content: "Option B", rationale: "B is wrong." },
			{ id: "c", content: "Option C", rationale: "C is correct." },
			{ id: "d", content: "Option D", rationale: "D is wrong." }
		];
		const question = makeQuestion({ type: "choice", correctIds: ["a", "c"] }, "multi-select", choices);
		const partial = gradeQuestion(question, { kind: "choice", selectedIds: ["a"] });
		expect(partial.status).toBe("incorrect");
		expect(partial.score).toBe(0);
		const extra = gradeQuestion(question, { kind: "choice", selectedIds: ["a", "b", "c"] });
		expect(extra.status).toBe("incorrect");
		const exact = gradeQuestion(question, { kind: "choice", selectedIds: ["c", "a"] });
		expect(exact.status).toBe("correct");
		expect(exact.score).toBe(1);
	});
	it("grades free-response parts with partial credit and rubric feedback", () => {
		const answer: AnswerSpec = {
			type: "free-response",
			parts: [
				{ id: "part-a", prompt: "Find the speed.", points: 1, answer: { type: "numeric", value: 5, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 }, rubric: [{ id: "r1", description: "Correct speed.", points: 1 }] },
				{ id: "part-b", prompt: "Find the height.", points: 2, answer: { type: "numeric", value: 10, unit: "m", toleranceRelative: 0.02, sigFigs: 3 }, rubric: [{ id: "r2", description: "Correct height.", points: 2 }] }
			]
		};
		const question = makeQuestion(answer, "free-response");
		const outcome = gradeQuestion(question, { kind: "free-response", parts: { "part-a": "5 m/s", "part-b": "12 m" } });
		expect(outcome.status).toBe("partially-correct");
		expect(outcome.score).toBeCloseTo(1, 9);
		expect(outcome.maxScore).toBeCloseTo(3, 9);
		expect(outcome.parts).toHaveLength(2);
		expect(outcome.parts[0]!.status).toBe("correct");
		expect(outcome.parts[1]!.status).toBe("incorrect");
		expect(outcome.feedback.join(" ")).toMatch(/Rubric: Correct speed/);
	});
	it("handles a missing free-response part honestly", () => {
		const answer: AnswerSpec = {
			type: "free-response",
			parts: [{ id: "only", prompt: "Find the mass.", points: 1, answer: { type: "numeric", value: 2, unit: "kg", toleranceRelative: 0.02, sigFigs: 3 }, rubric: [{ id: "r", description: "Correct mass.", points: 1 }] }]
		};
		const question = makeQuestion(answer, "free-response");
		const outcome = gradeQuestion(question, { kind: "free-response", parts: {} });
		expect(outcome.status).toBe("incorrect");
		expect(outcome.issues.some((entry) => entry.category === "incomplete")).toBe(true);
		expect(outcome.parts).toHaveLength(1);
		expect(outcome.score).toBe(0);
		expect(outcome.maxScore).toBe(1);
	});
	it("does not award full credit when one free-response part is omitted", () => {
		const answer: AnswerSpec = {
			type: "free-response",
			parts: [
				{ id: "a", prompt: "Find the speed.", points: 3, answer: { type: "numeric", value: 5, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 }, rubric: [] },
				{ id: "b", prompt: "Find the height.", points: 7, answer: { type: "numeric", value: 10, unit: "m", toleranceRelative: 0.02, sigFigs: 3 }, rubric: [] }
			]
		};
		const question = makeQuestion(answer, "free-response");
		const outcome = gradeQuestion(question, { kind: "free-response", parts: { a: "5 m/s" } });
		expect(outcome.parts).toHaveLength(2);
		expect(outcome.status).toBe("partially-correct");
		expect(outcome.score).toBeCloseTo(3, 9);
		expect(outcome.maxScore).toBe(10);
	});
});
