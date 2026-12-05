import { describe, expect, it } from "vitest";
import type { GeneratedQuestion } from "../../src/generation/types";
import type { GradeQuestion } from "../../src/grading/types";
import type { ExamAttempt, ExamInstance } from "../../src/assessment/types";
import { createCustomBlueprint, createFullExamBlueprint, createMixedBlueprint, createTopicBlueprint } from "../../src/assessment/blueprint";
import { createExam, createExamAttempt, navigateTo, recordSubmission, resumeAttempt, setQuestionFlag, submitExam, tickTimer, type QuestionGenerator } from "../../src/assessment/exam";
import { buildReviewData, scoreExam } from "../../src/assessment/scoring";
import { renderWorksheetHtml } from "../../src/export/worksheet";

const NOW = "2026-03-01T00:00:00.000Z";
let sequence = 0;

function question(overrides: Partial<GeneratedQuestion> = {}): GeneratedQuestion {
	sequence++;
	return {
		id: `question-${sequence}`,
		familyId: "family-1",
		title: "Test question",
		prompt: "Choose the best answer.",
		format: "multiple-choice",
		choices: [
			{ id: "a", content: "First choice" },
			{ id: "b", content: "Second choice" }
		],
		answer: { type: "choice", correctIds: ["a"] },
		hints: [],
		solution: {
			steps: [{ id: "step-1", title: "Reason", explanation: "Because the model says so." }],
			finalAnswer: "a",
			alternatives: [],
			misconceptions: [],
			verification: "Checked against the model."
		},
		rubric: [],
		difficulty: 3,
		unitIds: ["unit.1"],
		topicIds: ["topic.1"],
		objectiveIds: ["objective.1"],
		conceptIds: ["concept.1"],
		tags: [],
		provenance: {
			generator: "test",
			familyVersion: "1.0.0",
			contentVersion: "1.0.0",
			seed: "seed-1",
			createdAt: NOW,
			modelKind: "test",
			parameters: {},
			validation: []
		},
		...overrides
	};
}

function freeResponseQuestion(): GeneratedQuestion {
	return question({
		format: "free-response",
		choices: undefined,
		answer: {
			type: "free-response",
			parts: [
				{
					id: "part-a",
					prompt: "State the value.",
					points: 2,
					answer: { type: "numeric", value: 2, unit: "m", toleranceRelative: 0.02, sigFigs: 3 },
					rubric: [{ id: "rubric-a", description: "Correct value with unit.", points: 2 }]
				},
				{
					id: "part-b",
					prompt: "Justify the result.",
					points: 8,
					answer: { type: "symbolic", expression: "v", variables: ["v"], latex: "v" },
					rubric: [{ id: "rubric-b", description: "Complete justification.", points: 8 }]
				}
			]
		},
		rubric: [{ id: "rubric-question", description: "Overall response quality.", points: 10 }]
	});
}

const instance: ExamInstance = {
	id: "exam-1",
	blueprintId: "blueprint-1",
	title: "Test exam",
	seed: "exam-seed",
	createdAt: NOW,
	questions: [
		{ order: 0, sectionId: "mcq", question: question({ id: "q1" }), points: 1 },
		{ order: 1, sectionId: "mcq", question: question({ id: "q2" }), points: 1 },
		{ order: 2, sectionId: "frq", question: freeResponseQuestion(), points: 10 }
	],
	totalPoints: 12,
	totalMinutes: 180,
	calculatorAllowed: true,
	referenceSheetIds: ["ap-physics-1.reference"]
};

const attempt: ExamAttempt = {
	id: "attempt-1",
	instanceId: "exam-1",
	profileId: "profile-1",
	startedAt: NOW,
	submissions: {
		q1: { kind: "choice", selectedIds: ["a"] },
		"question-3": { kind: "free-response", parts: { "part-a": "2 m", "part-b": "v" } }
	},
	flaggedQuestionIds: [],
	currentIndex: 1,
	remainingSeconds: 100,
	status: "in-progress"
};

const fakeGrade: GradeQuestion = (gradedQuestion) => {
	if (gradedQuestion.id === "q1") {
		return {
			status: "correct",
			score: 1,
			maxScore: 1,
			feedback: [],
			issues: [],
			correctAnswer: "a",
			parts: []
		};
	}
	if (gradedQuestion.format === "free-response") {
		return {
			status: "undetermined",
			score: 4,
			maxScore: 10,
			feedback: ["Part B needs rubric review."],
			issues: [],
			correctAnswer: "Rubric-based response",
			parts: [
				{ partId: "part-a", status: "correct", score: 2, maxScore: 2, feedback: [], issues: [] },
				{ partId: "part-b", status: "undetermined", score: 2, maxScore: 8, feedback: ["Qualitative justification requires review."], issues: [] }
			]
		};
	}
	return {
		status: "incorrect",
		score: 0,
		maxScore: 1,
		feedback: [],
		issues: [],
		correctAnswer: "a",
		parts: []
	};
};

