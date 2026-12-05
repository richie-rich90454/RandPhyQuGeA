import type { Table } from "dexie";
import { fail, ok, type Result } from "../core/result";
import { localId } from "../core/ids";
import type { ExamAttempt } from "../assessment/types";
import type { ReviewItem } from "../learning/types";
import type {
	AuthoringDraft,
	AttemptRecord,
	Collection,
	ExperimentRecord,
	ExperimentMeasurement,
	ImportedLessonRecord,
	NotebookEntry,
	Profile,
	ProfileSettings,
	SavedQuestion
} from "./types";
import { DEFAULT_SETTINGS } from "./types";
import {
	ACTIVE_PROFILE_KEY,
	getDatabase,
	storageResult,
	type SettingRecord,
	type StoredExamInstance,
	type StoredReviewItem
} from "./db";

export interface AttemptQuery {
	readonly familyId?: string;
	readonly objectiveId?: string;
	readonly since?: string;
	readonly limit?: number;
}

export interface IntegrityIssue {
	readonly severity: "error" | "warning";
	readonly code: string;
	readonly message: string;
	readonly table: string;
	readonly recordId?: string;
}

export interface IntegrityReport {
	readonly ok: boolean;
	readonly checkedAt: string;
	readonly issues: readonly IntegrityIssue[];
	readonly counts: Readonly<Record<string, number>>;
}

export interface RestoreReport {
	readonly restoredAt: string;
	readonly profiles: number;
	readonly attempts: number;
	readonly savedQuestions: number;
	readonly collections: number;
	readonly notebook: number;
	readonly experiments: number;
	readonly drafts: number;
	readonly reviewItems: number;
	readonly importedLessons: number;
}

function nowIso(now?: string): string {
	return now ?? new Date().toISOString();
}

function compareDescending(left: string, right: string): number {
	return right.localeCompare(left);
}

async function deleteRecord<T>(table: { get(key: string): Promise<T | undefined>; delete(key: string): Promise<void> }, id: string): Promise<boolean> {
	if ((await table.get(id)) === undefined) return false;
	await table.delete(id);
	return true;
}

export function withTransaction<T>(tables: readonly (string | Table)[], action: () => Promise<T>): Promise<Result<T>> {
	const database = getDatabase();
	return storageResult(() => database.transaction("rw", tables, action), "STORAGE_TRANSACTION_FAILED");
}

export async function listProfiles(): Promise<Result<Profile[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const profiles = await database.profiles.toArray();
		return profiles.sort((left, right) => left.name.localeCompare(right.name));
	}, "STORAGE_LIST_FAILED");
}

export async function getProfile(id: string): Promise<Result<Profile | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.profiles.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export interface CreateProfileInput {
	readonly name: string;
	readonly settings?: Partial<ProfileSettings>;
	readonly id?: string;
	readonly now?: string;
}

export async function createProfile(input: CreateProfileInput): Promise<Result<Profile>> {
	const name = input.name.trim();
	if (!name) return fail("PROFILE_NAME_REQUIRED", "validation", "A profile name is required.");
	const database = getDatabase();
	const id = input.id ?? localId("profile");
	const timestamp = nowIso(input.now);
	const existing = await storageResult(() => database.profiles.get(id), "STORAGE_READ_FAILED");
	if (!existing.ok) return existing;
	if (existing.value) return fail("PROFILE_EXISTS", "storage", "A profile with this identifier already exists.", id, "Choose a different profile identifier.");
	const profile: Profile = {
		id,
		name,
		createdAt: timestamp,
		updatedAt: timestamp,
		settings: { ...DEFAULT_SETTINGS, ...input.settings }
	};
	return storageResult(async () => {
		await database.transaction("rw", [database.profiles, database.settings], async () => {
			await database.profiles.put(profile);
			const active = await database.settings.get(ACTIVE_PROFILE_KEY);
			if (!active || typeof active.value !== "string") {
				await database.settings.put({ key: ACTIVE_PROFILE_KEY, value: id, updatedAt: timestamp });
			}
		});
		return profile;
	}, "STORAGE_CREATE_FAILED");
}

