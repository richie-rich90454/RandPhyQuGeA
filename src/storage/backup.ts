import { fail, ok, type Result } from "../core/result";
import {
	CURRENT_SCHEMA_VERSION,
	getDatabase,
	storageResult,
	type StoredReviewItem
} from "./db";
import {
	listAttempts,
	listCollections,
	listDrafts,
	listExamAttempts,
	listExamInstances,
	listExperiments,
	listImportedLessons,
	listNotebookEntries,
	listProfiles,
	listReviewItems,
	listSavedQuestions,
	type RestoreReport
} from "./repository";
import type {
	AttemptRecord,
	AuthoringDraft,
	BackupEnvelope,
	Collection,
	ExperimentRecord,
	ImportedLessonRecord,
	NotebookEntry,
	Profile,
	SavedQuestion
} from "./types";

export const BACKUP_FORMAT = "randphyqugea-backup" as const;
export const BACKUP_APP_VERSION = "0.1.0";
export const MIN_SUPPORTED_BACKUP_SCHEMA = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
	return typeof value === "string" && value.length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
	return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

function validIso(value: unknown): value is string {
	return typeof value === "string" && value.length > 0 && !Number.isNaN(Date.parse(value));
}

function recordArray(value: unknown, path: string, issues: string[]): Record<string, unknown>[] {
	if (!Array.isArray(value)) {
		issues.push(`${path} must be an array.`);
		return [];
	}
	return value.filter((entry, index) => {
		if (!isRecord(entry)) {
			issues.push(`${path}[${index}] must be an object.`);
			return false;
		}
		return true;
	});
}

function duplicateIds(records: readonly Record<string, unknown>[], path: string, issues: string[]): void {
	const seen = new Set<string>();
	for (const record of records) {
		const id = record.id;
		if (typeof id !== "string") continue;
		if (seen.has(id)) issues.push(`${path} contains duplicate id "${id}".`);
		seen.add(id);
	}
}

function validSettings(value: unknown, path: string, issues: string[]): void {
	if (!isRecord(value)) {
		issues.push(`${path} must be an object.`);
		return;
	}
	if (!["system", "light", "dark", "paper"].includes(String(value.theme))) issues.push(`${path}.theme is invalid.`);
	if (typeof value.highContrast !== "boolean") issues.push(`${path}.highContrast must be a boolean.`);
	if (typeof value.reducedMotion !== "boolean") issues.push(`${path}.reducedMotion must be a boolean.`);
	if (typeof value.sigFigs !== "number" || !Number.isInteger(value.sigFigs) || value.sigFigs < 1 || value.sigFigs > 6) issues.push(`${path}.sigFigs must be an integer from 1 to 6.`);
	if (value.feedbackMode !== "immediate" && value.feedbackMode !== "deferred") issues.push(`${path}.feedbackMode is invalid.`);
	if (value.mathInput !== "text" && value.mathInput !== "latex") issues.push(`${path}.mathInput is invalid.`);
	if (typeof value.defaultDifficulty !== "number" || !Number.isFinite(value.defaultDifficulty)) issues.push(`${path}.defaultDifficulty must be a number.`);
}

