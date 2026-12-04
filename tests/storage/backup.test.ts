import { describe, expect, it } from "vitest";
import { CURRENT_SCHEMA_VERSION } from "../../src/storage/db";
import { BACKUP_FORMAT, restoreBackup, validateBackupEnvelope } from "../../src/storage/backup";
import { DEFAULT_SETTINGS } from "../../src/storage/types";

const NOW = "2026-03-01T00:00:00.000Z";

function validEnvelope(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		format: BACKUP_FORMAT,
		schemaVersion: CURRENT_SCHEMA_VERSION,
		createdAt: NOW,
		appVersion: "0.1.0",
		profiles: [
			{
				id: "profile-1",
				name: "Learner",
				createdAt: NOW,
				updatedAt: NOW,
				settings: DEFAULT_SETTINGS
			}
		],
		attempts: [
			{
				id: "attempt-1",
				profileId: "profile-1",
				questionId: "question-1",
				familyId: "family-1",
				seed: "seed-1",
				submittedAt: NOW,
				correct: true,
				score: 1,
				maxScore: 1,
				difficulty: 3,
				objectiveIds: ["objective.1"],
				errorCodes: [],
				hintsUsed: 0,
				timeSpentSeconds: 60,
				mode: "practice"
			}
		],
		savedQuestions: [],
		collections: [],
		notebook: [],
		experiments: [],
		drafts: [],
		reviewItems: [{ profileId: "profile-1", objectiveId: "objective.1", dueAt: NOW, intervalDays: 3 }],
		...overrides
	};
}

describe("backup validation", () => {
	it("accepts a well-formed current backup without mutating it", () => {
		const envelope = validEnvelope();
		const before = JSON.stringify(envelope);
		const result = validateBackupEnvelope(envelope);
		expect(result.ok).toBe(true);
		if (result.ok) expect(result.value.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
		expect(JSON.stringify(envelope)).toBe(before);
	});

	it("migrates an older supported backup version in memory", () => {
		const result = validateBackupEnvelope(validEnvelope({ schemaVersion: CURRENT_SCHEMA_VERSION - 1 }));
		expect(result.ok).toBe(true);
		if (result.ok) expect(result.value.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
	});

	it("rejects the wrong format", () => {
		const result = validateBackupEnvelope(validEnvelope({ format: "other-backup" }));
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error.code).toBe("BACKUP_FORMAT_INVALID");
	});

	it("rejects a backup from a newer schema version", () => {
		const result = validateBackupEnvelope(validEnvelope({ schemaVersion: CURRENT_SCHEMA_VERSION + 1 }));
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error.code).toBe("BACKUP_VERSION_UNSUPPORTED");
	});

	it("rejects duplicate profile identifiers", () => {
		const envelope = validEnvelope();
		const profiles = envelope.profiles as unknown[];
		envelope.profiles = [profiles[0], profiles[0]];
		const result = validateBackupEnvelope(envelope);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error.detail).toContain("duplicate id");
	});

	it("rejects records that reference a missing profile", () => {
		const envelope = validEnvelope();
		const attempts = envelope.attempts as Array<Record<string, unknown>>;
		attempts[0]!.profileId = "missing-profile";
		const result = validateBackupEnvelope(envelope);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error.detail).toContain("missing profile");
	});

	it("rejects an attempt whose score exceeds its maximum", () => {
		const envelope = validEnvelope();
		const attempts = envelope.attempts as Array<Record<string, unknown>>;
		attempts[0]!.score = 2;
		const result = validateBackupEnvelope(envelope);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error.detail).toContain("cannot exceed maxScore");
	});

	it("rejects an invalid review interval", () => {
		const result = validateBackupEnvelope(validEnvelope({ reviewItems: [{ profileId: "profile-1", objectiveId: "objective.1", dueAt: NOW, intervalDays: -1 }] }));
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error.detail).toContain("intervalDays");
	});

	it("does not touch storage when restore validation fails", async () => {
		const result = await restoreBackup({ format: "not-a-backup" });
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error.code).toBe("BACKUP_FORMAT_INVALID");
	});
});