describe("AP Physics 1 blueprints", () => {
	it("uses the full exam structure and equal section weighting", () => {
		const blueprint = createFullExamBlueprint();
		expect(blueprint.sections).toHaveLength(2);
		const multipleChoice = blueprint.sections[0]!;
		const freeResponse = blueprint.sections[1]!;
		expect(multipleChoice.kind).toBe("multiple-choice");
		expect(multipleChoice.questionCount).toBe(42);
		expect(multipleChoice.durationMinutes).toBe(85);
		expect(freeResponse.kind).toBe("free-response");
		expect(freeResponse.questionCount).toBe(4);
		expect(freeResponse.durationMinutes).toBe(95);
		expect(multipleChoice.questionCount * multipleChoice.pointsPerQuestion).toBe(42);
		expect(freeResponse.questionCount * freeResponse.pointsPerQuestion).toBe(42);
		expect(blueprint.totalPoints).toBe(84);
		expect(blueprint.totalMinutes).toBe(180);
		expect(blueprint.calculatorAllowed).toBe(true);
		expect(blueprint.referenceSheetIds).toContain("ap-physics-1.reference");
		expect(blueprint.scoringNote).toContain("50%");
	});

	it("builds topic and mixed blueprints with unit filters", () => {
		const topic = createTopicBlueprint({ unitId: "unit.2" });
		expect(topic.kind).toBe("topic");
		expect(topic.sections.every((section) => section.unitIds?.includes("unit.2"))).toBe(true);
		const mixed = createMixedBlueprint({ unitIds: ["unit.1", "unit.3"] });
		expect(mixed.kind).toBe("mixed");
		expect(mixed.sections.every((section) => section.unitIds?.includes("unit.1") && section.unitIds?.includes("unit.3"))).toBe(true);
	});

	it("builds a custom examination with selected counts, durations, and scope", () => {
		const custom = createCustomBlueprint({
			id: "ap-physics-1.custom.test",
			title: "Custom test",
			sections: [
				{ id: "mcq", title: "Custom Multiple Choice", kind: "multiple-choice", questionCount: 3, durationMinutes: 6, pointsPerQuestion: 1, unitIds: ["ap1.u1"] },
				{ id: "frq", title: "Custom Free Response", kind: "free-response", questionCount: 1, durationMinutes: 12, pointsPerQuestion: 10.5, unitIds: ["ap1.u1"] }
			]
		});
		expect(custom.kind).toBe("custom");
		expect(custom.totalMinutes).toBe(18);
		expect(custom.totalPoints).toBe(13.5);
		expect(custom.sections.every((section) => section.unitIds?.includes("ap1.u1"))).toBe(true);
		const exam = createExam(custom, "custom-seed", { now: NOW });
		expect(exam.ok).toBe(true);
		if (exam.ok) expect(exam.value.questions).toHaveLength(4);
		const untimed = createCustomBlueprint({
			id: "ap-physics-1.custom.untimed",
			title: "Untimed test",
			untimed: true,
			sections: [{ id: "mcq", title: "Custom Multiple Choice", kind: "multiple-choice", questionCount: 2, durationMinutes: 4, pointsPerQuestion: 1, unitIds: ["ap1.u1"] }]
		});
		const untimedExam = createExam(untimed, "untimed-seed", { now: NOW });
		expect(untimedExam.ok).toBe(true);
		if (untimedExam.ok) {
			expect(untimedExam.value.untimed).toBe(true);
			expect(createExamAttempt(untimedExam.value, "profile").remainingSeconds).toBe(-1);
		}
	});

	it("builds a usable topic examination for every installed unit", () => {
		for (const unitId of ["ap1.u1", "ap1.u2", "ap1.u3", "ap1.u4", "ap1.u5", "ap1.u6", "ap1.u7", "ap1.u8"]) {
			const blueprint = createTopicBlueprint({ unitId });
			const exam = createExam(blueprint, `unit-${unitId}`, { now: NOW });
			expect(exam.ok, unitId).toBe(true);
			if (exam.ok) expect(exam.value.questions.length, unitId).toBeGreaterThan(0);
		}
	});
});

