import type { DiagramSpec } from "../content/types";
import { parseMath } from "../math/parse";
import type { PhysicsSolution } from "../physics/validation";
import { parseUnit } from "../units/parse";
import type { Rng } from "../core/rng";
import type { AlternativeSolution, AnswerSpec, GeneratedQuestion, GenerationAudit, GenerationContext, QuestionChoice, QuestionFamily, QuestionFormat, RubricCriterion, SolutionStep } from "./types";
export interface ChoiceDraft {
	readonly content: string;
	readonly rationale: string;
}
export interface ChoiceSet {
	readonly choices: QuestionChoice[];
	readonly correctIds: string[];
}
export function choiceSet(rng: Rng, correct: ChoiceDraft, distractors: readonly ChoiceDraft[]): ChoiceSet {
	if (distractors.length !== 3) throw new Error("A four-option multiple-choice question needs exactly three distractors.");
	const drafts = rng.shuffle([{ ...correct, correct: true }, ...distractors.map((entry) => ({ ...entry, correct: false }))]);
	const labels = ["a", "b", "c", "d"];
	const choices = drafts.map((entry, index) => ({ id: labels[index]!, content: entry.content, rationale: entry.rationale }));
	const correctIds = choices.filter((_, index) => drafts[index]!.correct).map((entry) => entry.id);
	return { choices, correctIds };
}
export interface QuestionBuildSpec {
	readonly suffix: string;
	readonly title: string;
	readonly prompt: string;
	readonly format: QuestionFormat;
	readonly choices?: readonly QuestionChoice[];
	readonly answer: AnswerSpec;
	readonly hints: readonly string[];
	readonly steps: readonly SolutionStep[];
	readonly finalAnswer: string;
	readonly finalLatex?: string;
	readonly alternatives?: readonly AlternativeSolution[];
	readonly misconceptions: readonly { readonly statement: string; readonly correction: string }[];
	readonly verification: string;
	readonly difficulty: number;
	readonly parameters: Readonly<Record<string, number | string>>;
	readonly validation?: readonly string[];
	readonly rubric?: readonly RubricCriterion[];
	readonly tags?: readonly string[];
	readonly diagram?: DiagramSpec;
	readonly curriculumNotes?: readonly string[];
}
export function buildQuestion(context: GenerationContext, family: QuestionFamily, spec: QuestionBuildSpec): GeneratedQuestion {
	const difficulty = Math.min(1, Math.max(0, spec.difficulty));
	const rubric = spec.rubric ?? [{ id: "answer", description: "Correct final answer with a physically meaningful sign and unit.", points: 1 }];
	return {
		id: `${family.id}.${context.seed}.${difficulty.toFixed(2)}.${spec.suffix}`,
		familyId: family.id,
		title: spec.title,
		prompt: spec.prompt,
		format: spec.format,
		choices: spec.choices,
		answer: spec.answer,
		hints: spec.hints,
		solution: {
			steps: spec.steps,
			finalAnswer: spec.finalAnswer,
			finalLatex: spec.finalLatex,
			alternatives: spec.alternatives ?? [],
			misconceptions: spec.misconceptions,
			verification: spec.verification
		},
		rubric,
		difficulty,
		unitIds: family.unitIds,
		topicIds: family.topicIds,
		objectiveIds: family.objectiveIds,
		conceptIds: family.conceptIds,
		tags: spec.tags ?? [],
		diagram: spec.diagram,
		provenance: {
			generator: family.id,
			familyVersion: family.version,
			contentVersion: context.contentVersion,
			seed: context.seed,
			createdAt: "2026-12-04T00:00:00.000Z",
			modelKind: family.modelKind,
			parameters: { ...spec.parameters, difficulty: Number(difficulty.toFixed(3)) },
			validation: ["finite-answer", "unit-dimension", "physical-admissibility", ...(spec.validation ?? [])]
		},
		curriculumNotes: spec.curriculumNotes
	};
}
export function requireValidSolution<T>(solution: PhysicsSolution<T>, label: string): T {
	if (!solution.valid) {
		const messages = solution.findings.filter((entry) => entry.severity === "error").map((entry) => `${entry.code}: ${entry.message}`).join("; ");
		throw new Error(`${label} failed physical validation: ${messages}`);
	}
	return solution.result;
}
type AuditIssue = { readonly code: string; readonly severity: "error" | "warning"; readonly message: string };
function hasText(value: string | undefined): boolean {
	return typeof value === "string" && value.trim().length > 0;
}
function auditAnswer(answer: AnswerSpec, format: QuestionFormat, choices: readonly QuestionChoice[] | undefined, issues: AuditIssue[], label: string): void {
	switch (answer.type) {
		case "numeric": {
			if (!Number.isFinite(answer.value)) issues.push({ code: "ANSWER_NOT_FINITE", severity: "error", message: `${label} numeric answer is not finite.` });
			if (!hasText(answer.unit)) issues.push({ code: "ANSWER_NO_UNIT", severity: "error", message: `${label} numeric answer has no unit.` });
			else if (!parseUnit(answer.unit).ok) issues.push({ code: "ANSWER_UNIT_UNPARSEABLE", severity: "error", message: `${label} unit "${answer.unit}" cannot be parsed.` });
			if (!(answer.toleranceRelative > 0) || !Number.isFinite(answer.toleranceRelative)) issues.push({ code: "ANSWER_TOLERANCE", severity: "error", message: `${label} numeric tolerance must be a positive finite number.` });
			if (!Number.isInteger(answer.sigFigs) || answer.sigFigs < 1 || answer.sigFigs > 6) issues.push({ code: "ANSWER_SIG_FIGS", severity: "error", message: `${label} sigFigs must be an integer from 1 to 6.` });
			if (format !== "numeric" && format !== "free-response") issues.push({ code: "FORMAT_ANSWER_MISMATCH", severity: "error", message: `${label} has a numeric answer but format "${format}".` });
			break;
		}
		case "symbolic": {
			if (!hasText(answer.expression)) issues.push({ code: "ANSWER_NO_EXPRESSION", severity: "error", message: `${label} symbolic answer has no expression.` });
			else {
				const parsed = parseMath(answer.expression);
				if (!parsed.ok) issues.push({ code: "ANSWER_EXPRESSION_INVALID", severity: "error", message: `${label} expression does not parse: ${parsed.error.message}` });
			}
			if (!hasText(answer.latex)) issues.push({ code: "ANSWER_NO_LATEX", severity: "warning", message: `${label} symbolic answer has no LaTeX form.` });
			if (answer.variables.length === 0) issues.push({ code: "ANSWER_NO_VARIABLES", severity: "warning", message: `${label} symbolic answer lists no variables.` });
			for (const variable of answer.variables) {
				if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(variable)) issues.push({ code: "ANSWER_VARIABLE_NAME", severity: "error", message: `${label} variable "${variable}" is not a valid symbol.` });
			}
			if (format !== "symbolic" && format !== "free-response") issues.push({ code: "FORMAT_ANSWER_MISMATCH", severity: "error", message: `${label} has a symbolic answer but format "${format}".` });
			break;
		}
		case "choice": {
			if ((format === "multiple-choice" || format === "multi-select") && (!choices || choices.length === 0)) issues.push({ code: "CHOICE_MISSING", severity: "error", message: `${label} choice answer has no choices.` });
			if (answer.correctIds.length === 0) issues.push({ code: "CHOICE_NO_CORRECT", severity: "error", message: `${label} choice answer has no correct id.` });
			const ids = new Set((choices ?? []).map((entry) => entry.id));
			if (choices && choices.length > 0) {
				for (const id of answer.correctIds) {
					if (!ids.has(id)) issues.push({ code: "CHOICE_UNKNOWN_CORRECT", severity: "error", message: `${label} correct id "${id}" is not among the choices.` });
				}
			}
			if (format === "multiple-choice" && answer.correctIds.length !== 1) issues.push({ code: "MCQ_CORRECT_COUNT", severity: "error", message: `${label} multiple-choice answer must have exactly one correct id.` });
			if (format === "multi-select" && answer.correctIds.length < 1) issues.push({ code: "MULTI_CORRECT_COUNT", severity: "error", message: `${label} multi-select answer must have at least one correct id.` });
			if (format !== "multiple-choice" && format !== "multi-select" && format !== "free-response") issues.push({ code: "FORMAT_ANSWER_MISMATCH", severity: "error", message: `${label} has a choice answer but format "${format}".` });
			if (format === "multiple-choice" || format === "multi-select") {
				const seen = new Set<string>();
				for (const choice of choices ?? []) {
					if (!hasText(choice.id)) issues.push({ code: "CHOICE_EMPTY_ID", severity: "error", message: `${label} has a choice with an empty id.` });
					if (seen.has(choice.id)) issues.push({ code: "CHOICE_DUPLICATE_ID", severity: "error", message: `${label} has duplicate choice id "${choice.id}".` });
					seen.add(choice.id);
					if (!hasText(choice.content)) issues.push({ code: "CHOICE_EMPTY_CONTENT", severity: "error", message: `${label} choice "${choice.id}" has no content.` });
					if (!hasText(choice.rationale)) issues.push({ code: "CHOICE_NO_RATIONALE", severity: "warning", message: `${label} choice "${choice.id}" has no rationale.` });
				}
			}
			break;
		}
		case "qualitative": {
			if (answer.rubricOnly !== true) issues.push({ code: "FR_QUALITATIVE_FLAG", severity: "error", message: `${label} qualitative answer must be rubric-only.` });
			if (!hasText(answer.exemplar)) issues.push({ code: "FR_QUALITATIVE_EXEMPLAR", severity: "error", message: `${label} qualitative answer needs an exemplar.` });
			break;
		}
		case "free-response": {
			if (format !== "free-response") issues.push({ code: "FORMAT_ANSWER_MISMATCH", severity: "error", message: `${label} has a free-response answer but format "${format}".` });
			if (answer.parts.length === 0) issues.push({ code: "FR_NO_PARTS", severity: "error", message: `${label} free-response answer has no parts.` });
			const seen = new Set<string>();
			for (const part of answer.parts) {
				if (!hasText(part.id)) issues.push({ code: "FR_PART_ID", severity: "error", message: `${label} has a free-response part with no id.` });
				if (seen.has(part.id)) issues.push({ code: "FR_DUPLICATE_PART", severity: "error", message: `${label} has duplicate part id "${part.id}".` });
				seen.add(part.id);
				if (!hasText(part.prompt)) issues.push({ code: "FR_PART_PROMPT", severity: "error", message: `${label} part "${part.id}" has no prompt.` });
				if (!(part.points > 0)) issues.push({ code: "FR_PART_POINTS", severity: "error", message: `${label} part "${part.id}" must have positive points.` });
				if (!hasText(part.rubric[0]?.description)) issues.push({ code: "FR_PART_RUBRIC", severity: "warning", message: `${label} part "${part.id}" has no rubric criteria.` });
				if (part.answer.type === "qualitative") {
					if (part.answer.rubricOnly !== true) issues.push({ code: "FR_QUALITATIVE_FLAG", severity: "error", message: `${label} qualitative part "${part.id}" must be rubric-only.` });
					if (!hasText(part.answer.exemplar)) issues.push({ code: "FR_QUALITATIVE_EXEMPLAR", severity: "error", message: `${label} qualitative part "${part.id}" needs an exemplar.` });
					if (part.rubric.length === 0) issues.push({ code: "FR_QUALITATIVE_RUBRIC", severity: "error", message: `${label} qualitative part "${part.id}" needs a rubric.` });
				} else {
					auditAnswer(part.answer, "free-response", undefined, issues, `${label} part "${part.id}"`);
				}
			}
			break;
		}
	}
}
export function validateQuestion(input: unknown): GenerationAudit {
	const issues: AuditIssue[] = [];
	if (!input || typeof input !== "object") {
		return { questionId: "", passed: false, issues: [{ code: "QUESTION_SHAPE", severity: "error", message: "The question must be an object." }] };
	}
	const question = input as GeneratedQuestion;
	if (
		!question.answer ||
		typeof question.answer !== "object" ||
		!question.solution ||
		typeof question.solution !== "object" ||
		!question.provenance ||
		typeof question.provenance !== "object" ||
		!Array.isArray(question.hints) ||
		!Array.isArray(question.unitIds) ||
		!Array.isArray(question.topicIds) ||
		!Array.isArray(question.objectiveIds) ||
		!Array.isArray(question.conceptIds) ||
		!Array.isArray(question.tags) ||
		!Array.isArray(question.rubric) ||
		!Array.isArray(question.solution.steps) ||
		!Array.isArray(question.solution.misconceptions)
	) {
		return { questionId: typeof question.id === "string" ? question.id : "", passed: false, issues: [{ code: "QUESTION_SHAPE", severity: "error", message: "The question is missing required structural fields." }] };
	}
	if (!hasText(question.id)) issues.push({ code: "QUESTION_ID", severity: "error", message: "The question has no id." });
	if (!hasText(question.familyId)) issues.push({ code: "FAMILY_ID", severity: "error", message: "The question has no family id." });
	if (!hasText(question.title)) issues.push({ code: "TITLE", severity: "error", message: "The question has no title." });
	if (!hasText(question.prompt)) issues.push({ code: "PROMPT", severity: "error", message: "The question has no prompt." });
	if (!Number.isFinite(question.difficulty) || question.difficulty < 0 || question.difficulty > 1) issues.push({ code: "DIFFICULTY_RANGE", severity: "error", message: "Difficulty must lie between 0 and 1." });
	if (!hasText(question.answer.type)) issues.push({ code: "ANSWER_TYPE", severity: "error", message: "The answer has no type." });
	if (question.format === "numeric" && question.answer.type !== "numeric") issues.push({ code: "FORMAT_ANSWER_MISMATCH", severity: "error", message: "A numeric question must have a numeric answer." });
	if (question.format === "symbolic" && question.answer.type !== "symbolic") issues.push({ code: "FORMAT_ANSWER_MISMATCH", severity: "error", message: "A symbolic question must have a symbolic answer." });
	if ((question.format === "multiple-choice" || question.format === "multi-select") && question.answer.type !== "choice") issues.push({ code: "FORMAT_ANSWER_MISMATCH", severity: "error", message: "A choice question must have a choice answer." });
	if (question.format === "free-response" && question.answer.type !== "free-response") issues.push({ code: "FORMAT_ANSWER_MISMATCH", severity: "error", message: "A free-response question must have a free-response answer." });
	auditAnswer(question.answer, question.format, question.choices, issues, "The");
	if ((question.format === "multiple-choice" || question.format === "multi-select") && (!question.choices || question.choices.length < 2)) issues.push({ code: "CHOICES_MISSING", severity: "error", message: "A choice question needs at least two choices." });
	if ((question.format === "multiple-choice" || question.format === "multi-select") && question.choices && question.choices.length !== 4) issues.push({ code: "CHOICE_COUNT", severity: "error", message: "Generated choice questions must offer exactly four options." });
	if (question.format !== "multiple-choice" && question.format !== "multi-select" && question.choices && question.choices.length > 0) issues.push({ code: "UNUSED_CHOICES", severity: "warning", message: "Choices are present on a non-choice question." });
	if (question.hints.length === 0) issues.push({ code: "NO_HINTS", severity: "error", message: "The question has no hints." });
	else if (question.hints.length < 2) issues.push({ code: "FEW_HINTS", severity: "warning", message: "Progressive hints are expected; only one hint is present." });
	for (const hint of question.hints) if (!hasText(hint)) issues.push({ code: "EMPTY_HINT", severity: "error", message: "A hint is empty." });
	if (question.solution.steps.length === 0) issues.push({ code: "NO_SOLUTION_STEPS", severity: "error", message: "The solution has no steps." });
	else if (question.solution.steps.length < 2) issues.push({ code: "FEW_SOLUTION_STEPS", severity: "warning", message: "A solution graph should have at least two steps." });
	for (const step of question.solution.steps) {
		if (!hasText(step.id) || !hasText(step.title) || !hasText(step.explanation)) issues.push({ code: "SOLUTION_STEP", severity: "error", message: "A solution step is missing its id, title, or explanation." });
	}
	if (!hasText(question.solution.finalAnswer)) issues.push({ code: "NO_FINAL_ANSWER", severity: "error", message: "The solution has no final answer." });
	if (!hasText(question.solution.verification)) issues.push({ code: "NO_VERIFICATION", severity: "error", message: "The solution has no verification." });
	if (question.solution.misconceptions.length === 0) issues.push({ code: "NO_MISCONCEPTIONS", severity: "warning", message: "No misconception targets are recorded." });
	if (question.rubric.length === 0) issues.push({ code: "NO_RUBRIC", severity: "warning", message: "The question has no rubric." });
	if (question.unitIds.length === 0) issues.push({ code: "NO_UNIT_IDS", severity: "error", message: "The question has no unit ids." });
	for (const unitId of question.unitIds) if (!/^ap1\.u[1-8]$/.test(unitId)) issues.push({ code: "UNIT_ID_FORMAT", severity: "error", message: `Unit id "${unitId}" does not match the AP Physics 1 scheme.` });
	if (question.topicIds.length === 0) issues.push({ code: "NO_TOPIC_IDS", severity: "error", message: "The question has no topic ids." });
	for (const topicId of question.topicIds) if (!/^ap1\.u[1-8]\.t[1-9]$/.test(topicId)) issues.push({ code: "TOPIC_ID_FORMAT", severity: "error", message: `Topic id "${topicId}" does not match the AP Physics 1 scheme.` });
	if (question.objectiveIds.length === 0) issues.push({ code: "NO_OBJECTIVE_IDS", severity: "error", message: "The question has no objective ids." });
	for (const objectiveId of question.objectiveIds) if (!/^ap1\.u[1-8]\.t[1-9]\.o[1-9][0-9]*$/.test(objectiveId)) issues.push({ code: "OBJECTIVE_ID_FORMAT", severity: "error", message: `Objective id "${objectiveId}" does not match the AP Physics 1 scheme.` });
	if (question.conceptIds.length === 0) issues.push({ code: "NO_CONCEPT_IDS", severity: "warning", message: "The question has no concept ids." });
	if (question.tags.length === 0) issues.push({ code: "NO_TAGS", severity: "warning", message: "The question has no tags." });
	if (!hasText(question.provenance.seed)) issues.push({ code: "PROVENANCE_SEED", severity: "error", message: "The provenance seed is empty." });
	if (question.provenance.generator !== question.familyId) issues.push({ code: "PROVENANCE_FAMILY", severity: "error", message: "The provenance generator does not match the family id." });
	if (!hasText(question.provenance.familyVersion)) issues.push({ code: "PROVENANCE_VERSION", severity: "error", message: "The family version is empty." });
	if (!hasText(question.provenance.contentVersion)) issues.push({ code: "PROVENANCE_CONTENT_VERSION", severity: "error", message: "The content version is empty." });
	if (!hasText(question.provenance.createdAt)) issues.push({ code: "PROVENANCE_CREATED", severity: "error", message: "The creation timestamp is empty." });
	if (!hasText(question.provenance.modelKind)) issues.push({ code: "PROVENANCE_MODEL", severity: "error", message: "The model kind is empty." });
	if (!Array.isArray(question.provenance.validation) || question.provenance.validation.length === 0) issues.push({ code: "PROVENANCE_VALIDATION", severity: "warning", message: "No validation tags are recorded." });
	if (!question.id.includes(question.provenance.seed)) issues.push({ code: "ID_SEED", severity: "warning", message: "The question id does not include the provenance seed." });
	return { questionId: question.id, passed: !issues.some((entry) => entry.severity === "error"), issues };
}