export interface UpdateProfilePatch {
	readonly name?: string;
	readonly settings?: Partial<ProfileSettings>;
}

export async function updateProfile(id: string, patch: UpdateProfilePatch, now?: string): Promise<Result<Profile>> {
	const database = getDatabase();
	const existing = await storageResult(() => database.profiles.get(id), "STORAGE_READ_FAILED");
	if (!existing.ok) return existing;
	if (!existing.value) return fail("PROFILE_NOT_FOUND", "storage", "The profile does not exist.", id, "Create a profile or choose an existing profile.");
	const current = existing.value;
	const name = patch.name === undefined ? current.name : patch.name.trim();
	if (!name) return fail("PROFILE_NAME_REQUIRED", "validation", "A profile name is required.");
	const updated: Profile = {
		...current,
		name,
		updatedAt: nowIso(now),
		settings: { ...current.settings, ...patch.settings }
	};
	return storageResult(async () => {
		await database.profiles.put(updated);
		return updated;
	}, "STORAGE_UPDATE_FAILED");
}

export async function deleteProfile(id: string): Promise<Result<{ readonly deleted: boolean; readonly removedRecords: number }>> {
	const database = getDatabase();
	return storageResult(async () => {
		return database.transaction(
			"rw",
			[
				database.profiles,
				database.attempts,
				database.savedQuestions,
				database.collections,
				database.notebook,
				database.experiments,
				database.drafts,
				database.reviewItems,
				database.settings,
				database.examInstances,
				database.examAttempts
			],
			async () => {
				const deleted = (await database.profiles.get(id)) !== undefined;
				if (deleted) await database.profiles.delete(id);
				const removals = await Promise.all([
					database.attempts.where("profileId").equals(id).delete(),
					database.savedQuestions.where("profileId").equals(id).delete(),
					database.collections.where("profileId").equals(id).delete(),
					database.notebook.where("profileId").equals(id).delete(),
					database.experiments.where("profileId").equals(id).delete(),
					database.drafts.where("profileId").equals(id).delete(),
					database.reviewItems.where("profileId").equals(id).delete(),
					database.examInstances.where("profileId").equals(id).delete(),
					database.examAttempts.where("profileId").equals(id).delete()
				]);
				const active = await database.settings.get(ACTIVE_PROFILE_KEY);
				if (active?.value === id) await database.settings.delete(ACTIVE_PROFILE_KEY);
				return { deleted, removedRecords: removals.reduce((total, count) => total + count, 0) };
			}
		);
	}, "STORAGE_DELETE_FAILED");
}

export async function getActiveProfileId(): Promise<Result<string | null>> {
	const database = getDatabase();
	return storageResult(async () => {
		const record = await database.settings.get(ACTIVE_PROFILE_KEY);
		return typeof record?.value === "string" ? record.value : null;
	}, "STORAGE_READ_FAILED");
}

export async function setActiveProfile(profileId: string): Promise<Result<Profile>> {
	const database = getDatabase();
	const profile = await storageResult(() => database.profiles.get(profileId), "STORAGE_READ_FAILED");
	if (!profile.ok) return profile;
	if (!profile.value) return fail("PROFILE_NOT_FOUND", "storage", "The profile does not exist.", profileId);
	return storageResult(async () => {
		await database.settings.put({ key: ACTIVE_PROFILE_KEY, value: profileId, updatedAt: new Date().toISOString() });
		return profile.value as Profile;
	}, "STORAGE_UPDATE_FAILED");
}

export async function getActiveProfile(): Promise<Result<Profile | null>> {
	const active = await getActiveProfileId();
	if (!active.ok) return active;
	if (!active.value) return ok(null);
	return getProfile(active.value);
}

export async function ensureProfile(name = "Learner"): Promise<Result<Profile>> {
	const profiles = await listProfiles();
	if (!profiles.ok) return profiles;
	const activeId = await getActiveProfileId();
	if (activeId.ok && activeId.value) {
		const active = profiles.value.find((profile) => profile.id === activeId.value);
		if (active) return ok(active);
	}
	if (profiles.value.length > 0) {
		const first = profiles.value[0]!;
		const selected = await setActiveProfile(first.id);
		if (!selected.ok) return selected;
		return ok(first);
	}
	return createProfile({ name });
}

