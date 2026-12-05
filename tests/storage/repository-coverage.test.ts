import "fake-indexeddb/auto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { RandPhyQuGeADatabase, setDatabaseForTesting } from "../../src/storage/db";
import {
	checkIntegrity,
	createProfile,
	deleteAttempts,
	deleteCollection,
	deleteDraft,
	deleteExamAttempt,
	deleteExperimentRecord,
	deleteImportedLesson,
	deleteNotebookEntry,
	deleteProfile,
	deleteReviewItem,
	deleteSavedQuestion,
	deleteSetting,
	ensureProfile,
	getActiveProfile,
	getActiveProfileId,
	getAttempt,
	getCollection,
	getDraft,
	getExamAttempt,
	getExamInstance,
	getExperimentRecord,
	getNotebookEntry,
	getProfile,
	getReviewItem,
	getSavedQuestion,
	getSetting,
	listAttempts,
	listCollections,
	listDueReviewItems,
	listDrafts,
	listExamAttempts,
	listExamInstances,
	listExperiments,
	listImportedLessons,
	listNotebookEntries,
	listProfiles,
	listReviewItems,
	listSavedQuestions,
	saveAttempt,
	saveAttempts,
	saveCollection,
	saveDraft,
	saveExamAttempt,
	saveExamInstance,
	saveExperimentRecord,
	saveImportedLesson,
	saveNotebookEntry,
	saveReviewItem,
	saveSavedQuestion,
	setActiveProfile,
	setSetting,
	updateCollection,
	updateNotebookEntry,
	updateProfile,
	updateSavedQuestion,
	withTransaction
} from "../../src/storage";
import type { AttemptRecord, AuthoringDraft } from "../../src/storage/types";
import type { ExamAttempt, ExamInstance } from "../../src/assessment/types";
import type { Lesson } from "../../src/content/types";
import type { GeneratedQuestion } from "../../src/generation/types";

const database = new RandPhyQuGeADatabase(`randphyqugea-repository-coverage-${Date.now()}`);
const NOW = "2026-12-05T00:00:00.000Z";

const question = {
	id: "question.coverage",
	familyId: "family.coverage",
	title: "Coverage question",
	prompt: "A coverage fixture.",
	format: "numeric",
	answer: { type: "numeric", value: 1, unit: "m", toleranceRelative: 0.01, sigFigs: 2 },
	hints: [],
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
		createdAt: NOW,
		modelKind: "kinematics-1d",
		parameters: {},
		validation: ["fixture"]
	}
} as unknown as GeneratedQuestion;

const lesson: Lesson = {
	id: "lesson.coverage",
	unitId: "ap1.u1",
	topicIds: ["ap1.u1.t1"],
	title: "Coverage lesson",
	summary: "Fixture.",
	readingMinutes: 1,
	objectiveIds: ["ap1.u1.t1.o1"],
	blocks: [{ kind: "paragraph", text: "Fixture." }],
	keyEquations: [],
	misconceptions: [],
	sources: ["Fixture"],
	simulationIds: [],
	practiceFamilyIds: []
};

const attempt = (profileId: string, id = "attempt.coverage"): AttemptRecord => ({
	id,
	profileId,
	questionId: question.id,
	familyId: question.familyId,
	seed: "fixture",
	submittedAt: NOW,
	correct: true,
	score: 1,
	maxScore: 1,
	difficulty: 0.5,
	objectiveIds: ["ap1.u1.t1.o1"],
	errorCodes: [],
	hintsUsed: 0,
	timeSpentSeconds: 10,
	mode: "practice"
});

const instance: ExamInstance = {
	id: "exam.coverage.instance",
	blueprintId: "bp",
	title: "Coverage exam",
	seed: "seed",
	createdAt: NOW,
	questions: [],
	totalPoints: 0,
	totalMinutes: 1,
	calculatorAllowed: false,
	referenceSheetIds: []
};

const examAttempt: ExamAttempt = {
	id: "exam.coverage.attempt",
	instanceId: instance.id,
	profileId: "profile-coverage",
	startedAt: NOW,
	submissions: {},
	flaggedQuestionIds: [],
	currentIndex: 0,
	remainingSeconds: 60,
	status: "in-progress"
};

beforeAll(async () => {
	setDatabaseForTesting(database);
	await database.open();
});

afterAll(async () => {
	await database.delete();
	setDatabaseForTesting(null);
});

