import { issue, type ValidationIssue } from "../core/result";
import { parseMath } from "../math/parse";
import { parseUnit } from "../units/parse";
import type { ContentPackage, ContentPackageManifest } from "../storage/types";

export const SUPPORTED_PACKAGE_SCHEMA_VERSION = 1;
export const PACKAGE_FORMAT = "randphyqugea-package";

export interface ValidationReport {
	readonly ok: boolean;
	readonly issues: readonly ValidationIssue[];
	readonly errors: number;
	readonly warnings: number;
}

function report(issues: readonly ValidationIssue[]): ValidationReport {
	const errors = issues.filter((entry) => entry.severity === "error").length;
	const warnings = issues.filter((entry) => entry.severity === "warning").length;
	return { ok: errors === 0, issues, errors, warnings };
}

export function formatValidationIssues(validation: ValidationReport, limit = 12): string {
	return validation.issues
		.slice(0, limit)
		.map((entry) => `[${entry.severity}] ${entry.message}`)
		.join(" ");
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function textField(record: Record<string, unknown>, field: string, path: string, issues: ValidationIssue[], required = true): string {
	const value = record[field];
	if (value === undefined) {
		if (required) issues.push(issue("error", `${path}.${field}`, `${path}.${field} is required.`));
		return "";
	}
	if (typeof value !== "string") {
		issues.push(issue("error", `${path}.${field}`, `${path}.${field} must be a string.`));
		return "";
	}
	if (required && value.trim().length === 0) {
		issues.push(issue("error", `${path}.${field}`, `${path}.${field} must not be empty.`));
		return "";
	}
	return value;
}

function numberField(
	record: Record<string, unknown>,
	field: string,
	path: string,
	issues: ValidationIssue[],
	options: { readonly required?: boolean; readonly minimum?: number; readonly maximum?: number; readonly integer?: boolean } = {}
): number {
	const value = record[field];
	if (value === undefined) {
		if (options.required !== false) issues.push(issue("error", `${path}.${field}`, `${path}.${field} is required.`));
		return Number.NaN;
	}
	if (typeof value !== "number" || !Number.isFinite(value)) {
		issues.push(issue("error", `${path}.${field}`, `${path}.${field} must be a finite number.`));
		return Number.NaN;
	}
	if (options.integer && !Number.isInteger(value)) issues.push(issue("error", `${path}.${field}`, `${path}.${field} must be an integer.`));
	if (options.minimum !== undefined && value < options.minimum) issues.push(issue("error", `${path}.${field}`, `${path}.${field} must be at least ${options.minimum}.`));
	if (options.maximum !== undefined && value > options.maximum) issues.push(issue("error", `${path}.${field}`, `${path}.${field} must be at most ${options.maximum}.`));
	return value;
}

function stringArray(
	record: Record<string, unknown>,
	field: string,
	path: string,
	issues: ValidationIssue[],
	options: { readonly required?: boolean; readonly nonEmpty?: boolean } = {}
): readonly string[] {
	const value = record[field];
	if (value === undefined) {
		if (options.required) issues.push(issue("error", `${path}.${field}`, `${path}.${field} is required.`));
		return [];
	}
	if (!Array.isArray(value) || !value.every((entry) => typeof entry === "string")) {
		issues.push(issue("error", `${path}.${field}`, `${path}.${field} must be an array of strings.`));
		return [];
	}
	if (options.nonEmpty && value.length === 0) issues.push(issue("error", `${path}.${field}`, `${path}.${field} must contain at least one entry.`));
	return value;
}

function objectField(record: Record<string, unknown>, field: string, path: string, issues: ValidationIssue[]): Record<string, unknown> | null {
	const value = record[field];
	if (!isRecord(value)) {
		issues.push(issue("error", `${path}.${field}`, `${path}.${field} must be an object.`));
		return null;
	}
	return value;
}

function arrayField(record: Record<string, unknown>, field: string, path: string, issues: ValidationIssue[]): unknown[] {
	const value = record[field];
	if (!Array.isArray(value)) {
		issues.push(issue("error", `${path}.${field}`, `${path}.${field} must be an array.`));
		return [];
	}
	return value;
}

function prefixIssues(prefix: string, nested: ValidationReport): ValidationIssue[] {
	return nested.issues.map((entry) => issue(entry.severity, entry.code, `${prefix}: ${entry.message}`));
}

export function validateMathExpression(expression: string): ValidationIssue[] {
	if (!expression.trim()) return [issue("error", "math.empty", "The mathematical expression is empty.")];
	const parsed = parseMath(expression);
	if (parsed.ok) return [];
	return [issue("error", "math.parse", `Invalid mathematical expression: ${parsed.error.message}${parsed.error.detail ? ` ${parsed.error.detail}` : ""}`)];
}

export function validateUnitString(unit: string): ValidationIssue[] {
	if (!unit.trim()) return [];
	const parsed = parseUnit(unit);
	if (parsed.ok) return [];
	return [issue("error", "unit.parse", `Invalid unit: ${parsed.error.message}${parsed.error.detail ? ` ${parsed.error.detail}` : ""}`)];
}

function checkExpression(record: Record<string, unknown>, field: string, path: string, issues: ValidationIssue[], required = true): void {
	const value = textField(record, field, path, issues, required);
	if (!value) return;
	issues.push(...validateMathExpression(value).map((entry) => issue(entry.severity, `${path}.${field}.${entry.code}`, `${path}.${field}: ${entry.message}`)));
}

function checkDisplayMath(record: Record<string, unknown>, field: string, path: string, issues: ValidationIssue[], required = true): void {
	const value = textField(record, field, path, issues, required);
	if (!value) return;
	const equationCount = (value.match(/=/g) ?? []).length;
	if (value.includes("\\") || /['′]/.test(value) || equationCount > 1 || /[^\x00-\x7F]/.test(value)) {
		const opens = (value.match(/{/g) ?? []).length;
		const closes = (value.match(/}/g) ?? []).length;
		if (opens !== closes) issues.push(issue("error", `${path}.${field}`, `${path}.${field} has unbalanced braces.`));
		return;
	}
	issues.push(...validateMathExpression(value).map((entry) => issue(entry.severity, `${path}.${field}.${entry.code}`, `${path}.${field}: ${entry.message}`)));
}

function checkUnit(record: Record<string, unknown>, field: string, path: string, issues: ValidationIssue[]): void {
	const value = textField(record, field, path, issues, true);
	if (!value) return;
	issues.push(...validateUnitString(value).map((entry) => issue(entry.severity, `${path}.${field}.${entry.code}`, `${path}.${field}: ${entry.message}`)));
}

function validateRubric(value: unknown, path: string, issues: ValidationIssue[]): void {
	if (!Array.isArray(value)) {
		issues.push(issue("error", path, `${path} must be an array.`));
		return;
	}
	const seen = new Set<string>();
	for (const [index, entry] of value.entries()) {
		const entryPath = `${path}[${index}]`;
		if (!isRecord(entry)) {
			issues.push(issue("error", entryPath, `${entryPath} must be an object.`));
			continue;
		}
		const id = textField(entry, "id", entryPath, issues);
		if (id && seen.has(id)) issues.push(issue("error", `${entryPath}.id`, `${entryPath}.id duplicates "${id}".`));
		seen.add(id);
		textField(entry, "description", entryPath, issues);
		numberField(entry, "points", entryPath, issues, { minimum: 0 });
	}
}

function validateChoiceSet(value: unknown, path: string, issues: ValidationIssue[], required: boolean): void {
	if (value === undefined && !required) return;
	if (!Array.isArray(value) || value.length < 2) {
		issues.push(issue("error", path, `${path} must contain at least two choices.`));
		return;
	}
	const seen = new Set<string>();
	for (const [index, entry] of value.entries()) {
		const entryPath = `${path}[${index}]`;
		if (!isRecord(entry)) {
			issues.push(issue("error", entryPath, `${entryPath} must be an object.`));
			continue;
		}
		const id = textField(entry, "id", entryPath, issues);
		if (id && seen.has(id)) issues.push(issue("error", `${entryPath}.id`, `${entryPath}.id duplicates "${id}".`));
		seen.add(id);
		textField(entry, "content", entryPath, issues);
		textField(entry, "rationale", entryPath, issues, false);
	}
}

function validateAnswer(value: unknown, path: string, issues: ValidationIssue[], allowFreeResponse: boolean): void {
	if (!isRecord(value)) {
		issues.push(issue("error", path, `${path} must be an object.`));
		return;
	}
	const type = textField(value, "type", path, issues);
	switch (type) {
		case "numeric":
			numberField(value, "value", path, issues);
			checkUnit(value, "unit", path, issues);
			numberField(value, "toleranceRelative", path, issues, { minimum: 0, maximum: 1 });
			numberField(value, "sigFigs", path, issues, { minimum: 1, maximum: 6, integer: true });
			checkDisplayMath(value, "latex", path, issues, false);
			break;
		case "symbolic":
			checkExpression(value, "expression", path, issues);
			stringArray(value, "variables", path, issues, { required: true });
			checkDisplayMath(value, "latex", path, issues, true);
			stringArray(value, "conditions", path, issues);
			break;
		case "choice": {
			const correctIds = stringArray(value, "correctIds", path, issues, { required: true, nonEmpty: true });
			if (new Set(correctIds).size !== correctIds.length) issues.push(issue("error", `${path}.correctIds`, `${path}.correctIds must not contain duplicates.`));
			break;
		}
		case "qualitative":
			if (value.rubricOnly !== true) issues.push(issue("error", `${path}.rubricOnly`, `${path}.rubricOnly must be true.`));
			textField(value, "exemplar", path, issues);
			break;
		case "free-response": {
			if (!allowFreeResponse) {
				issues.push(issue("error", `${path}.type`, `${path} cannot contain nested free-response parts.`));
				break;
			}
			const parts = arrayField(value, "parts", path, issues);
			if (parts.length === 0) issues.push(issue("error", `${path}.parts`, `${path}.parts must contain at least one part.`));
			const seen = new Set<string>();
			for (const [index, part] of parts.entries()) {
				const partPath = `${path}.parts[${index}]`;
				if (!isRecord(part)) {
					issues.push(issue("error", partPath, `${partPath} must be an object.`));
					continue;
				}
				const id = textField(part, "id", partPath, issues);
				if (id && seen.has(id)) issues.push(issue("error", `${partPath}.id`, `${partPath}.id duplicates "${id}".`));
				seen.add(id);
				textField(part, "prompt", partPath, issues);
				numberField(part, "points", partPath, issues, { required: true, minimum: 0 });
				validateAnswer(part.answer, `${partPath}.answer`, issues, false);
				validateRubric(part.rubric, `${partPath}.rubric`, issues);
			}
			break;
		}
		default:
			issues.push(issue("error", `${path}.type`, `${path}.type must be numeric, symbolic, choice, qualitative, or free-response.`));
	}
}

export function validateQuestion(value: unknown): ValidationReport {
	const issues: ValidationIssue[] = [];
	if (!isRecord(value)) return report([issue("error", "question.shape", "A question must be an object.")]);
	textField(value, "id", "question", issues);
	textField(value, "familyId", "question", issues);
	textField(value, "title", "question", issues);
	textField(value, "prompt", "question", issues);
	const format = textField(value, "format", "question", issues);
	const allowedFormats = ["numeric", "symbolic", "multiple-choice", "multi-select", "free-response"];
	if (format && !allowedFormats.includes(format)) issues.push(issue("error", "question.format", `question.format must be one of ${allowedFormats.join(", ")}.`));
	const choiceFormat = format === "multiple-choice" || format === "multi-select";
	validateChoiceSet(value.choices, "question.choices", issues, choiceFormat);
	numberField(value, "difficulty", "question", issues, { required: true, minimum: 0, maximum: 5 });
	stringArray(value, "hints", "question", issues, { required: true });
	stringArray(value, "unitIds", "question", issues, { required: true });
	stringArray(value, "topicIds", "question", issues, { required: true });
	const objectiveIds = stringArray(value, "objectiveIds", "question", issues, { required: true });
	if (objectiveIds.length === 0) issues.push(issue("warning", "question.objectiveIds", "The question does not map to any learning objective."));
	stringArray(value, "conceptIds", "question", issues, { required: true });
	stringArray(value, "tags", "question", issues, { required: true });
	const answer = objectField(value, "answer", "question", issues);
	if (answer) {
		validateAnswer(answer, "question.answer", issues, true);
		const expected: Record<string, string> = {
			numeric: "numeric",
			symbolic: "symbolic",
			"multiple-choice": "choice",
			"multi-select": "choice",
			"free-response": "free-response"
		};
		if (format && expected[format] && answer.type !== expected[format]) {
			issues.push(issue("error", "question.answer.type", `question.answer.type must be "${expected[format]}" for format "${format}".`));
		}
		if (answer.type === "choice" && choiceFormat) {
			const correctIds = Array.isArray(answer.correctIds) ? answer.correctIds : [];
			const choiceIds = new Set(
				(Array.isArray(value.choices) ? value.choices : [])
					.filter((entry): entry is Record<string, unknown> => isRecord(entry))
					.map((entry) => entry.id)
					.filter((entry): entry is string => typeof entry === "string")
			);
			for (const id of correctIds) {
				if (typeof id === "string" && !choiceIds.has(id)) issues.push(issue("error", "question.answer.correctIds", `Correct choice "${id}" does not exist in question.choices.`));
			}
			if (format === "multiple-choice" && correctIds.length !== 1) issues.push(issue("error", "question.answer.correctIds", "A single-answer multiple-choice question must have exactly one correct choice."));
			if (format === "multi-select" && correctIds.length < 1) issues.push(issue("error", "question.answer.correctIds", "A multi-select question must have at least one correct choice."));
		}
	}
	const solution = objectField(value, "solution", "question", issues);
	if (solution) {
		const steps = arrayField(solution, "steps", "question.solution", issues);
		for (const [index, step] of steps.entries()) {
			const stepPath = `question.solution.steps[${index}]`;
			if (!isRecord(step)) {
				issues.push(issue("error", stepPath, `${stepPath} must be an object.`));
				continue;
			}
			textField(step, "id", stepPath, issues);
			textField(step, "title", stepPath, issues);
			textField(step, "explanation", stepPath, issues);
			checkDisplayMath(step, "latex", stepPath, issues, false);
		}
		textField(solution, "finalAnswer", "question.solution", issues);
		checkDisplayMath(solution, "finalLatex", "question.solution", issues, false);
		const alternatives = arrayField(solution, "alternatives", "question.solution", issues);
		for (const [index, alternative] of alternatives.entries()) {
			const alternativePath = `question.solution.alternatives[${index}]`;
			if (!isRecord(alternative)) {
				issues.push(issue("error", alternativePath, `${alternativePath} must be an object.`));
				continue;
			}
			textField(alternative, "title", alternativePath, issues);
			arrayField(alternative, "steps", alternativePath, issues);
		}
		const misconceptions = arrayField(solution, "misconceptions", "question.solution", issues);
		for (const [index, misconception] of misconceptions.entries()) {
			const misconceptionPath = `question.solution.misconceptions[${index}]`;
			if (!isRecord(misconception)) {
				issues.push(issue("error", misconceptionPath, `${misconceptionPath} must be an object.`));
				continue;
			}
			textField(misconception, "statement", misconceptionPath, issues);
			textField(misconception, "correction", misconceptionPath, issues);
		}
		textField(solution, "verification", "question.solution", issues);
	}
	if (value.diagram !== undefined) validateDiagramSpec(value.diagram, "question.diagram", issues);
	validateRubric(value.rubric, "question.rubric", issues);
	if (format === "free-response" && Array.isArray(value.rubric) && value.rubric.length === 0) {
		issues.push(issue("warning", "question.rubric", "A free-response question should include a question-level rubric."));
	}
	const provenance = objectField(value, "provenance", "question", issues);
	if (provenance) {
		for (const field of ["generator", "familyVersion", "contentVersion", "seed", "createdAt", "modelKind"]) textField(provenance, field, "question.provenance", issues);
		if (typeof provenance.createdAt === "string" && Number.isNaN(Date.parse(provenance.createdAt))) {
			issues.push(issue("error", "question.provenance.createdAt", "question.provenance.createdAt must be a valid timestamp."));
		}
		if (!isRecord(provenance.parameters)) issues.push(issue("error", "question.provenance.parameters", "question.provenance.parameters must be an object."));
		stringArray(provenance, "validation", "question.provenance", issues, { required: true });
	}
	return report(issues);
}

const LESSON_BLOCK_KINDS = [
	"paragraph",
	"heading",
	"math",
	"list",
	"definition",
	"callout",
	"example",
	"diagram",
	"simulation",
	"practice",
	"table",
	"equation"
];

function validateDiagramSpec(value: unknown, path: string, issues: ValidationIssue[]): void {
	if (!isRecord(value)) {
		issues.push(issue("error", path, `${path} must be an object.`));
		return;
	}
	const kind = textField(value, "kind", path, issues);
	if (!kind) return;
	switch (kind) {
		case "free-body": {
			textField(value, "caption", path, issues);
			textField(value, "bodyLabel", path, issues);
			const forces = arrayField(value, "forces", path, issues);
			for (const [index, force] of forces.entries()) {
				const forcePath = `${path}.forces[${index}]`;
				if (!isRecord(force)) {
					issues.push(issue("error", forcePath, `${forcePath} must be an object.`));
					continue;
				}
				textField(force, "label", forcePath, issues);
				numberField(force, "angleDeg", forcePath, issues, { required: true });
				numberField(force, "magnitude", forcePath, issues, { required: true, minimum: 0 });
				textField(force, "color", forcePath, issues, false);
			}
			break;
		}
		case "incline": {
			textField(value, "caption", path, issues);
			numberField(value, "angleDeg", path, issues, { required: true });
			textField(value, "massLabel", path, issues, false);
			if (value.friction !== undefined && typeof value.friction !== "boolean") issues.push(issue("error", `${path}.friction`, `${path}.friction must be a boolean.`));
			break;
		}
		case "projectile":
			textField(value, "caption", path, issues);
			numberField(value, "speed", path, issues, { required: true });
			numberField(value, "angleDeg", path, issues, { required: true });
			numberField(value, "height", path, issues, { required: true });
			numberField(value, "gravity", path, issues, { required: false });
			break;
		case "spring":
			textField(value, "caption", path, issues);
			numberField(value, "amplitude", path, issues, { required: true });
			numberField(value, "phase", path, issues, { required: false });
			break;
		case "pendulum":
			textField(value, "caption", path, issues);
			numberField(value, "length", path, issues, { required: true });
			numberField(value, "angleDeg", path, issues, { required: true });
			break;
		case "motion-graph": {
			textField(value, "caption", path, issues);
			textField(value, "xLabel", path, issues);
			textField(value, "yLabel", path, issues);
			const series = arrayField(value, "series", path, issues);
			for (const [index, entry] of series.entries()) {
				const seriesPath = `${path}.series[${index}]`;
				if (!isRecord(entry)) {
					issues.push(issue("error", seriesPath, `${seriesPath} must be an object.`));
					continue;
				}
				textField(entry, "label", seriesPath, issues);
				const points = arrayField(entry, "points", seriesPath, issues);
				for (const [pointIndex, point] of points.entries()) {
					const pointPath = `${seriesPath}.points[${pointIndex}]`;
					if (!isRecord(point)) {
						issues.push(issue("error", pointPath, `${pointPath} must be an object.`));
						continue;
					}
					numberField(point, "x", pointPath, issues, { required: true });
					numberField(point, "y", pointPath, issues, { required: true });
				}
			}
			break;
		}
		case "collision": {
			textField(value, "caption", path, issues);
			for (const field of ["before", "after"]) {
				const bodies = arrayField(value, field, path, issues);
				for (const [index, body] of bodies.entries()) {
					const bodyPath = `${path}.${field}[${index}]`;
					if (!isRecord(body)) {
						issues.push(issue("error", bodyPath, `${bodyPath} must be an object.`));
						continue;
					}
					textField(body, "label", bodyPath, issues);
					numberField(body, "velocity", bodyPath, issues, { required: true });
				}
			}
			break;
		}
		case "fluid-column":
			textField(value, "caption", path, issues);
			numberField(value, "depth", path, issues, { required: true });
			numberField(value, "density", path, issues, { required: true });
			break;
		default:
			issues.push(issue("error", `${path}.kind`, `${path}.kind "${kind}" is not supported.`));
	}
}

function validateLessonBlock(value: unknown, path: string, issues: ValidationIssue[]): void {
	if (!isRecord(value)) {
		issues.push(issue("error", path, `${path} must be an object.`));
		return;
	}
	const kind = textField(value, "kind", path, issues);
	if (!kind) return;
	if (!LESSON_BLOCK_KINDS.includes(kind)) {
		issues.push(issue("error", `${path}.kind`, `${path}.kind "${kind}" is not supported.`));
		return;
	}
	switch (kind) {
		case "paragraph":
		case "definition":
			if (kind === "definition") textField(value, "term", path, issues);
			textField(value, "text", path, issues);
			break;
		case "heading":
			const level = numberField(value, "level", path, issues, { required: true, integer: true });
			if (level !== 2 && level !== 3) issues.push(issue("error", `${path}.level`, `${path}.level must be 2 or 3.`));
			textField(value, "text", path, issues);
			break;
		case "math":
			checkDisplayMath(value, "latex", path, issues);
			textField(value, "caption", path, issues, false);
			break;
		case "list":
			stringArray(value, "items", path, issues, { required: true, nonEmpty: true });
			break;
		case "callout":
			const tone = textField(value, "tone", path, issues);
			if (tone && !["insight", "warning", "note"].includes(tone)) issues.push(issue("error", `${path}.tone`, `${path}.tone must be insight, warning, or note.`));
			textField(value, "title", path, issues, false);
			textField(value, "text", path, issues);
			break;
		case "example": {
			textField(value, "title", path, issues);
			textField(value, "problem", path, issues);
			const steps = arrayField(value, "steps", path, issues);
			for (const [index, step] of steps.entries()) {
				const stepPath = `${path}.steps[${index}]`;
				if (!isRecord(step)) {
					issues.push(issue("error", stepPath, `${stepPath} must be an object.`));
					continue;
				}
				textField(step, "text", stepPath, issues);
				checkDisplayMath(step, "latex", stepPath, issues, false);
			}
			textField(value, "answer", path, issues);
			break;
		}
		case "diagram": {
			const spec = objectField(value, "spec", path, issues);
			if (spec) validateDiagramSpec(spec, `${path}.spec`, issues);
			break;
		}
		case "simulation":
			textField(value, "simulationId", path, issues);
			textField(value, "title", path, issues);
			break;
		case "practice":
			const familyIds = stringArray(value, "familyIds", path, issues, { required: true });
			if (familyIds.length === 0) issues.push(issue("warning", `${path}.familyIds`, `${path}.familyIds is empty; the practice block will not launch a question set.`));
			textField(value, "title", path, issues);
			break;
		case "table": {
			const headers = stringArray(value, "headers", path, issues, { required: true, nonEmpty: true });
			const rows = arrayField(value, "rows", path, issues);
			for (const [index, row] of rows.entries()) {
				if (!Array.isArray(row) || !row.every((entry) => typeof entry === "string")) {
					issues.push(issue("error", `${path}.rows[${index}]`, `${path}.rows[${index}] must be an array of strings.`));
					continue;
				}
				if (headers.length > 0 && row.length !== headers.length) issues.push(issue("error", `${path}.rows[${index}]`, `${path}.rows[${index}] must have ${headers.length} cells.`));
			}
			textField(value, "caption", path, issues, false);
			break;
		}
		case "equation":
			checkDisplayMath(value, "latex", path, issues);
			textField(value, "caption", path, issues);
			break;
	}
}

export function validateLesson(value: unknown): ValidationReport {
	const issues: ValidationIssue[] = [];
	if (!isRecord(value)) return report([issue("error", "lesson.shape", "A lesson must be an object.")]);
	textField(value, "id", "lesson", issues);
	textField(value, "unitId", "lesson", issues);
	textField(value, "title", "lesson", issues);
	textField(value, "summary", "lesson", issues);
	numberField(value, "readingMinutes", "lesson", issues, { required: true, minimum: 1 });
	stringArray(value, "topicIds", "lesson", issues, { required: true });
	stringArray(value, "objectiveIds", "lesson", issues, { required: true, nonEmpty: true });
	const blocks = arrayField(value, "blocks", "lesson", issues);
	if (blocks.length === 0) issues.push(issue("error", "lesson.blocks", "lesson.blocks must contain at least one block."));
	for (const [index, block] of blocks.entries()) validateLessonBlock(block, `lesson.blocks[${index}]`, issues);
	const equations = arrayField(value, "keyEquations", "lesson", issues);
	for (const [index, equation] of equations.entries()) {
		const path = `lesson.keyEquations[${index}]`;
		if (!isRecord(equation)) {
			issues.push(issue("error", path, `${path} must be an object.`));
			continue;
		}
		checkDisplayMath(equation, "latex", path, issues);
		textField(equation, "description", path, issues);
		textField(equation, "conditions", path, issues, false);
	}
	const misconceptions = arrayField(value, "misconceptions", "lesson", issues);
	for (const [index, misconception] of misconceptions.entries()) {
		const path = `lesson.misconceptions[${index}]`;
		if (!isRecord(misconception)) {
			issues.push(issue("error", path, `${path} must be an object.`));
			continue;
		}
		textField(misconception, "statement", path, issues);
		textField(misconception, "correction", path, issues);
	}
	stringArray(value, "sources", "lesson", issues);
	stringArray(value, "simulationIds", "lesson", issues);
	stringArray(value, "practiceFamilyIds", "lesson", issues);
	return report(issues);
}

export function validateCollection(value: unknown): ValidationReport {
	const issues: ValidationIssue[] = [];
	if (!isRecord(value)) return report([issue("error", "collection.shape", "A collection must be an object.")]);
	textField(value, "id", "collection", issues);
	textField(value, "name", "collection", issues);
	textField(value, "description", "collection", issues, false);
	textField(value, "profileId", "collection", issues, false);
	stringArray(value, "questionIds", "collection", issues, { required: true });
	stringArray(value, "lessonIds", "collection", issues, { required: true });
	const createdAt = value.createdAt;
	if (createdAt !== undefined && (typeof createdAt !== "string" || Number.isNaN(Date.parse(createdAt)))) {
		issues.push(issue("error", "collection.createdAt", "collection.createdAt must be a valid timestamp."));
	}
	const updatedAt = value.updatedAt;
	if (updatedAt !== undefined && (typeof updatedAt !== "string" || Number.isNaN(Date.parse(updatedAt)))) {
		issues.push(issue("error", "collection.updatedAt", "collection.updatedAt must be a valid timestamp."));
	}
	return report(issues);
}

function validateManifest(value: unknown): ValidationReport {
	const issues: ValidationIssue[] = [];
	if (!isRecord(value)) return report([issue("error", "manifest.shape", "The package manifest must be an object.")]);
	if (value.format !== PACKAGE_FORMAT) issues.push(issue("error", "manifest.format", `manifest.format must be "${PACKAGE_FORMAT}".`));
	const version = numberField(value, "schemaVersion", "manifest", issues, { required: true, integer: true, minimum: 1 });
	if (Number.isFinite(version) && version !== SUPPORTED_PACKAGE_SCHEMA_VERSION) {
		issues.push(
			issue(
				"error",
				"manifest.schemaVersion",
				`Package schema version ${version} is not supported. This application supports version ${SUPPORTED_PACKAGE_SCHEMA_VERSION}.`
			)
		);
	}
	textField(value, "id", "manifest", issues);
	textField(value, "name", "manifest", issues);
	textField(value, "version", "manifest", issues);
	textField(value, "author", "manifest", issues);
	textField(value, "license", "manifest", issues);
	textField(value, "description", "manifest", issues);
	stringArray(value, "curriculumIds", "manifest", issues, { required: true });
	textField(value, "provenance", "manifest", issues);
	const integrity = textField(value, "integrity", "manifest", issues);
	if (integrity && !/^(sha256:[0-9a-f]{64}|fnv1a32:[0-9a-f]{8})$/.test(integrity)) {
		issues.push(issue("error", "manifest.integrity", "manifest.integrity must be a sha256 or fnv1a32 digest."));
	}
	const createdAt = textField(value, "createdAt", "manifest", issues);
	if (createdAt && Number.isNaN(Date.parse(createdAt))) issues.push(issue("error", "manifest.createdAt", "manifest.createdAt must be a valid timestamp."));
	const dependencies = arrayField(value, "dependencies", "manifest", issues);
	for (const [index, dependency] of dependencies.entries()) {
		const path = `manifest.dependencies[${index}]`;
		if (!isRecord(dependency)) {
			issues.push(issue("error", path, `${path} must be an object.`));
			continue;
		}
		textField(dependency, "id", path, issues);
		textField(dependency, "version", path, issues);
	}
	return report(issues);
}

export function validateContentPackage(value: unknown): ValidationReport {
	if (!isRecord(value)) return report([issue("error", "package.shape", "A content package must be an object.")]);
	const issues: ValidationIssue[] = [...validateManifest(value.manifest).issues];
	const lessons = arrayField(value, "lessons", "package", issues);
	const questions = arrayField(value, "questions", "package", issues);
	const collections = arrayField(value, "collections", "package", issues);
	for (const [index, lesson] of lessons.entries()) issues.push(...prefixIssues(`package.lessons[${index}]`, validateLesson(lesson)));
	for (const [index, question] of questions.entries()) issues.push(...prefixIssues(`package.questions[${index}]`, validateQuestion(question)));
	for (const [index, collection] of collections.entries()) issues.push(...prefixIssues(`package.collections[${index}]`, validateCollection(collection)));
	if (lessons.length === 0 && questions.length === 0 && collections.length === 0) {
		issues.push(issue("warning", "package.empty", "The package contains no lessons, questions, or collections."));
	}
	return report(issues);
}

export function asContentPackage(value: unknown): ContentPackage | null {
	const validation = validateContentPackage(value);
	return validation.ok ? (value as ContentPackage) : null;
}

export function asManifest(value: unknown): ContentPackageManifest | null {
	return validateManifest(value).ok ? (value as ContentPackageManifest) : null;
}