export async function saveAttempt(attempt: AttemptRecord): Promise<Result<AttemptRecord>> {
	const database = getDatabase();
	return storageResult(async () => {
		await database.attempts.put(attempt);
		return attempt;
	}, "STORAGE_WRITE_FAILED");
}

export async function saveAttempts(attempts: readonly AttemptRecord[]): Promise<Result<number>> {
	const database = getDatabase();
	return storageResult(async () => {
		await database.attempts.bulkPut([...attempts]);
		return attempts.length;
	}, "STORAGE_WRITE_FAILED");
}

export async function listAttempts(profileId: string, query: AttemptQuery = {}): Promise<Result<AttemptRecord[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		let records = await database.attempts.where("profileId").equals(profileId).toArray();
		if (query.familyId) records = records.filter((record) => record.familyId === query.familyId);
		if (query.objectiveId) records = records.filter((record) => record.objectiveIds.includes(query.objectiveId!));
		if (query.since) records = records.filter((record) => record.submittedAt >= query.since!);
		records.sort((left, right) => compareDescending(left.submittedAt, right.submittedAt));
		return query.limit === undefined ? records : records.slice(0, Math.max(0, query.limit));
	}, "STORAGE_LIST_FAILED");
}

export async function getAttempt(id: string): Promise<Result<AttemptRecord | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.attempts.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export async function deleteAttempts(profileId: string): Promise<Result<number>> {
	const database = getDatabase();
	return storageResult(() => database.attempts.where("profileId").equals(profileId).delete(), "STORAGE_DELETE_FAILED");
}

export interface SaveQuestionInput {
	readonly profileId: string;
	readonly question: SavedQuestion["question"];
	readonly note?: string;
	readonly tags?: readonly string[];
	readonly id?: string;
	readonly now?: string;
}

export async function saveSavedQuestion(input: SaveQuestionInput): Promise<Result<SavedQuestion>> {
	const database = getDatabase();
	const timestamp = nowIso(input.now);
	return storageResult(
		() =>
			database.transaction("rw", database.savedQuestions, async () => {
				const existing = await database.savedQuestions
					.where("[profileId+questionId]")
					.equals([input.profileId, input.question.id])
					.first();
				const record: SavedQuestion = {
					id: existing?.id ?? input.id ?? localId("saved"),
					profileId: input.profileId,
					question: input.question,
					savedAt: timestamp,
					note: input.note ?? existing?.note,
					tags: input.tags ?? existing?.tags ?? []
				};
				await database.savedQuestions.put(record);
				return record;
			}),
		"STORAGE_WRITE_FAILED"
	);
}

export async function listSavedQuestions(profileId: string): Promise<Result<SavedQuestion[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.savedQuestions.where("profileId").equals(profileId).toArray();
		return records.sort((left, right) => compareDescending(left.savedAt, right.savedAt));
	}, "STORAGE_LIST_FAILED");
}

export async function getSavedQuestion(id: string): Promise<Result<SavedQuestion | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.savedQuestions.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export async function updateSavedQuestion(
	id: string,
	patch: { readonly note?: string; readonly tags?: readonly string[] },
	now?: string
): Promise<Result<SavedQuestion>> {
	const database = getDatabase();
	const existing = await storageResult(() => database.savedQuestions.get(id), "STORAGE_READ_FAILED");
	if (!existing.ok) return existing;
	if (!existing.value) return fail("SAVED_QUESTION_NOT_FOUND", "storage", "The saved question does not exist.", id);
	const updated: SavedQuestion = {
		...existing.value,
		note: patch.note === undefined ? existing.value.note : patch.note,
		tags: patch.tags ?? existing.value.tags,
		savedAt: nowIso(now)
	};
	return storageResult(async () => {
		await database.savedQuestions.put(updated);
		return updated;
	}, "STORAGE_UPDATE_FAILED");
}

