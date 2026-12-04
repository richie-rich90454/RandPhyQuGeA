import Dexie, { type EntityTable } from "dexie";
import type { ExamAttempt, ExamInstance } from "../assessment/types";
import type { ReviewItem } from "../learning/types";
import type { Lesson } from "../content/types";
import type { AppError } from "../core/result";
import type {
	AuthoringDraft,
	AttemptRecord,
	Collection,
	ExperimentRecord,
	NotebookEntry,
	Profile,
	SavedQuestion
} from "./types";

export const DATABASE_NAME = "randphyqugea";
export const CURRENT_SCHEMA_VERSION = 3;
export const ACTIVE_PROFILE_KEY = "app.activeProfileId";
export const MIGRATIONS_KEY = "storage.migrations";

export interface StoredReviewItem extends ReviewItem {
	readonly id: string;
	readonly profileId: string;
}

export interface SettingRecord {
	readonly key: string;
	readonly value: unknown;
	readonly updatedAt: string;
}

export interface StoredExamInstance {
	readonly id: string;
	readonly profileId: string;
	readonly instance: ExamInstance;
	readonly createdAt: string;
}

export interface ImportedLessonRecord {
	readonly id: string;
	readonly packageId: string;
	readonly importedAt: string;
	readonly lesson: Lesson;
}

export class RandPhyQuGeADatabase extends Dexie {
	profiles!: EntityTable<Profile, "id">;
	attempts!: EntityTable<AttemptRecord, "id">;
	savedQuestions!: EntityTable<SavedQuestion, "id">;
	collections!: EntityTable<Collection, "id">;
	notebook!: EntityTable<NotebookEntry, "id">;
	experiments!: EntityTable<ExperimentRecord, "id">;
	drafts!: EntityTable<AuthoringDraft, "id">;
	reviewItems!: EntityTable<StoredReviewItem, "id">;
	settings!: EntityTable<SettingRecord, "key">;
	examInstances!: EntityTable<StoredExamInstance, "id">;
	examAttempts!: EntityTable<ExamAttempt, "id">;
	importedLessons!: EntityTable<ImportedLessonRecord, "id">;

	constructor(name = DATABASE_NAME) {
		super(name);
		this.version(1).stores({
			profiles: "id, name, createdAt, updatedAt",
			attempts: "id, profileId, questionId, familyId, submittedAt, [profileId+questionId], [profileId+familyId], [profileId+submittedAt]",
			savedQuestions: "id, profileId, savedAt, [profileId+questionId]",
			collections: "id, profileId, name, updatedAt",
			notebook: "id, profileId, createdAt, updatedAt, [profileId+updatedAt]",
			experiments: "id, profileId, createdAt, updatedAt",
			drafts: "id, profileId, kind, updatedAt, [profileId+updatedAt]",
			reviewItems: "id, profileId, objectiveId, dueAt, [profileId+objectiveId], [profileId+dueAt]",
			settings: "key"
		});
		this.version(2).stores({
			profiles: "id, name, createdAt, updatedAt",
			attempts: "id, profileId, questionId, familyId, submittedAt, [profileId+questionId], [profileId+familyId], [profileId+submittedAt]",
			savedQuestions: "id, profileId, savedAt, [profileId+questionId]",
			collections: "id, profileId, name, updatedAt",
			notebook: "id, profileId, createdAt, updatedAt, [profileId+updatedAt]",
			experiments: "id, profileId, createdAt, updatedAt",
			drafts: "id, profileId, kind, updatedAt, [profileId+updatedAt]",
			reviewItems: "id, profileId, objectiveId, dueAt, [profileId+objectiveId], [profileId+dueAt]",
			settings: "key",
			examInstances: "id, profileId, createdAt",
			examAttempts: "id, instanceId, profileId, status, [profileId+status]"
		}).upgrade(async (transaction) => {
			const settings = transaction.table<SettingRecord, string>("settings");
			const existing = await settings.get(MIGRATIONS_KEY);
			const history = Array.isArray(existing?.value) ? existing.value : [];
			await settings.put({
				key: MIGRATIONS_KEY,
				value: [...history, { version: 2, at: new Date().toISOString(), action: "add exam instance and attempt persistence" }],
				updatedAt: new Date().toISOString()
			});
		});
		this.version(3).stores({
			profiles: "id, name, createdAt, updatedAt",
			attempts: "id, profileId, questionId, familyId, submittedAt, [profileId+questionId], [profileId+familyId], [profileId+submittedAt]",
			savedQuestions: "id, profileId, savedAt, [profileId+questionId]",
			collections: "id, profileId, name, updatedAt",
			notebook: "id, profileId, createdAt, updatedAt, [profileId+updatedAt]",
			experiments: "id, profileId, createdAt, updatedAt",
			drafts: "id, profileId, kind, updatedAt, [profileId+updatedAt]",
			reviewItems: "id, profileId, objectiveId, dueAt, [profileId+objectiveId], [profileId+dueAt]",
			settings: "key",
			examInstances: "id, profileId, createdAt",
			examAttempts: "id, instanceId, profileId, status, [profileId+status]",
			importedLessons: "id, packageId, importedAt"
		}).upgrade(async (transaction) => {
			const settings = transaction.table<SettingRecord, string>("settings");
			const existing = await settings.get(MIGRATIONS_KEY);
			const history = Array.isArray(existing?.value) ? existing.value : [];
			await settings.put({
				key: MIGRATIONS_KEY,
				value: [...history, { version: 3, at: new Date().toISOString(), action: "add imported lesson installation" }],
				updatedAt: new Date().toISOString()
			});
		});
	}
}

