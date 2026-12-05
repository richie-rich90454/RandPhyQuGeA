import { ok, type Result } from "../core/result";
import type { AttemptRecord, BackupEnvelope } from "../storage/types";
import { createBackup } from "../storage/backup";
import { listAttempts } from "../storage/repository";

function csvCell(value: string | number | boolean): string {
	const text = String(value);
	const guarded = /^[=+@]/.test(text) || (/^-/.test(text) && !/^-?\d/.test(text)) ? `'${text}` : text;
	return /[",\r\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

export function attemptsToCsv(attempts: readonly AttemptRecord[]): string {
	const header = [
		"id",
		"profileId",
		"questionId",
		"familyId",
		"seed",
		"submittedAt",
		"correct",
		"score",
		"maxScore",
		"difficulty",
		"objectiveIds",
		"errorCodes",
		"hintsUsed",
		"timeSpentSeconds",
		"mode"
	];
	const rows = attempts.map((attempt) =>
		[
			attempt.id,
			attempt.profileId,
			attempt.questionId,
			attempt.familyId,
			attempt.seed,
			attempt.submittedAt,
			attempt.correct,
			attempt.score,
			attempt.maxScore,
			attempt.difficulty,
			attempt.objectiveIds.join("|"),
			attempt.errorCodes.join("|"),
			attempt.hintsUsed,
			attempt.timeSpentSeconds,
			attempt.mode
		]
			.map(csvCell)
			.join(",")
	);
	return [header.join(","), ...rows].join("\r\n");
}

export async function exportAttemptsCsv(profileId: string): Promise<Result<string>> {
	const attempts = await listAttempts(profileId);
	if (!attempts.ok) return attempts;
	return ok(attemptsToCsv(attempts.value));
}

export function backupToJson(envelope: BackupEnvelope): string {
	return JSON.stringify(envelope, null, 2);
}

export async function profileBackupJson(profileId?: string): Promise<Result<string>> {
	const backup = await createBackup(profileId);
	if (!backup.ok) return backup;
	return ok(backupToJson(backup.value));
}