export async function deleteSavedQuestion(id: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(async () => deleteRecord(database.savedQuestions, id), "STORAGE_DELETE_FAILED");
}

export interface SaveCollectionInput {
	readonly profileId: string;
	readonly name: string;
	readonly description?: string;
	readonly questionIds?: readonly string[];
	readonly lessonIds?: readonly string[];
	readonly id?: string;
	readonly now?: string;
}

export async function saveCollection(input: SaveCollectionInput): Promise<Result<Collection>> {
	const name = input.name.trim();
	if (!name) return fail("COLLECTION_NAME_REQUIRED", "validation", "A collection name is required.");
	const database = getDatabase();
	const timestamp = nowIso(input.now);
	const existing = input.id ? await storageResult(() => database.collections.get(input.id!), "STORAGE_READ_FAILED") : null;
	if (existing && !existing.ok) return existing;
	const previous = existing?.ok ? existing.value : undefined;
	const record: Collection = {
		id: previous?.id ?? input.id ?? localId("collection"),
		profileId: input.profileId,
		name,
		description: input.description ?? previous?.description ?? "",
		createdAt: previous?.createdAt ?? timestamp,
		updatedAt: timestamp,
		questionIds: input.questionIds ?? previous?.questionIds ?? [],
		lessonIds: input.lessonIds ?? previous?.lessonIds ?? []
	};
	return storageResult(async () => {
		await database.collections.put(record);
		return record;
	}, "STORAGE_WRITE_FAILED");
}

export async function listCollections(profileId: string): Promise<Result<Collection[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.collections.where("profileId").equals(profileId).toArray();
		return records.sort((left, right) => left.name.localeCompare(right.name));
	}, "STORAGE_LIST_FAILED");
}

export async function getCollection(id: string): Promise<Result<Collection | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.collections.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export async function updateCollection(
	id: string,
	patch: { readonly name?: string; readonly description?: string; readonly questionIds?: readonly string[]; readonly lessonIds?: readonly string[] },
	now?: string
): Promise<Result<Collection>> {
	const database = getDatabase();
	const existing = await storageResult(() => database.collections.get(id), "STORAGE_READ_FAILED");
	if (!existing.ok) return existing;
	if (!existing.value) return fail("COLLECTION_NOT_FOUND", "storage", "The collection does not exist.", id);
	const name = patch.name === undefined ? existing.value.name : patch.name.trim();
	if (!name) return fail("COLLECTION_NAME_REQUIRED", "validation", "A collection name is required.");
	const updated: Collection = {
		...existing.value,
		name,
		description: patch.description ?? existing.value.description,
		questionIds: patch.questionIds ?? existing.value.questionIds,
		lessonIds: patch.lessonIds ?? existing.value.lessonIds,
		updatedAt: nowIso(now)
	};
	return storageResult(async () => {
		await database.collections.put(updated);
		return updated;
	}, "STORAGE_UPDATE_FAILED");
}

export async function deleteCollection(id: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(async () => deleteRecord(database.collections, id), "STORAGE_DELETE_FAILED");
}

export interface SaveNotebookInput {
	readonly profileId: string;
	readonly title: string;
	readonly body?: string;
	readonly tags?: readonly string[];
	readonly linkedTopicId?: string;
	readonly linkedSimulationId?: string;
	readonly id?: string;
	readonly now?: string;
}

export async function saveNotebookEntry(input: SaveNotebookInput): Promise<Result<NotebookEntry>> {
	const title = input.title.trim();
	if (!title) return fail("NOTEBOOK_TITLE_REQUIRED", "validation", "A notebook title is required.");
	const database = getDatabase();
	const timestamp = nowIso(input.now);
	const existing = input.id ? await storageResult(() => database.notebook.get(input.id!), "STORAGE_READ_FAILED") : null;
	if (existing && !existing.ok) return existing;
	const previous = existing?.ok ? existing.value : undefined;
	const record: NotebookEntry = {
		id: previous?.id ?? input.id ?? localId("note"),
		profileId: input.profileId,
		title,
		body: input.body ?? previous?.body ?? "",
		createdAt: previous?.createdAt ?? timestamp,
		updatedAt: timestamp,
		tags: input.tags ?? previous?.tags ?? [],
		linkedTopicId: input.linkedTopicId ?? previous?.linkedTopicId,
		linkedSimulationId: input.linkedSimulationId ?? previous?.linkedSimulationId
	};
	return storageResult(async () => {
		await database.notebook.put(record);
		return record;
	}, "STORAGE_WRITE_FAILED");
}