export function validateBackupEnvelope(input: unknown): Result<BackupEnvelope> {
	if (!isRecord(input)) {
		return fail("BACKUP_SHAPE_INVALID", "import", "The backup must be a JSON object.", undefined, "Choose a backup file exported by RandPhyQuGeA.");
	}
	const issues: string[] = [];
	if (input.format !== BACKUP_FORMAT) {
		return fail("BACKUP_FORMAT_INVALID", "import", `The backup format must be "${BACKUP_FORMAT}".`, typeof input.format === "string" ? input.format : undefined, "Choose a RandPhyQuGeA backup file.");
	}
	if (typeof input.schemaVersion !== "number" || !Number.isInteger(input.schemaVersion)) {
		return fail("BACKUP_VERSION_INVALID", "import", "The backup schema version is missing or invalid.");
	}
	if (input.schemaVersion > CURRENT_SCHEMA_VERSION) {
		return fail(
			"BACKUP_VERSION_UNSUPPORTED",
			"import",
			`Backup schema version ${input.schemaVersion} is newer than the supported version ${CURRENT_SCHEMA_VERSION}.`,
			undefined,
			"Update the application before restoring this backup."
		);
	}
	if (input.schemaVersion < MIN_SUPPORTED_BACKUP_SCHEMA) {
		return fail("BACKUP_VERSION_UNSUPPORTED", "import", `Backup schema version ${input.schemaVersion} is not supported.`);
	}
	if (!validIso(input.createdAt)) issues.push("createdAt must be a valid ISO timestamp.");
	if (typeof input.appVersion !== "string" || !input.appVersion) issues.push("appVersion must be a non-empty string.");
	const profiles = recordArray(input.profiles, "profiles", issues);
	const attempts = recordArray(input.attempts, "attempts", issues);
	const savedQuestions = recordArray(input.savedQuestions, "savedQuestions", issues);
	const collections = recordArray(input.collections, "collections", issues);
	const notebook = recordArray(input.notebook, "notebook", issues);
	const experiments = recordArray(input.experiments, "experiments", issues);
	const drafts = recordArray(input.drafts, "drafts", issues);
	const reviewItems = recordArray(input.reviewItems, "reviewItems", issues);
	const examInstances = input.examInstances === undefined ? [] : recordArray(input.examInstances, "examInstances", issues);
	const examAttempts = input.examAttempts === undefined ? [] : recordArray(input.examAttempts, "examAttempts", issues);
	const importedLessons = input.importedLessons === undefined ? [] : recordArray(input.importedLessons, "importedLessons", issues);
	duplicateIds(profiles, "profiles", issues);
	duplicateIds(attempts, "attempts", issues);
	duplicateIds(savedQuestions, "savedQuestions", issues);
	duplicateIds(collections, "collections", issues);
	duplicateIds(notebook, "notebook", issues);
	duplicateIds(experiments, "experiments", issues);
	duplicateIds(drafts, "drafts", issues);
	duplicateIds(examInstances, "examInstances", issues);
	duplicateIds(examAttempts, "examAttempts", issues);
	duplicateIds(importedLessons, "importedLessons", issues);
	const profileIds = new Set<string>();
	for (const [index, profile] of profiles.entries()) {
		const path = `profiles[${index}]`;
		if (!isText(profile.id)) issues.push(`${path}.id must be a non-empty string.`);
		else profileIds.add(profile.id);
		if (!isText(profile.name)) issues.push(`${path}.name must be a non-empty string.`);
		if (!validIso(profile.createdAt)) issues.push(`${path}.createdAt must be a valid timestamp.`);
		if (!validIso(profile.updatedAt)) issues.push(`${path}.updatedAt must be a valid timestamp.`);
		if (!isRecord(profile.settings)) issues.push(`${path}.settings must be an object.`);
		else validSettings(profile.settings, `${path}.settings`, issues);
	}
	const checkOwner = (record: Record<string, unknown>, path: string): void => {
		if (!isText(record.profileId)) {
			issues.push(`${path}.profileId must be a non-empty string.`);
		} else if (!profileIds.has(record.profileId)) {
			issues.push(`${path}.profileId references missing profile "${record.profileId}".`);
		}
	};
	for (const [index, attempt] of attempts.entries()) {
		const path = `attempts[${index}]`;
		checkOwner(attempt, path);
		if (!isText(attempt.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (!isText(attempt.questionId)) issues.push(`${path}.questionId must be a non-empty string.`);
		if (!isText(attempt.familyId)) issues.push(`${path}.familyId must be a non-empty string.`);
		if (!validIso(attempt.submittedAt)) issues.push(`${path}.submittedAt must be a valid timestamp.`);
		if (typeof attempt.correct !== "boolean") issues.push(`${path}.correct must be a boolean.`);
		if (typeof attempt.score !== "number" || !Number.isFinite(attempt.score) || attempt.score < 0) issues.push(`${path}.score must be a non-negative number.`);
		if (typeof attempt.maxScore !== "number" || !Number.isFinite(attempt.maxScore) || attempt.maxScore <= 0) issues.push(`${path}.maxScore must be a positive number.`);
		if (typeof attempt.score === "number" && typeof attempt.maxScore === "number" && attempt.score > attempt.maxScore) issues.push(`${path}.score cannot exceed maxScore.`);
		if (typeof attempt.difficulty !== "number" || !Number.isFinite(attempt.difficulty)) issues.push(`${path}.difficulty must be a number.`);
		if (!isStringArray(attempt.objectiveIds)) issues.push(`${path}.objectiveIds must be an array of strings.`);
		if (!isStringArray(attempt.errorCodes)) issues.push(`${path}.errorCodes must be an array of strings.`);
		if (typeof attempt.hintsUsed !== "number" || !Number.isFinite(attempt.hintsUsed) || attempt.hintsUsed < 0) issues.push(`${path}.hintsUsed must be a non-negative number.`);
		if (typeof attempt.timeSpentSeconds !== "number" || !Number.isFinite(attempt.timeSpentSeconds) || attempt.timeSpentSeconds < 0) issues.push(`${path}.timeSpentSeconds must be a non-negative number.`);
		if (attempt.mode !== "practice" && attempt.mode !== "exam" && attempt.mode !== "review") issues.push(`${path}.mode must be practice, exam, or review.`);
	}
	for (const [index, record] of savedQuestions.entries()) {
		const path = `savedQuestions[${index}]`;
		checkOwner(record, path);
		if (!isText(record.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (!isRecord(record.question)) issues.push(`${path}.question must be an object.`);
		else {
			if (!isText(record.question.id)) issues.push(`${path}.question.id must be a non-empty string.`);
			if (!isText(record.question.prompt)) issues.push(`${path}.question.prompt must be a non-empty string.`);
			if (typeof record.question.format !== "string") issues.push(`${path}.question.format must be a string.`);
			if (!isRecord(record.question.answer)) issues.push(`${path}.question.answer must be an object.`);
		}
		if (!validIso(record.savedAt)) issues.push(`${path}.savedAt must be a valid timestamp.`);
		if (!isStringArray(record.tags)) issues.push(`${path}.tags must be an array of strings.`);
	}
	for (const [index, record] of collections.entries()) {
		const path = `collections[${index}]`;
		checkOwner(record, path);
		if (!isText(record.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (!isText(record.name)) issues.push(`${path}.name must be a non-empty string.`);
		if (!isStringArray(record.questionIds)) issues.push(`${path}.questionIds must be an array of strings.`);
		if (!isStringArray(record.lessonIds)) issues.push(`${path}.lessonIds must be an array of strings.`);
	}
	for (const [index, record] of notebook.entries()) {
		const path = `notebook[${index}]`;
		checkOwner(record, path);
		if (!isText(record.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (!isText(record.title)) issues.push(`${path}.title must be a non-empty string.`);
		if (typeof record.body !== "string") issues.push(`${path}.body must be a string.`);
		if (!validIso(record.createdAt)) issues.push(`${path}.createdAt must be a valid timestamp.`);
		if (!validIso(record.updatedAt)) issues.push(`${path}.updatedAt must be a valid timestamp.`);
		if (!isStringArray(record.tags)) issues.push(`${path}.tags must be an array of strings.`);
	}
	for (const [index, record] of experiments.entries()) {
		const path = `experiments[${index}]`;
		checkOwner(record, path);
		if (!isText(record.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (!isText(record.experimentId)) issues.push(`${path}.experimentId must be a non-empty string.`);
		if (!isText(record.title)) issues.push(`${path}.title must be a non-empty string.`);
		if (!Array.isArray(record.measurements)) issues.push(`${path}.measurements must be an array.`);
		if (!isRecord(record.settings)) issues.push(`${path}.settings must be an object.`);
		if (!validIso(record.createdAt)) issues.push(`${path}.createdAt must be a valid timestamp.`);
		if (!validIso(record.updatedAt)) issues.push(`${path}.updatedAt must be a valid timestamp.`);
	}
	for (const [index, record] of drafts.entries()) {
		const path = `drafts[${index}]`;
		checkOwner(record, path);
		if (!isText(record.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (record.kind !== "lesson" && record.kind !== "question" && record.kind !== "collection") issues.push(`${path}.kind is not supported.`);
		if (!isText(record.title)) issues.push(`${path}.title must be a non-empty string.`);
		if (!Array.isArray(record.validation)) issues.push(`${path}.validation must be an array.`);
		else {
			for (const [entryIndex, entry] of record.validation.entries()) {
				if (!isRecord(entry)) issues.push(`${path}.validation[${entryIndex}] must be an object.`);
				else {
					if (entry.severity !== "error" && entry.severity !== "warning") issues.push(`${path}.validation[${entryIndex}].severity is invalid.`);
					if (typeof entry.message !== "string") issues.push(`${path}.validation[${entryIndex}].message must be a string.`);
				}
			}
		}
	}
	const reviewKeys = new Set<string>();
	for (const [index, record] of reviewItems.entries()) {
		const path = `reviewItems[${index}]`;
		checkOwner(record, path);
		if (!isText(record.objectiveId)) issues.push(`${path}.objectiveId must be a non-empty string.`);
		if (isText(record.profileId) && isText(record.objectiveId)) {
			const key = `${record.profileId}::${record.objectiveId}`;
			if (reviewKeys.has(key)) issues.push(`${path} duplicates the review item for "${record.objectiveId}".`);
			reviewKeys.add(key);
		}
		if (!validIso(record.dueAt)) issues.push(`${path}.dueAt must be a valid timestamp.`);
		if (typeof record.intervalDays !== "number" || !Number.isFinite(record.intervalDays) || record.intervalDays < 0) issues.push(`${path}.intervalDays must be a non-negative number.`);
		if (record.stability !== undefined && (typeof record.stability !== "number" || !Number.isFinite(record.stability) || record.stability <= 0)) issues.push(`${path}.stability must be a positive number.`);
		if (record.lastReviewedAt !== undefined && !validIso(record.lastReviewedAt)) issues.push(`${path}.lastReviewedAt must be a valid timestamp.`);
	}
	for (const [index, record] of examInstances.entries()) {
		const path = `examInstances[${index}]`;
		checkOwner(record, path);
		if (!isText(record.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (!validIso(record.createdAt)) issues.push(`${path}.createdAt must be a valid timestamp.`);
		if (!isRecord(record.instance)) issues.push(`${path}.instance must be an object.`);
		else {
			if (!isText(record.instance.id)) issues.push(`${path}.instance.id must be a non-empty string.`);
			if (!Array.isArray(record.instance.questions)) issues.push(`${path}.instance.questions must be an array.`);
		}
	}
	for (const [index, record] of examAttempts.entries()) {
		const path = `examAttempts[${index}]`;
		checkOwner(record, path);
		if (!isText(record.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (!isText(record.instanceId)) issues.push(`${path}.instanceId must be a non-empty string.`);
		if (!validIso(record.startedAt)) issues.push(`${path}.startedAt must be a valid timestamp.`);
		if (record.status !== "in-progress" && record.status !== "submitted" && record.status !== "reviewed") issues.push(`${path}.status is invalid.`);
		if (typeof record.remainingSeconds !== "number" || !Number.isFinite(record.remainingSeconds) || record.remainingSeconds < 0) issues.push(`${path}.remainingSeconds must be a non-negative number.`);
	}
	for (const [index, record] of importedLessons.entries()) {
		const path = `importedLessons[${index}]`;
		if (!isText(record.id)) issues.push(`${path}.id must be a non-empty string.`);
		if (!isText(record.packageId)) issues.push(`${path}.packageId must be a non-empty string.`);
		if (!validIso(record.importedAt)) issues.push(`${path}.importedAt must be a valid timestamp.`);
		if (!isRecord(record.lesson)) issues.push(`${path}.lesson must be an object.`);
		else {
			if (!isText(record.lesson.id)) issues.push(`${path}.lesson.id must be a non-empty string.`);
			if (!isText(record.lesson.title)) issues.push(`${path}.lesson.title must be a non-empty string.`);
			if (!isText(record.lesson.unitId)) issues.push(`${path}.lesson.unitId must be a non-empty string.`);
			if (!Array.isArray(record.lesson.blocks)) issues.push(`${path}.lesson.blocks must be an array.`);
		}
	}
	if (issues.length > 0) {
		return fail("BACKUP_INVALID", "import", "The backup is not valid and was not restored.", issues.slice(0, 12).join(" "), "Fix or re-export the backup. Existing local data was not changed.");
	}
	const migrated = (
		input.schemaVersion < CURRENT_SCHEMA_VERSION
			? { ...input, schemaVersion: CURRENT_SCHEMA_VERSION, examInstances, examAttempts, importedLessons }
			: { ...input, examInstances, examAttempts, importedLessons }
	) as unknown as BackupEnvelope;
	return ok(migrated);
}

export async function createBackup(profileId?: string, now = new Date().toISOString()): Promise<Result<BackupEnvelope>> {
	const profilesResult = await listProfiles();
	if (!profilesResult.ok) return profilesResult;
	const selected = profileId ? profilesResult.value.filter((profile) => profile.id === profileId) : profilesResult.value;
	if (profileId && selected.length === 0) {
		return fail("PROFILE_NOT_FOUND", "storage", "The requested profile does not exist.", profileId);
	}
	const ids = selected.map((profile) => profile.id);
	const attempts: AttemptRecord[] = [];
	const savedQuestions: SavedQuestion[] = [];
	const collections: Collection[] = [];
	const notebook: NotebookEntry[] = [];
	const experiments: ExperimentRecord[] = [];
	const drafts: AuthoringDraft[] = [];
	const examInstances: BackupEnvelope["examInstances"][number][] = [];
	const examAttempts: BackupEnvelope["examAttempts"][number][] = [];
	const reviewItems: BackupEnvelope["reviewItems"][number][] = [];
	for (const id of ids) {
		const [attemptRows, savedRows, collectionRows, noteRows, experimentRows, draftRows, reviewRows, instanceRows, examAttemptRows] = await Promise.all([
			listAttempts(id),
			listSavedQuestions(id),
			listCollections(id),
			listNotebookEntries(id),
			listExperiments(id),
			listDrafts(id),
			listReviewItems(id),
			listExamInstances(id),
			listExamAttempts(id)
		]);
		if (!attemptRows.ok) return attemptRows;
		if (!savedRows.ok) return savedRows;
		if (!collectionRows.ok) return collectionRows;
		if (!noteRows.ok) return noteRows;
		if (!experimentRows.ok) return experimentRows;
		if (!draftRows.ok) return draftRows;
		if (!reviewRows.ok) return reviewRows;
		if (!instanceRows.ok) return instanceRows;
		if (!examAttemptRows.ok) return examAttemptRows;
		attempts.push(...attemptRows.value);
		savedQuestions.push(...savedRows.value);
		collections.push(...collectionRows.value);
		notebook.push(...noteRows.value);
		experiments.push(...experimentRows.value);
		drafts.push(...draftRows.value);
		examInstances.push(...instanceRows.value);
		examAttempts.push(...examAttemptRows.value);
		reviewItems.push(
			...reviewRows.value.map((item) => ({
				profileId: item.profileId,
				objectiveId: item.objectiveId,
				dueAt: item.dueAt,
				intervalDays: item.intervalDays,
				stability: item.stability,
				lastReviewedAt: item.lastReviewedAt
			}))
		);
	}
	const sortById = <T extends { readonly id: string }>(records: readonly T[]): T[] => records.slice().sort((left, right) => left.id.localeCompare(right.id));
	const importedLessonsResult = await listImportedLessons();
	if (!importedLessonsResult.ok) return importedLessonsResult;
	const envelope: BackupEnvelope = {
		format: BACKUP_FORMAT,
		schemaVersion: CURRENT_SCHEMA_VERSION,
		createdAt: now,
		appVersion: BACKUP_APP_VERSION,
		profiles: sortById(selected),
		attempts: sortById(attempts),
		savedQuestions: sortById(savedQuestions),
		collections: sortById(collections),
		notebook: sortById(notebook),
		experiments: sortById(experiments),
		drafts: sortById(drafts),
		reviewItems: reviewItems.slice().sort((left, right) => `${left.profileId}::${left.objectiveId}`.localeCompare(`${right.profileId}::${right.objectiveId}`)),
		examInstances: sortById(examInstances),
		examAttempts: sortById(examAttempts),
		importedLessons: sortById(importedLessonsResult.value)
	};
	return ok(envelope);
}

export async function restoreBackup(envelope: unknown): Promise<Result<RestoreReport>> {
	const validated = validateBackupEnvelope(envelope);
	if (!validated.ok) return validated;
	const backup = validated.value;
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
				database.examInstances,
				database.examAttempts,
				database.importedLessons
			],
			async () => {
				await database.profiles.bulkPut([...backup.profiles]);
				await database.attempts.bulkPut([...backup.attempts]);
				await database.savedQuestions.bulkPut([...backup.savedQuestions]);
				await database.collections.bulkPut([...backup.collections]);
				await database.notebook.bulkPut([...backup.notebook]);
				await database.experiments.bulkPut([...backup.experiments]);
				await database.drafts.bulkPut([...backup.drafts]);
				const restoredReviews: StoredReviewItem[] = [];
				for (const item of backup.reviewItems) {
					const id = `${item.profileId}::${item.objectiveId}`;
					const existing = await database.reviewItems.get(id);
					restoredReviews.push({
						...item,
						id,
						stability: item.stability ?? existing?.stability ?? 2.5,
						lastReviewedAt: item.lastReviewedAt ?? existing?.lastReviewedAt
					});
				}
				await database.reviewItems.bulkPut(restoredReviews);
				await database.examInstances.bulkPut([...backup.examInstances]);
				await database.examAttempts.bulkPut([...backup.examAttempts]);
				await database.importedLessons.bulkPut([...backup.importedLessons]);
				return {
					restoredAt: new Date().toISOString(),
					profiles: backup.profiles.length,
					attempts: backup.attempts.length,
					savedQuestions: backup.savedQuestions.length,
					collections: backup.collections.length,
					notebook: backup.notebook.length,
					experiments: backup.experiments.length,
					drafts: backup.drafts.length,
					reviewItems: backup.reviewItems.length,
					importedLessons: backup.importedLessons.length
				};
			}
		);
	}, "STORAGE_RESTORE_FAILED");
}
