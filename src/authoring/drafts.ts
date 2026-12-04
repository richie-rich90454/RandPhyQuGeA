import { fail, ok, type Result } from "../core/result";
import { localId } from "../core/ids";
import type { AuthoringDraft } from "../storage/types";
import {
	formatValidationIssues,
	validateCollection,
	validateLesson,
	validateQuestion,
	type ValidationReport
} from "./validation";

export type DraftKind = AuthoringDraft["kind"];

export function validateDraftPayload(kind: DraftKind, payload: unknown): ValidationReport {
	switch (kind) {
		case "lesson":
			return validateLesson(payload);
		case "question":
			return validateQuestion(payload);
		case "collection":
			return validateCollection(payload);
		default:
			return {
				ok: false,
				issues: [{ severity: "error", code: "draft.kind", message: `Unknown draft kind "${String(kind)}".` }],
				errors: 1,
				warnings: 0
			};
	}
}

function storedValidation(validation: ValidationReport): AuthoringDraft["validation"] {
	return validation.issues
		.filter((entry) => entry.severity === "error" || entry.severity === "warning")
		.map((entry) => ({ severity: entry.severity === "error" ? "error" : "warning", message: entry.message }));
}

function draftFailure(validation: ValidationReport): Result<AuthoringDraft> {
	return fail(
		"DRAFT_INVALID",
		"validation",
		"The draft has validation errors and was not saved.",
		formatValidationIssues(validation),
		"Fix the listed issues before saving."
	);
}

export interface CreateDraftInput {
	readonly profileId: string;
	readonly kind: DraftKind;
	readonly title: string;
	readonly payload: unknown;
	readonly id?: string;
	readonly now?: string;
}

export function createDraft(input: CreateDraftInput): Result<AuthoringDraft> {
	if (!input.profileId) return fail("DRAFT_PROFILE_REQUIRED", "validation", "A profile is required to create a draft.");
	const title = input.title.trim();
	if (!title) return fail("DRAFT_TITLE_REQUIRED", "validation", "A draft title is required.");
	const validation = validateDraftPayload(input.kind, input.payload);
	if (!validation.ok) return draftFailure(validation);
	const draft: AuthoringDraft = {
		id: input.id ?? localId("draft"),
		profileId: input.profileId,
		kind: input.kind,
		title,
		updatedAt: input.now ?? new Date().toISOString(),
		payload: input.payload,
		validation: storedValidation(validation)
	};
	return ok(draft);
}

export interface UpdateDraftPatch {
	readonly title?: string;
	readonly payload?: unknown;
	readonly now?: string;
}

export function updateDraft(draft: AuthoringDraft, patch: UpdateDraftPatch): Result<AuthoringDraft> {
	const title = patch.title === undefined ? draft.title : patch.title.trim();
	if (!title) return fail("DRAFT_TITLE_REQUIRED", "validation", "A draft title is required.");
	const payload = patch.payload === undefined ? draft.payload : patch.payload;
	const validation = validateDraftPayload(draft.kind, payload);
	if (!validation.ok) return draftFailure(validation);
	return ok({
		...draft,
		title,
		payload,
		updatedAt: patch.now ?? new Date().toISOString(),
		validation: storedValidation(validation)
	});
}

export function validateDraft(draft: AuthoringDraft): ValidationReport {
	return validateDraftPayload(draft.kind, draft.payload);
}

export function draftIssues(draft: AuthoringDraft): AuthoringDraft["validation"] {
	return storedValidation(validateDraft(draft));
}