export async function listNotebookEntries(profileId: string): Promise<Result<NotebookEntry[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.notebook.where("profileId").equals(profileId).toArray();
		return records.sort((left, right) => compareDescending(left.updatedAt, right.updatedAt));
	}, "STORAGE_LIST_FAILED");
}

export async function getNotebookEntry(id: string): Promise<Result<NotebookEntry | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.notebook.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export async function updateNotebookEntry(
	id: string,
	patch: {
		readonly title?: string;
		readonly body?: string;
		readonly tags?: readonly string[];
		readonly linkedTopicId?: string;
		readonly linkedSimulationId?: string;
	},
	now?: string
): Promise<Result<NotebookEntry>> {
	const database = getDatabase();
	const existing = await storageResult(() => database.notebook.get(id), "STORAGE_READ_FAILED");
	if (!existing.ok) return existing;
	if (!existing.value) return fail("NOTEBOOK_NOT_FOUND", "storage", "The notebook entry does not exist.", id);
	const title = patch.title === undefined ? existing.value.title : patch.title.trim();
	if (!title) return fail("NOTEBOOK_TITLE_REQUIRED", "validation", "A notebook title is required.");
	const updated: NotebookEntry = {
		...existing.value,
		title,
		body: patch.body ?? existing.value.body,
		tags: patch.tags ?? existing.value.tags,
		linkedTopicId: patch.linkedTopicId ?? existing.value.linkedTopicId,
		linkedSimulationId: patch.linkedSimulationId ?? existing.value.linkedSimulationId,
		updatedAt: nowIso(now)
	};
	return storageResult(async () => {
		await database.notebook.put(updated);
		return updated;
	}, "STORAGE_UPDATE_FAILED");
}

export async function deleteNotebookEntry(id: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(async () => deleteRecord(database.notebook, id), "STORAGE_DELETE_FAILED");
}

export interface SaveExperimentInput {
	readonly profileId: string;
	readonly experimentId: string;
	readonly title: string;
	readonly researchQuestion?: string;
	readonly hypothesis?: string;
	readonly procedure?: string;
	readonly measurements?: readonly ExperimentMeasurement[];
	readonly conclusion?: string;
	readonly limitations?: string;
	readonly seed: string;
	readonly settings?: Readonly<Record<string, number | string | boolean>>;
	readonly id?: string;
	readonly now?: string;
}

export async function saveExperimentRecord(input: SaveExperimentInput): Promise<Result<ExperimentRecord>> {
	const database = getDatabase();
	const timestamp = nowIso(input.now);
	const existing = input.id ? await storageResult(() => database.experiments.get(input.id!), "STORAGE_READ_FAILED") : null;
	if (existing && !existing.ok) return existing;
	const previous = existing?.ok ? existing.value : undefined;
	const record: ExperimentRecord = {
		id: previous?.id ?? input.id ?? localId("experiment"),
		profileId: input.profileId,
		experimentId: input.experimentId,
		title: input.title,
		researchQuestion: input.researchQuestion ?? previous?.researchQuestion ?? "",
		hypothesis: input.hypothesis ?? previous?.hypothesis ?? "",
		procedure: input.procedure ?? previous?.procedure ?? "",
		measurements: input.measurements ?? previous?.measurements ?? [],
		createdAt: previous?.createdAt ?? timestamp,
		updatedAt: timestamp,
		conclusion: input.conclusion ?? previous?.conclusion ?? "",
		limitations: input.limitations ?? previous?.limitations ?? "",
		seed: input.seed,
		settings: input.settings ?? previous?.settings ?? {}
	};
	return storageResult(async () => {
		await database.experiments.put(record);
		return record;
	}, "STORAGE_WRITE_FAILED");
}

