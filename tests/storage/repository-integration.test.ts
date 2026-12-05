import "fake-indexeddb/auto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { RandPhyQuGeADatabase, setDatabaseForTesting } from "../../src/storage/db";
import {
	createBackup,
	createProfile,
	deleteImportedLesson,
	deleteProfile,
	getActiveProfile,
	getExamAttempt,
	listAttempts,
	listExamInstances,
	listImportedLessons,
	listSavedQuestions,
	restoreBackup,
	saveAttempt,
	saveExamAttempt,
	saveExamInstance,
	saveImportedLesson,
	saveSavedQuestion,
	setActiveProfile
} from "../../src/storage";
import type { ExamAttempt, ExamInstance } from "../../src/assessment/types";
import type { AttemptRecord, SavedQuestion } from "../../src/storage/types";
import type { Lesson } from "../../src/content/types";
import type { GeneratedQuestion } from "../../src/generation/types";

const database = new RandPhyQuGeADatabase("randphyqugea-test");

const lesson: Lesson = {
	id: "imported.db.lesson",
	unitId: "ap1.u1",
	topicIds: ["ap1.u1.t1"],
	title: "Imported database lesson",
	summary: "Fixture lesson.",
	readingMinutes: 1,
	objectiveIds: ["ap1.u1.t1.o1"],
	blocks: [{ kind: "paragraph", text: "Fixture." }],
	keyEquations: [],
	misconceptions: [],
	sources: ["Fixture"],
	simulationIds: [],
	practiceFamilyIds: []
};

const question = {
	id: "fixture.question",
	familyId: "fixture.family",
	title: "Fixture",
	prompt: "A fixture question.",
	format: "numeric",
	answer: { type: "numeric", value: 1, unit: "m", toleranceRelative: 0.01, sigFigs: 2 },
	hints: ["hint"],
	solution: { steps: [], finalAnswer: "1 m", alternatives: [], misconceptions: [], verification: "Fixture." },
	rubric: [],
	difficulty: 0.5,
	unitIds: ["ap1.u1"],
	topicIds: ["ap1.u1.t1"],
	objectiveIds: ["ap1.u1.t1.o1"],
	conceptIds: [],
	tags: [],
	provenance: {
		generator: "fixture",
		familyVersion: "1.0.0",
		contentVersion: "fixture",
		seed: "fixture",
		createdAt: "2026-12-04T00:00:00.000Z",
		modelKind: "kinematics-1d",
		parameters: {},
		validation: ["fixture"]
	}
} as unknown as GeneratedQuestion;

beforeAll(async () => {
	setDatabaseForTesting(database);
	await database.open();
});

afterAll(async () => {
	await database.delete();
	setDatabaseForTesting(null);
});