let database: RandPhyQuGeADatabase | null = null;

export function getDatabase(): RandPhyQuGeADatabase {
	if (!database) database = new RandPhyQuGeADatabase();
	return database;
}

export function setDatabaseForTesting(next: RandPhyQuGeADatabase | null): void {
	database = next;
}

export async function closeDatabase(): Promise<void> {
	if (!database) return;
	database.close();
	database = null;
}

function errorName(error: unknown): string {
	if (error instanceof Error && error.name) return error.name;
	if (typeof error === "object" && error !== null && "name" in error) return String((error as { name: unknown }).name);
	return "";
}

function errorMessage(error: unknown): string {
	if (error instanceof Error) return error.message;
	return String(error);
}

export function toStorageError(error: unknown, fallbackCode = "STORAGE_FAILURE"): AppError {
	const name = errorName(error);
	const message = errorMessage(error);
	const quota =
		name === "QuotaExceededError" ||
		(typeof DOMException !== "undefined" && error instanceof DOMException && error.code === 22) ||
		/quota|storage full|disk full/i.test(message);
	if (quota) {
		return {
			code: "STORAGE_QUOTA_EXCEEDED",
			category: "storage",
			message: "The browser storage quota is full.",
			detail: message,
			recovery: "Export a backup, remove old attempts or experiments, and retry. Your existing records were not changed."
		};
	}
	if (name === "VersionError") {
		return {
			code: "STORAGE_VERSION_MISMATCH",
			category: "storage",
			message: "The stored database uses a newer schema than this application supports.",
			detail: message,
			recovery: "Open the application in the newer version or restore an exported backup."
		};
	}
	if (name === "DatabaseClosedError" || name === "DatabaseNotOpenError") {
		return {
			code: "STORAGE_CLOSED",
			category: "storage",
			message: "The local database is closed or unavailable.",
			detail: message,
			recovery: "Reload the application. If the problem persists, export a backup before clearing site data."
		};
	}
	if (name === "CorruptError" || /corrupt|unreadable|invalid state/i.test(message)) {
		return {
			code: "STORAGE_CORRUPTED",
			category: "storage",
			message: "The local database appears to be corrupted.",
			detail: message,
			recovery: "Export any readable records, then restore from a backup. Do not clear site data without a backup."
		};
	}
	if (name === "ConstraintError" || name === "BulkError" || name === "DataError") {
		return {
			code: "STORAGE_CONSTRAINT",
			category: "storage",
			message: "A record violated a storage constraint.",
			detail: message,
			recovery: "Check the record identifiers and required fields, then retry."
		};
	}
	if (name === "DataCloneError") {
		return {
			code: "STORAGE_UNSERIALIZABLE",
			category: "storage",
			message: "A record contains data that cannot be stored locally.",
			detail: message,
			recovery: "Remove functions, symbols, or non-serializable values from the record."
		};
	}
	return {
		code: fallbackCode,
		category: "storage",
		message: "The local storage operation failed.",
		detail: message,
		recovery: "Retry the operation. If it continues to fail, export a backup and reload the application."
	};
}

export async function storageResult<T>(action: () => Promise<T>, fallbackCode = "STORAGE_FAILURE"): Promise<import("../core/result").Result<T>> {
	try {
		return { ok: true, value: await action() };
	} catch (error) {
		return { ok: false, error: toStorageError(error, fallbackCode) };
	}
}

export async function openDatabase(): Promise<import("../core/result").Result<RandPhyQuGeADatabase>> {
	const db = getDatabase();
	return storageResult(async () => {
		if (!db.isOpen()) await db.open();
		return db;
	}, "STORAGE_OPEN_FAILED");
}