describe("exam scoring", () => {
	it("scores sections and reports rubric review instead of fake perfect free-response credit", () => {
		const result = scoreExam(instance, attempt, fakeGrade, {}, NOW);
		expect(result.totalScore).toBe(3);
		expect(result.maximumScore).toBe(12);
		expect(result.percentage).toBe(25);
		const multipleChoice = result.sectionScores.find((section) => section.sectionId === "mcq");
		const freeResponse = result.sectionScores.find((section) => section.sectionId === "frq");
		expect(multipleChoice).toEqual({ sectionId: "mcq", score: 1, maximum: 2 });
		expect(freeResponse).toEqual({ sectionId: "frq", score: 2, maximum: 10 });
		const freeResponseScore = result.questionScores.find((entry) => entry.maximum === 10);
		expect(freeResponseScore?.score).toBe(2);
		expect(freeResponseScore?.status).toBe("needs-rubric");
		expect(result.questionScores.find((entry) => entry.questionId === "q2")?.status).toBe("unanswered");
		expect(result.notes.join(" ")).toContain("rubric or self review");
		expect(result.notes.join(" ")).toContain("unanswered");
		const review = buildReviewData(instance, attempt, result);
		expect(review).toHaveLength(3);
		expect(review.find((entry) => entry.maximum === 10)?.needsManualReview).toBe(true);
		expect(review.find((entry) => entry.questionId === "q2")?.status).toBe("unanswered");
	});
});

describe("seeded exam creation and attempt state", () => {
	it("creates a deterministic instance and enforces navigation, flags, timer, and submission state", () => {
		const generator: QuestionGenerator = (request) =>
			Array.from({ length: request.count }, (_, index) => {
				const id = `${request.seed}-${index}`;
				if (request.formats?.includes("free-response")) return { ...freeResponseQuestion(), id };
				return question({ id });
			});
		const blueprint = createTopicBlueprint({ unitId: "unit.1" });
		const first = createExam(blueprint, "deterministic-seed", { generator, now: NOW });
		const second = createExam(blueprint, "deterministic-seed", { generator, now: NOW });
		expect(first.ok).toBe(true);
		expect(second.ok).toBe(true);
		if (!first.ok || !second.ok) return;
		expect(second.value).toEqual(first.value);
		expect(first.value.questions).toHaveLength(11);
		expect(first.value.questions[0]?.sectionId).toBe("mcq");
		expect(first.value.questions.at(-1)?.sectionId).toBe("frq");
		const attempt = createExamAttempt(instance, "profile-1", NOW, "attempt-fixed");
		expect(attempt.remainingSeconds).toBe(10800);
		const navigated = navigateTo(attempt, instance, 2);
		expect(navigated.ok).toBe(true);
		if (navigated.ok) expect(navigated.value.currentIndex).toBe(2);
		expect(navigateTo(attempt, instance, 99).ok).toBe(false);
		const flagged = setQuestionFlag(attempt, instance, "q1", true);
		expect(flagged.ok).toBe(true);
		if (flagged.ok) expect(flagged.value.flaggedQuestionIds).toContain("q1");
		expect(tickTimer(attempt, 60).remainingSeconds).toBe(10740);
		const resumed = resumeAttempt({ ...attempt, currentIndex: 99 }, instance);
		expect(resumed.ok).toBe(true);
		if (resumed.ok) expect(resumed.value.currentIndex).toBe(2);
		const recorded = recordSubmission(attempt, instance, "q1", { kind: "choice", selectedIds: ["a"] });
		expect(recorded.ok).toBe(true);
		if (!recorded.ok) return;
		const submitted = submitExam(recorded.value, instance, { grade: fakeGrade, now: NOW });
		expect(submitted.ok).toBe(true);
		if (submitted.ok) {
			expect(submitted.value.attempt.status).toBe("submitted");
			expect(submitted.value.attempt.result?.totalScore).toBe(1);
			expect(submitted.value.records).toHaveLength(3);
		}
	});
});

describe("worksheet export", () => {
	it("escapes question and choice content and keeps the answer key separate", () => {
		const unsafe = question({
			prompt: '<script>alert("x")</script>',
			choices: [
				{ id: "a", content: "<img src=x onerror=alert(1)>" },
				{ id: "b", content: "Safe choice" }
			]
		});
		const html = renderWorksheetHtml([unsafe], { title: "<b>Unsafe title</b>" });
		expect(html).not.toContain("<script>");
		expect(html).not.toContain("<img");
		expect(html).toContain("&lt;script&gt;");
		expect(html).toContain("&lt;b&gt;Unsafe title&lt;/b&gt;");
		expect(html).toContain("Answer Key");
		expect(html).toContain("page-break-before");
		const withoutKey = renderWorksheetHtml([unsafe], { includeAnswerKey: false });
		expect(withoutKey).not.toContain("Answer Key");
	});
});