describe("IndexedDB repository integration", () => {
	it("creates a profile, records attempts, and preserves active-profile selection", async () => {
		const profile = await createProfile({ name: "Integration learner" });
		expect(profile.ok).toBe(true);
		if (!profile.ok) return;
		await setActiveProfile(profile.value.id);
		const active = await getActiveProfile();
		expect(active.ok && active.value?.name).toBe("Integration learner");

		const attempt: AttemptRecord = {
			id: "attempt.fixture",
			profileId: profile.value.id,
			questionId: question.id,
			familyId: question.familyId,
			seed: "fixture",
			submittedAt: "2026-12-04T00:00:00.000Z",
			correct: true,
			score: 1,
			maxScore: 1,
			difficulty: 0.5,
			objectiveIds: ["ap1.u1.t1.o1"],
			errorCodes: [],
			hintsUsed: 0,
			timeSpentSeconds: 20,
			mode: "practice"
		};
		expect((await saveAttempt(attempt)).ok).toBe(true);
		const attempts = await listAttempts(profile.value.id);
		expect(attempts.ok && attempts.value).toHaveLength(1);
		expect(attempts.ok && attempts.value[0]?.questionId).toBe(question.id);
	});

	it("stores saved questions, imported lessons, and a backup envelope", async () => {
		const profile = await createProfile({ name: "Backup learner" });
		expect(profile.ok).toBe(true);
		if (!profile.ok) return;
		const saved: SavedQuestion = {
			id: "saved.fixture",
			profileId: profile.value.id,
			question,
			savedAt: "2026-12-04T00:00:00.000Z",
			tags: []
		};
		expect((await saveSavedQuestion({ profileId: profile.value.id, question: saved.question, id: saved.id })).ok).toBe(true);
		const listed = await listSavedQuestions(profile.value.id);
		expect(listed.ok && listed.value).toHaveLength(1);

		expect(
			(await saveImportedLesson({ id: lesson.id, packageId: "fixture.package", importedAt: "2026-12-04T00:00:00.000Z", lesson })).ok
		).toBe(true);
		const lessons = await listImportedLessons();
		expect(lessons.ok && lessons.value[0]?.lesson.title).toBe("Imported database lesson");

		const backup = await createBackup(profile.value.id);
		expect(backup.ok).toBe(true);
		if (backup.ok) {
			expect(backup.value.schemaVersion).toBe(3);
			expect(backup.value.profiles.some((entry) => entry.name === "Backup learner")).toBe(true);
			expect(backup.value.importedLessons.some((entry) => entry.lesson.id === lesson.id)).toBe(true);
		}

		expect((await deleteImportedLesson(lesson.id)).ok).toBe(true);
		const afterDelete = await listImportedLessons();
		expect(afterDelete.ok && afterDelete.value).toHaveLength(0);

		if (backup.ok) {
			const restored = await restoreBackup(backup.value);
			expect(restored.ok).toBe(true);
			const afterRestore = await listImportedLessons();
			expect(afterRestore.ok && afterRestore.value[0]?.lesson.id).toBe(lesson.id);
		}
	});

	it("backs up and restores an in-progress examination", async () => {
		const profile = await createProfile({ name: "Exam backup learner" });
		expect(profile.ok).toBe(true);
		if (!profile.ok) return;
		const instance: ExamInstance = {
			id: "exam.backup.fixture",
			blueprintId: "blueprint.fixture",
			title: "Backup exam",
			seed: "backup-seed",
			createdAt: "2026-12-04T00:00:00.000Z",
			questions: [],
			totalPoints: 1,
			totalMinutes: 10,
			calculatorAllowed: false,
			referenceSheetIds: []
		};
		const attempt: ExamAttempt = {
			id: "exam.attempt.fixture",
			instanceId: instance.id,
			profileId: profile.value.id,
			startedAt: "2026-12-04T00:00:00.000Z",
			submissions: {},
			flaggedQuestionIds: [],
			currentIndex: 0,
			remainingSeconds: 600,
			status: "in-progress"
		};
		expect((await saveExamInstance({ id: instance.id, profileId: profile.value.id, instance, createdAt: instance.createdAt })).ok).toBe(true);
		expect((await saveExamAttempt(attempt)).ok).toBe(true);
		const backup = await createBackup(profile.value.id);
		expect(backup.ok).toBe(true);
		if (!backup.ok) return;
		expect(backup.value.examInstances.some((entry) => entry.id === instance.id)).toBe(true);
		expect(backup.value.examAttempts.some((entry) => entry.id === attempt.id)).toBe(true);
		await database.examAttempts.clear();
		await database.examInstances.clear();
		expect((await restoreBackup(backup.value)).ok).toBe(true);
		const restoredAttempt = await getExamAttempt(attempt.id);
		expect(restoredAttempt.ok && restoredAttempt.value?.remainingSeconds).toBe(600);
		const restoredInstances = await listExamInstances(profile.value.id);
		expect(restoredInstances.ok && restoredInstances.value.some((entry) => entry.id === instance.id)).toBe(true);
	});

	it("cascades profile deletion across records", async () => {
		const profile = await createProfile({ name: "Delete learner" });
		expect(profile.ok).toBe(true);
		if (!profile.ok) return;
		await saveAttempt({
			id: "attempt.delete",
			profileId: profile.value.id,
			questionId: question.id,
			familyId: question.familyId,
			seed: "fixture",
			submittedAt: "2026-12-04T00:00:00.000Z",
			correct: false,
			score: 0,
			maxScore: 1,
			difficulty: 0.5,
			objectiveIds: [],
			errorCodes: [],
			hintsUsed: 0,
			timeSpentSeconds: 5,
			mode: "practice"
		});
		const deleted = await deleteProfile(profile.value.id);
		expect(deleted.ok).toBe(true);
		const attempts = await listAttempts(profile.value.id);
		expect(attempts.ok && attempts.value).toHaveLength(0);
	});
});
