import { describe, expect, it } from "vitest";
import { createDraft, updateDraft } from "../../src/authoring/drafts";
import {
	formatValidationIssues,
	validateCollection,
	validateContentPackage,
	validateLesson,
	validateMathExpression,
	validateQuestion,
	validateUnitString
} from "../../src/authoring/validation";
import { createContentPackage, importContentPackage } from "../../src/export/package";
import { allFamilies, generateQuestion } from "../../src/generation/api";
import { allLessons } from "../../src/content";

const NOW = "2026-03-01T00:00:00.000Z";

const lesson = {
	id: "lesson.1",
	unitId: "unit.1",
	topicIds: ["topic.1"],
	title: "Kinematics",
	summary: "Motion with constant acceleration.",
	readingMinutes: 10,
	objectiveIds: ["objective.1"],
	blocks: [
		{ kind: "paragraph", text: "Velocity changes at a constant rate." },
		{ kind: "math", latex: "v = v_0 + at" }
	],
	keyEquations: [{ latex: "v = v_0 + at", description: "Velocity for constant acceleration." }],
	misconceptions: [{ statement: "Velocity and acceleration are the same.", correction: "They are different quantities." }],
	sources: ["AP Physics 1 CED"],
	simulationIds: [],
	practiceFamilyIds: ["family.1"]
};

const question = {
	id: "question.1",
	familyId: "family.1",
	title: "Find the velocity",
	prompt: "A cart accelerates at 2 m/s^2 for 3 s from rest. Find its velocity.",
	format: "numeric",
	answer: { type: "numeric", value: 6, unit: "m/s", toleranceRelative: 0.02, sigFigs: 2 },
	hints: ["Use v = v_0 + at."],
	solution: {
		steps: [{ id: "step.1", title: "Apply kinematics", explanation: "v = 0 + (2)(3)." }],
		finalAnswer: "6 m/s",
		alternatives: [],
		misconceptions: [],
		verification: "Units check: (m/s^2)(s) = m/s."
	},
	rubric: [],
	difficulty: 2,
	unitIds: ["unit.1"],
	topicIds: ["topic.1"],
	objectiveIds: ["objective.1"],
	conceptIds: ["concept.1"],
	tags: ["kinematics"],
	provenance: {
		generator: "test",
		familyVersion: "1.0.0",
		contentVersion: "1.0.0",
		seed: "seed-1",
		createdAt: NOW,
		modelKind: "test",
		parameters: {},
		validation: []
	}
};

function packageValue(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		manifest: {
			format: "randphyqugea-package",
			id: "package.1",
			name: "Test package",
			version: "1.0.0",
			schemaVersion: 1,
			author: "Test author",
			license: "CC-BY-4.0",
			description: "A test package.",
			curriculumIds: ["ap-physics-1"],
			dependencies: [],
			createdAt: NOW,
			integrity: `sha256:${"0".repeat(64)}`,
			provenance: "test"
		},
		lessons: [lesson],
		questions: [question],
		collections: [],
		...overrides
	};
}