describe("repository coverage", () => {
	it("handles profile lifecycle and active-profile selection", async () => {
		expect((await createProfile({ name: "   " })).ok).toBe(false);
		const created = await createProfile({ name: "  Coverage learner  ", id: "profile-coverage", settings: { sigFigs: 4 }, now: NOW });
		expect(created.ok).toBe(true);
		if (!created.ok) return;
		expect(created.value.name).toBe("Coverage learner");
		expect(created.value.settings.sigFigs).toBe(4);
		expect((await createProfile({ name: "Duplicate", id: "profile-coverage" })).ok).toBe(false);
		const profiles = await listProfiles();
		expect(profiles.ok && profiles.value.some((profile) => profile.id === "profile-coverage")).toBe(true);
		const fetched = await getProfile("profile-coverage");
		expect(fetched.ok && fetched.value?.name).toBe("Coverage learner");
		expect((await getProfile("missing")).ok && (await getProfile("missing")).ok ? (await getProfile("missing")).ok : false).toBe(true);
		expect((await updateProfile("profile-coverage", { name: "Renamed", settings: { defaultDifficulty: 4 } }, NOW)).ok).toBe(true);
		expect((await updateProfile("profile-coverage", { name: "   " })).ok).toBe(false);
		expect((await updateProfile("missing", { name: "Nobody" })).ok).toBe(false);
		expect((await setActiveProfile("profile-coverage")).ok).toBe(true);
		expect((await getActiveProfileId()).ok && (await getActiveProfileId()).ok ? true : false).toBe(true);
		expect((await getActiveProfile()).ok && (await getActiveProfile()).ok ? true : false).toBe(true);
		expect((await setActiveProfile("missing")).ok).toBe(false);
		const ensured = await ensureProfile();
		expect(ensured.ok).toBe(true);
	});

	it("stores settings, attempts, questions, collections, and notes", async () => {
		const profileId = "profile-coverage";
		expect((await setSetting("coverage.key", { enabled: true })).ok).toBe(true);
		expect((await getSetting<{ enabled: boolean }>("coverage.key")).ok && (await getSetting<{ enabled: boolean }>("coverage.key")).ok ? true : false).toBe(true);
		expect((await setSetting("", 1)).ok).toBe(false);
		expect((await deleteSetting("coverage.key")).ok).toBe(true);
		expect((await getSetting("coverage.key")).ok && (await getSetting("coverage.key")).ok ? true : false).toBe(true);

		expect((await saveAttempt(attempt(profileId))).ok).toBe(true);
		expect((await saveAttempt(attempt(profileId, "attempt.second"))).ok).toBe(true);
		expect((await saveAttempts([attempt(profileId, "attempt.third")])).ok).toBe(true);
		const attempts = await listAttempts(profileId, { familyId: question.familyId, objectiveId: "ap1.u1.t1.o1", limit: 2 });
		expect(attempts.ok && attempts.value.length).toBe(2);
		expect((await getAttempt("attempt.coverage")).ok && (await getAttempt("attempt.coverage")).ok ? true : false).toBe(true);
		expect((await getAttempt("missing")).ok && (await getAttempt("missing")).ok ? true : false).toBe(true);
		expect((await deleteAttempts(profileId)).ok).toBe(true);

		expect((await saveSavedQuestion({ profileId, question, now: NOW })).ok).toBe(true);
		const savedList = await listSavedQuestions(profileId);
		expect(savedList.ok && savedList.value.length).toBe(1);
		const savedId = savedList.ok ? savedList.value[0]!.id : "";
		expect((await getSavedQuestion(savedId)).ok && (await getSavedQuestion(savedId)).ok ? true : false).toBe(true);
		expect((await updateSavedQuestion(savedId, { note: "Updated", tags: ["tag"] })).ok).toBe(true);
		expect((await updateSavedQuestion("missing", { note: "x" })).ok).toBe(false);
		expect((await deleteSavedQuestion(savedId)).ok).toBe(true);

		expect((await saveCollection({ profileId, name: "  ", now: NOW })).ok).toBe(false);
		const collection = await saveCollection({ profileId, name: "Coverage", description: "Fixture", id: "collection.coverage", now: NOW });
		expect(collection.ok).toBe(true);
		expect((await listCollections(profileId)).ok && (await listCollections(profileId)).ok ? true : false).toBe(true);
		expect((await getCollection("collection.coverage")).ok && (await getCollection("collection.coverage")).ok ? true : false).toBe(true);
		expect((await updateCollection("collection.coverage", { name: "Renamed", questionIds: [question.id] }, NOW)).ok).toBe(true);
		expect((await updateCollection("collection.coverage", { name: " " })).ok).toBe(false);
		expect((await updateCollection("missing", { name: "x" })).ok).toBe(false);
		expect((await saveCollection({ profileId, name: "Updated", id: "collection.coverage", now: NOW })).ok).toBe(true);
		expect((await deleteCollection("collection.coverage")).ok).toBe(true);

		expect((await saveNotebookEntry({ profileId, title: "  " })).ok).toBe(false);
		const note = await saveNotebookEntry({ profileId, title: "Coverage note", body: "Body", tags: ["tag"], linkedTopicId: "ap1.u1.t1", id: "note.coverage", now: NOW });
		expect(note.ok).toBe(true);
		expect((await listNotebookEntries(profileId)).ok && (await listNotebookEntries(profileId)).ok ? true : false).toBe(true);
		expect((await getNotebookEntry("note.coverage")).ok && (await getNotebookEntry("note.coverage")).ok ? true : false).toBe(true);
		expect((await updateNotebookEntry("note.coverage", { title: "Renamed", body: "New" }, NOW)).ok).toBe(true);
		expect((await updateNotebookEntry("note.coverage", { title: " " })).ok).toBe(false);
		expect((await updateNotebookEntry("missing", { title: "x" })).ok).toBe(false);
		expect((await saveNotebookEntry({ profileId, title: "Updated", id: "note.coverage", now: NOW })).ok).toBe(true);
		expect((await deleteNotebookEntry("note.coverage")).ok).toBe(true);
	});

	it("stores experiments, drafts, review items, exams, and imported lessons", async () => {
		const profileId = "profile-coverage";
		const experiment = await saveExperimentRecord({
			profileId,
			experimentId: "hookes-law",
			title: "Coverage experiment",
			seed: "seed",
			measurements: [{ trial: 1, independent: 1, dependent: 2, independentUncertainty: 0.1, dependentUncertainty: 0.2 }],
			settings: { trials: 1 },
			id: "experiment.coverage",
			now: NOW
		});
		expect(experiment.ok).toBe(true);
		expect((await listExperiments(profileId)).ok && (await listExperiments(profileId)).ok ? true : false).toBe(true);
		expect((await getExperimentRecord("experiment.coverage")).ok && (await getExperimentRecord("experiment.coverage")).ok ? true : false).toBe(true);
		expect((await saveExperimentRecord({ profileId, experimentId: "hookes-law", title: "Updated", seed: "seed", id: "experiment.coverage", now: NOW })).ok).toBe(true);
		expect((await deleteExperimentRecord("experiment.coverage")).ok).toBe(true);

		const draft: AuthoringDraft = { id: "draft.coverage", profileId, kind: "question", title: "Coverage draft", updatedAt: NOW, payload: {}, validation: [] };
		expect((await saveDraft(draft)).ok).toBe(true);
		expect((await saveDraft({ ...draft, validation: [{ severity: "error", message: "Broken" }] })).ok).toBe(false);
		expect((await listDrafts(profileId)).ok && (await listDrafts(profileId)).ok ? true : false).toBe(true);
		expect((await getDraft("draft.coverage")).ok && (await getDraft("draft.coverage")).ok ? true : false).toBe(true);
		expect((await deleteDraft("draft.coverage")).ok).toBe(true);

		const review = await saveReviewItem(profileId, { objectiveId: "ap1.u1.t1.o1", dueAt: NOW, intervalDays: 3, stability: 2.5, lastReviewedAt: NOW });
		expect(review.ok).toBe(true);
		expect((await saveReviewItem("", { objectiveId: "", dueAt: NOW, intervalDays: 3, stability: 2.5 })).ok).toBe(false);
		expect((await getReviewItem(profileId, "ap1.u1.t1.o1")).ok && (await getReviewItem(profileId, "ap1.u1.t1.o1")).ok ? true : false).toBe(true);
		expect((await listReviewItems(profileId)).ok && (await listReviewItems(profileId)).ok ? true : false).toBe(true);
		expect((await listDueReviewItems(profileId, "2026-12-06T00:00:00.000Z")).ok && (await listDueReviewItems(profileId, "2026-12-06T00:00:00.000Z")).ok ? true : false).toBe(true);
		expect((await deleteReviewItem(profileId, "ap1.u1.t1.o1")).ok).toBe(true);

		expect((await saveExamInstance({ id: instance.id, profileId, instance, createdAt: NOW })).ok).toBe(true);
		expect((await getExamInstance(instance.id)).ok && (await getExamInstance(instance.id)).ok ? true : false).toBe(true);
		expect((await saveExamAttempt({ ...examAttempt, profileId })).ok).toBe(true);
		expect((await getExamAttempt(examAttempt.id)).ok && (await getExamAttempt(examAttempt.id)).ok ? true : false).toBe(true);
		expect((await listExamInstances(profileId)).ok && (await listExamInstances(profileId)).ok ? true : false).toBe(true);
		expect((await listExamAttempts(profileId)).ok && (await listExamAttempts(profileId)).ok ? true : false).toBe(true);
		expect((await deleteExamAttempt(examAttempt.id)).ok).toBe(true);

		expect((await saveImportedLesson({ id: lesson.id, packageId: "package", importedAt: NOW, lesson })).ok).toBe(true);
		expect((await listImportedLessons()).ok && (await listImportedLessons()).ok ? true : false).toBe(true);
		expect((await deleteImportedLesson(lesson.id)).ok).toBe(true);

		expect((await withTransaction([database.profiles], async () => 3)).ok).toBe(true);
		const integrity = await checkIntegrity(profileId);
		expect(integrity.ok).toBe(true);
		const deleted = await deleteProfile(profileId);
		expect(deleted.ok).toBe(true);
		const missing = await deleteProfile("profile-coverage");
		expect(missing.ok && missing.value.deleted).toBe(false);
	});
});