export async function listExperiments(profileId: string): Promise<Result<ExperimentRecord[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.experiments.where("profileId").equals(profileId).toArray();
		return records.sort((left, right) => compareDescending(left.updatedAt, right.updatedAt));
	}, "STORAGE_LIST_FAILED");
}

export async function getExperimentRecord(id: string): Promise<Result<ExperimentRecord | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.experiments.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export async function deleteExperimentRecord(id: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(async () => deleteRecord(database.experiments, id), "STORAGE_DELETE_FAILED");
}

export async function saveDraft(draft: AuthoringDraft): Promise<Result<AuthoringDraft>> {
	if (draft.validation.some((entry) => entry.severity === "error")) {
		return fail(
			"DRAFT_INVALID",
			"validation",
			"The draft has validation errors and was not saved.",
			draft.validation.filter((entry) => entry.severity === "error").map((entry) => entry.message).join(" "),
			"Fix the listed issues before saving."
		);
	}
	const database = getDatabase();
	return storageResult(async () => {
		await database.drafts.put(draft);
		return draft;
	}, "STORAGE_WRITE_FAILED");
}

export async function listDrafts(profileId: string): Promise<Result<AuthoringDraft[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.drafts.where("profileId").equals(profileId).toArray();
		return records.sort((left, right) => compareDescending(left.updatedAt, right.updatedAt));
	}, "STORAGE_LIST_FAILED");
}

export async function getDraft(id: string): Promise<Result<AuthoringDraft | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.drafts.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export async function deleteDraft(id: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(async () => deleteRecord(database.drafts, id), "STORAGE_DELETE_FAILED");
}

export async function getSetting<T>(key: string): Promise<Result<T | undefined>> {
	const database = getDatabase();
	return storageResult(async () => {
		const record = await database.settings.get(key);
		return record?.value as T | undefined;
	}, "STORAGE_READ_FAILED");
}

export async function setSetting(key: string, value: unknown): Promise<Result<SettingRecord>> {
	if (!key) return fail("SETTING_KEY_REQUIRED", "validation", "A setting key is required.");
	const database = getDatabase();
	const record: SettingRecord = { key, value, updatedAt: new Date().toISOString() };
	return storageResult(async () => {
		await database.settings.put(record);
		return record;
	}, "STORAGE_WRITE_FAILED");
}

export async function deleteSetting(key: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(async () => deleteRecord(database.settings, key), "STORAGE_DELETE_FAILED");
}

export async function saveReviewItem(profileId: string, item: ReviewItem): Promise<Result<StoredReviewItem>> {
	if (!profileId || !item.objectiveId) {
		return fail("REVIEW_ITEM_INVALID", "validation", "A review item requires a profile and objective identifier.");
	}
	const record: StoredReviewItem = {
		...item,
		id: `${profileId}::${item.objectiveId}`,
		profileId
	};
	const database = getDatabase();
	return storageResult(async () => {
		await database.reviewItems.put(record);
		return record;
	}, "STORAGE_WRITE_FAILED");
}

export async function getReviewItem(profileId: string, objectiveId: string): Promise<Result<StoredReviewItem | null>> {
	const database = getDatabase();
	return storageResult(async () => {
		const record = await database.reviewItems.where("[profileId+objectiveId]").equals([profileId, objectiveId]).first();
		return record ?? null;
	}, "STORAGE_READ_FAILED");
}

export async function listReviewItems(profileId: string): Promise<Result<StoredReviewItem[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.reviewItems.where("profileId").equals(profileId).toArray();
		return records.sort((left, right) => left.dueAt.localeCompare(right.dueAt));
	}, "STORAGE_LIST_FAILED");
}

export async function listDueReviewItems(profileId: string, now = new Date().toISOString()): Promise<Result<StoredReviewItem[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.reviewItems.where("profileId").equals(profileId).toArray();
		return records.filter((record) => record.dueAt <= now).sort((left, right) => left.dueAt.localeCompare(right.dueAt));
	}, "STORAGE_LIST_FAILED");
}