describe("content validation", () => {
	it("accepts a valid lesson and rejects malformed math blocks", () => {
		expect(validateLesson(lesson).ok).toBe(true);
		const invalid = { ...lesson, blocks: [{ kind: "math", latex: "v = " }] };
		const result = validateLesson(invalid);
		expect(result.ok).toBe(false);
		expect(formatValidationIssues(result)).toContain("Invalid mathematical expression");
	});

	it("validates expressions and units with the shared parsers", () => {
		expect(validateMathExpression("v^2")).toEqual([]);
		expect(validateMathExpression("v = ").length).toBeGreaterThan(0);
		expect(validateUnitString("m/s^2")).toEqual([]);
		const unitIssues = validateUnitString("banana");
		expect(unitIssues.length).toBeGreaterThan(0);
		expect(unitIssues[0]?.message).toContain("Invalid unit");
	});

	it("rejects a numeric question with an unknown unit", () => {
		expect(validateQuestion(question).ok).toBe(true);
		const invalid = { ...question, answer: { ...question.answer, unit: "banana" } };
		const result = validateQuestion(invalid);
		expect(result.ok).toBe(false);
		expect(formatValidationIssues(result)).toContain("Invalid unit");
	});

	it("accepts the curriculum lesson content", () => {
		for (const entry of allLessons) {
			const result = validateLesson(entry);
			expect(result.ok, `${entry.id}: ${formatValidationIssues(result)}`).toBe(true);
		}
	});

	it("accepts a question produced by the generation module", () => {
		for (const family of allFamilies()) {
			const generated = generateQuestion({ familyId: family.id, seed: "authoring-check", difficulty: 0.5 });
			const result = validateQuestion(generated);
			expect(result.ok, `${family.id}: ${formatValidationIssues(result)}`).toBe(true);
		}
	});

	it("rejects a collection with malformed identifier lists", () => {
		const result = validateCollection({ id: "collection.1", name: "Set", questionIds: "not-an-array", lessonIds: [] });
		expect(result.ok).toBe(false);
		expect(formatValidationIssues(result)).toContain("questionIds");
	});

	it("accepts a valid package and rejects unsupported schema versions", () => {
		expect(validateContentPackage(packageValue()).ok).toBe(true);
		const manifest = packageValue().manifest as Record<string, unknown>;
		const unsupported = packageValue({ manifest: { ...manifest, schemaVersion: 2 } });
		const result = validateContentPackage(unsupported);
		expect(result.ok).toBe(false);
		expect(formatValidationIssues(result)).toContain("not supported");
	});

	it("rejects invalid package content without partial acceptance", () => {
		const invalid = packageValue({ questions: [{ ...question, answer: { ...question.answer, unit: "banana" } }] });
		const result = validateContentPackage(invalid);
		expect(result.ok).toBe(false);
		expect(formatValidationIssues(result)).toContain("Invalid unit");
	});
});

describe("package integrity", () => {
	it("exports and imports a package and rejects tampered content", async () => {
		const created = await createContentPackage({
			id: "package.1",
			name: "Test package",
			version: "1.0.0",
			author: "Test author",
			license: "CC-BY-4.0",
			description: "A test package.",
			curriculumIds: ["ap-physics-1"],
			lessons: [lesson],
			questions: [question],
			collections: [],
			createdAt: NOW
		});
		expect(created.ok).toBe(true);
		if (!created.ok) return;
		expect(created.value.manifest.integrity).toMatch(/^(sha256:[0-9a-f]{64}|fnv1a32:[0-9a-f]{8})$/);
		const imported = await importContentPackage(created.value);
		expect(imported.ok).toBe(true);
		const tampered = { ...created.value, questions: [] };
		const rejected = await importContentPackage(tampered);
		expect(rejected.ok).toBe(false);
		if (!rejected.ok) expect(rejected.error.code).toBe("PACKAGE_INTEGRITY_MISMATCH");
	});
});

describe("draft saving", () => {
	it("refuses to create or update a draft with invalid content", () => {
		const invalidPayload = { ...question, answer: { ...question.answer, unit: "banana" } };
		const rejected = createDraft({ profileId: "profile-1", kind: "question", title: "Invalid draft", payload: invalidPayload, now: NOW });
		expect(rejected.ok).toBe(false);
		if (!rejected.ok) expect(rejected.error.code).toBe("DRAFT_INVALID");
		const valid = createDraft({ profileId: "profile-1", kind: "question", title: "Valid draft", payload: question, now: NOW });
		expect(valid.ok).toBe(true);
		if (!valid.ok) return;
		const update = updateDraft(valid.value, { payload: invalidPayload, now: NOW });
		expect(update.ok).toBe(false);
		if (!update.ok) expect(update.error.code).toBe("DRAFT_INVALID");
	});
});