export async function deleteReviewItem(profileId: string, objectiveId: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(
		async () => (await database.reviewItems.where("[profileId+objectiveId]").equals([profileId, objectiveId]).delete()) > 0,
		"STORAGE_DELETE_FAILED"
	);
}

export async function saveExamInstance(record: StoredExamInstance): Promise<Result<StoredExamInstance>> {
	const database = getDatabase();
	return storageResult(async () => {
		await database.examInstances.put(record);
		return record;
	}, "STORAGE_WRITE_FAILED");
}

export async function getExamInstance(id: string): Promise<Result<StoredExamInstance | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.examInstances.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export async function saveExamAttempt(attempt: ExamAttempt): Promise<Result<ExamAttempt>> {
	const database = getDatabase();
	return storageResult(async () => {
		await database.examAttempts.put(attempt);
		return attempt;
	}, "STORAGE_WRITE_FAILED");
}

export async function getExamAttempt(id: string): Promise<Result<ExamAttempt | null>> {
	const database = getDatabase();
	return storageResult(async () => (await database.examAttempts.get(id)) ?? null, "STORAGE_READ_FAILED");
}

export async function listExamInstances(profileId: string): Promise<Result<StoredExamInstance[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.examInstances.where("profileId").equals(profileId).toArray();
		return records.sort((left, right) => compareDescending(left.createdAt, right.createdAt));
	}, "STORAGE_LIST_FAILED");
}

export async function listExamAttempts(profileId: string): Promise<Result<ExamAttempt[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.examAttempts.where("profileId").equals(profileId).toArray();
		return records.sort((left, right) => compareDescending(left.startedAt, right.startedAt));
	}, "STORAGE_LIST_FAILED");
}

export async function deleteExamAttempt(id: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(async () => deleteRecord(database.examAttempts, id), "STORAGE_DELETE_FAILED");
}

export async function saveImportedLesson(record: ImportedLessonRecord): Promise<Result<ImportedLessonRecord>> {
	const database = getDatabase();
	return storageResult(async () => {
		await database.importedLessons.put(record);
		return record;
	}, "STORAGE_WRITE_FAILED");
}

export async function listImportedLessons(): Promise<Result<ImportedLessonRecord[]>> {
	const database = getDatabase();
	return storageResult(async () => {
		const records = await database.importedLessons.toArray();
		return records.sort((left, right) => left.importedAt.localeCompare(right.importedAt));
	}, "STORAGE_LIST_FAILED");
}

export async function deleteImportedLesson(id: string): Promise<Result<boolean>> {
	const database = getDatabase();
	return storageResult(async () => deleteRecord(database.importedLessons, id), "STORAGE_DELETE_FAILED");
}

function validTimestamp(value: string): boolean {
	return typeof value === "string" && value.length > 0 && !Number.isNaN(Date.parse(value));
}

export async function checkIntegrity(profileId?: string): Promise<Result<IntegrityReport>> {
	const database = getDatabase();
	return storageResult(async () => {
		const [profiles, attempts, savedQuestions, collections, notebook, experiments, drafts, reviewItems, settings, examInstances, examAttempts] = await Promise.all([
			database.profiles.toArray(),
			database.attempts.toArray(),
			database.savedQuestions.toArray(),
			database.collections.toArray(),
			database.notebook.toArray(),
			database.experiments.toArray(),
			database.drafts.toArray(),
			database.reviewItems.toArray(),
			database.settings.toArray(),
			database.examInstances.toArray(),
			database.examAttempts.toArray()
		]);
		const scopedProfiles = profileId ? profiles.filter((profile) => profile.id === profileId) : profiles;
		const profileIds = new Set(scopedProfiles.map((profile) => profile.id));
		const issues: IntegrityIssue[] = [];
		const inScope = <T extends { readonly profileId: string }>(records: readonly T[]): T[] =>
			profileId ? records.filter((record) => record.profileId === profileId) : [...records];
		const counts: Record<string, number> = {
			profiles: scopedProfiles.length,
			attempts: inScope(attempts).length,
			savedQuestions: inScope(savedQuestions).length,
			collections: inScope(collections).length,
			notebook: inScope(notebook).length,
			experiments: inScope(experiments).length,
			drafts: inScope(drafts).length,
			reviewItems: inScope(reviewItems).length,
			examInstances: profileId ? examInstances.filter((record) => record.profileId === profileId).length : examInstances.length,
			examAttempts: inScope(examAttempts).length
		};
		const checkProfile = (table: string, id: string, owner: string): void => {
			if (!profileIds.has(owner)) {
				issues.push({ severity: "error", code: "INTEGRITY_ORPHAN_PROFILE", message: `Record ${id} references missing profile ${owner}.`, table, recordId: id });
			}
		};
		for (const attempt of inScope(attempts)) {
			checkProfile("attempts", attempt.id, attempt.profileId);
			if (!Number.isFinite(attempt.score) || !Number.isFinite(attempt.maxScore) || attempt.maxScore <= 0 || attempt.score < 0 || attempt.score > attempt.maxScore) {
				issues.push({ severity: "error", code: "INTEGRITY_ATTEMPT_SCORE", message: `Attempt ${attempt.id} has an invalid score.`, table: "attempts", recordId: attempt.id });
			}
			if (!validTimestamp(attempt.submittedAt)) {
				issues.push({ severity: "error", code: "INTEGRITY_TIMESTAMP", message: `Attempt ${attempt.id} has an invalid timestamp.`, table: "attempts", recordId: attempt.id });
			}
		}
		for (const record of inScope(savedQuestions)) checkProfile("savedQuestions", record.id, record.profileId);
		for (const record of inScope(collections)) checkProfile("collections", record.id, record.profileId);
		for (const record of inScope(notebook)) checkProfile("notebook", record.id, record.profileId);
		for (const record of inScope(experiments)) checkProfile("experiments", record.id, record.profileId);
		for (const record of inScope(drafts)) {
			checkProfile("drafts", record.id, record.profileId);
			if (record.validation.some((entry) => entry.severity === "error")) {
				issues.push({ severity: "warning", code: "INTEGRITY_DRAFT_INVALID", message: `Draft ${record.id} contains validation errors.`, table: "drafts", recordId: record.id });
			}
		}
		for (const record of inScope(reviewItems)) {
			checkProfile("reviewItems", record.id, record.profileId);
			if (!validTimestamp(record.dueAt)) {
				issues.push({ severity: "error", code: "INTEGRITY_TIMESTAMP", message: `Review item ${record.id} has an invalid due date.`, table: "reviewItems", recordId: record.id });
			}
			if (!Number.isFinite(record.intervalDays) || record.intervalDays < 0) {
				issues.push({ severity: "error", code: "INTEGRITY_REVIEW_INTERVAL", message: `Review item ${record.id} has an invalid interval.`, table: "reviewItems", recordId: record.id });
			}
		}
		const active = settings.find((record) => record.key === ACTIVE_PROFILE_KEY);
		if (active && typeof active.value === "string" && !profiles.some((profile) => profile.id === active.value)) {
			issues.push({ severity: "error", code: "INTEGRITY_ACTIVE_PROFILE", message: `The active profile ${active.value} does not exist.`, table: "settings", recordId: active.key });
		}
		const instanceIds = new Set(examInstances.map((record) => record.id));
		for (const attempt of inScope(examAttempts)) {
			checkProfile("examAttempts", attempt.id, attempt.profileId);
			if (!instanceIds.has(attempt.instanceId)) {
				issues.push({ severity: "error", code: "INTEGRITY_EXAM_INSTANCE", message: `Exam attempt ${attempt.id} references a missing exam instance.`, table: "examAttempts", recordId: attempt.id });
			}
		}
		return { ok: issues.every((entry) => entry.severity !== "error"), checkedAt: new Date().toISOString(), issues, counts };
	}, "STORAGE_INTEGRITY_FAILED");
}
