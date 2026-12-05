import type { Submission } from "../assessment/types";
import { formatNumber, roundToSignificant } from "../core/rational";
import { checkEquivalence } from "../math/equivalence";
import { parseMath } from "../math/parse";
import type { AnswerSpec, ChoiceAnswer, FreeResponseAnswer, FreeResponsePart, GeneratedQuestion, NumericAnswer, SymbolicAnswer } from "../generation/types";
import { describeDimension, DIMENSIONLESS, sameDimension } from "../units/dimension";
import { fromSI, magnitudeAsNumber, toSI } from "../units/quantity";
import { parseQuantity, parseUnit } from "../units/parse";
import type { GradeOutcome, GradingIssue, GradingOptions, GradingStatus, PartGrade } from "./types";
type NumericSubmission = Extract<Submission, { kind: "numeric" }>;
type SymbolicSubmission = Extract<Submission, { kind: "symbolic" }>;
type ChoiceSubmission = Extract<Submission, { kind: "choice" }>;
type FreeResponseSubmission = Extract<Submission, { kind: "free-response" }>;
interface Evaluation {
	readonly status: GradingStatus;
	readonly score: number;
	readonly maxScore: number;
	readonly feedback: readonly string[];
	readonly issues: readonly GradingIssue[];
	readonly correctAnswer: string;
}
function issue(code: string, category: GradingIssue["category"], message: string): GradingIssue {
	return { code, category, message };
}
function countSignificantFigures(text: string): number {
	const match = /[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?/.exec(text);
	if (!match) return 0;
	let numeric = match[0].replace(/^[-+]/, "");
	const exponentIndex = numeric.search(/[eE]/);
	if (exponentIndex >= 0) numeric = numeric.slice(0, exponentIndex);
	if (numeric.includes(".")) {
		const digits = numeric.replace(".", "");
		const firstNonzero = digits.search(/[1-9]/);
		if (firstNonzero < 0) return 1;
		return digits.length - firstNonzero;
	}
	const trimmed = numeric.replace(/^0+/, "");
	return trimmed.length === 0 ? 1 : trimmed.length;
}
function numericSummary(answer: NumericAnswer): string {
	return `${formatNumber(answer.value, answer.sigFigs)} ${answer.unit}`.trim();
}
function symbolicSummary(answer: SymbolicAnswer): string {
	return answer.expression;
}
function sliceNumericSubmission(submission: NumericSubmission, defaultUnit?: string) {
	const direct = parseQuantity(submission.text);
	if (submission.unitText) {
		const combined = parseQuantity(`${submission.text} ${submission.unitText}`);
		if (combined.ok) return combined;
	}
	if (direct.ok) return direct;
	if (defaultUnit) {
		const parsedDefault = parseUnit(defaultUnit);
		if (parsedDefault.ok) return parseQuantity(submission.text, parsedDefault.value);
	}
	return direct;
}
function evalNumeric(answer: NumericAnswer, submission: NumericSubmission, options: GradingOptions): Evaluation {
	const feedback: string[] = [];
	const issues: GradingIssue[] = [];
	const expectedUnit = parseUnit(answer.unit);
	if (!expectedUnit.ok) {
		return {
			status: "undetermined",
			score: 0,
			maxScore: 1,
			feedback: ["The expected unit in this question is invalid, so the answer cannot be graded reliably."],
			issues: [issue("GRADING_UNIT_INVALID", "unsupported", "The stored answer unit could not be parsed.")],
			correctAnswer: numericSummary(answer)
		};
	}
	const parsed = sliceNumericSubmission(submission);
	if (!parsed.ok) {
		return {
			status: "incorrect",
			score: 0,
			maxScore: 1,
			feedback: [`The numeric answer could not be read: ${parsed.error.message}`, `Expected an answer in ${answer.unit}.`],
			issues: [issue("ANSWER_PARSE", "syntax", parsed.error.message)],
			correctAnswer: numericSummary(answer)
		};
	}
	const quantity = parsed.value;
	const submissionUnit = quantity.unit;
	const hasUnit = submissionUnit.symbol.trim().length > 0;
	const expectedDimension = expectedUnit.value.dimension;
	const requireUnits = options.requireUnits ?? true;
	let comparableValue: number;
	if (!hasUnit) {
		if (requireUnits && !sameDimension(expectedDimension, DIMENSIONLESS)) {
			return {
				status: "incorrect",
				score: 0,
				maxScore: 1,
				feedback: [`A unit is required. The expected answer is ${numericSummary(answer)}.`],
				issues: [issue("UNIT_MISSING", "unit", `No unit was supplied; the expected unit is ${answer.unit}.`)],
				correctAnswer: numericSummary(answer)
			};
		}
		comparableValue = magnitudeAsNumber(quantity.value);
		issues.push(issue("UNIT_MISSING_ASSUMED", "unit", `No unit was supplied, so the value was interpreted in ${answer.unit}.`));
		feedback.push(`No unit was supplied; the value was read as ${formatNumber(comparableValue, answer.sigFigs)} ${answer.unit}.`);
	} else {
		if (!sameDimension(submissionUnit.dimension, expectedDimension)) {
			return {
				status: "incorrect",
				score: 0,
				maxScore: 1,
				feedback: [
					`The submitted unit ${submissionUnit.symbol} does not measure the same dimension as the expected unit ${answer.unit}.`,
					`Submitted dimension: ${describeDimension(submissionUnit.dimension)}. Expected dimension: ${describeDimension(expectedDimension)}.`
				],
				issues: [issue("UNIT_DIMENSION_MISMATCH", "dimension", `Cannot compare ${submissionUnit.symbol} with ${answer.unit}.`)],
				correctAnswer: numericSummary(answer)
			};
		}
		comparableValue = fromSI(toSI(quantity), expectedUnit.value);
	}
	const tolerance = options.toleranceRelative ?? answer.toleranceRelative;
	const difference = Math.abs(comparableValue - answer.value);
	const allowed = Math.max(Math.abs(answer.value) * tolerance, 1e-9);
	const sigFigsTarget = options.sigFigs ?? answer.sigFigs;
	const submittedSigFigs = countSignificantFigures(submission.text);
	if (submittedSigFigs > 0 && submittedSigFigs !== sigFigsTarget) {
		issues.push(issue("SIG_FIGS", "significant-figures", `The answer uses about ${submittedSigFigs} significant figure${submittedSigFigs === 1 ? "" : "s"}; ${sigFigsTarget} are appropriate.`));
		feedback.push(`Significant-figure note: ${submittedSigFigs} versus ${sigFigsTarget} expected. This note does not by itself change the score.`);
	}
	const roundedAtTarget = roundToSignificant(comparableValue, sigFigsTarget);
	if (difference <= allowed) {
		feedback.unshift(`Correct. ${formatNumber(comparableValue, sigFigsTarget)} ${answer.unit} is within tolerance of ${numericSummary(answer)}.`);
		return { status: "correct", score: 1, maxScore: 1, feedback, issues, correctAnswer: numericSummary(answer) };
	}
	feedback.unshift(`Not yet. The expected value is ${numericSummary(answer)}; your value is ${formatNumber(comparableValue, sigFigsTarget)} ${answer.unit}.`);
	if (Math.abs(roundedAtTarget - answer.value) <= Math.max(Math.abs(answer.value) * tolerance * 2, allowed)) feedback.push("The value is close; check rounding and the request for significant figures.");
	feedback.push(`Relative difference: ${formatNumber((difference / Math.max(Math.abs(answer.value), 1e-12)) * 100, 3)}%.`);
	return { status: "incorrect", score: 0, maxScore: 1, feedback, issues, correctAnswer: numericSummary(answer) };
}
function evalSymbolic(answer: SymbolicAnswer, submission: SymbolicSubmission): Evaluation {
	const expected = parseMath(answer.expression);
	if (!expected.ok) {
		return {
			status: "undetermined",
			score: 0,
			maxScore: 1,
			feedback: ["The stored symbolic answer is invalid, so the response cannot be graded reliably."],
			issues: [issue("GRADING_EXPRESSION_INVALID", "unsupported", expected.error.message)],
			correctAnswer: symbolicSummary(answer)
		};
	}
	const submitted = parseMath(submission.text);
	if (!submitted.ok) {
		return {
			status: "incorrect",
			score: 0,
			maxScore: 1,
			feedback: [`The expression could not be parsed: ${submitted.error.message}`, `Expected a symbolic expression equivalent to ${answer.expression}.`],
			issues: [issue("SYMBOLIC_PARSE", "syntax", submitted.error.message)],
			correctAnswer: symbolicSummary(answer)
		};
	}
	const equivalence = checkEquivalence(expected.value, submitted.value);
	if (equivalence.status === "equivalent") {
		return {
			status: "correct",
			score: 1,
			maxScore: 1,
			feedback: [`Correct. The expression is mathematically equivalent to ${answer.expression}.`],
			issues: [],
			correctAnswer: symbolicSummary(answer)
		};
	}
	if (equivalence.status === "not-equivalent") {
		return {
			status: "incorrect",
			score: 0,
			maxScore: 1,
			feedback: [`Not equivalent to ${answer.expression}. ${equivalence.detail ?? "A sample comparison found different values."}`],
			issues: [issue("SYMBOLIC_NOT_EQUIVALENT", "mathematical", equivalence.detail ?? "The expressions are not equivalent.")],
			correctAnswer: symbolicSummary(answer)
		};
	}
	return {
		status: "undetermined",
		score: 0,
		maxScore: 1,
		feedback: [
			`The equivalence of your expression with ${answer.expression} could not be proven, so it is not accepted automatically.`,
			equivalence.detail ?? "A symbolic proof was not established.",
			"Rewrite the answer in a form that can be compared symbolically, or ask for human review."
		],
		issues: [issue("SYMBOLIC_UNDETERMINED", "ambiguity", equivalence.detail ?? "Equivalence could not be established.")],
		correctAnswer: symbolicSummary(answer)
	};
}
function choiceStatus(selected: readonly string[], correct: readonly string[], multiSelect: boolean): { status: GradingStatus; score: number } {
	const selectedSet = new Set(selected);
	const correctSet = new Set(correct);
	if (!multiSelect) {
		const exact = selected.length === 1 && correctSet.has(selected[0]!);
		return exact ? { status: "correct", score: 1 } : { status: "incorrect", score: 0 };
	}
	const exact = selectedSet.size === correctSet.size && [...correctSet].every((id) => selectedSet.has(id));
	return exact ? { status: "correct", score: 1 } : { status: "incorrect", score: 0 };
}
function evalChoice(answer: ChoiceAnswer, submission: ChoiceSubmission, choices: readonly { id: string; content: string; rationale?: string }[], format: string): Evaluation {
	const known = new Set(choices.map((entry) => entry.id));
	const selected = submission.selectedIds.filter((id) => known.has(id));
	const unknown = submission.selectedIds.filter((id) => !known.has(id));
	const feedback: string[] = [];
	const issues: GradingIssue[] = [];
	for (const id of unknown) issues.push(issue("CHOICE_UNKNOWN", "conceptual", `The selected option "${id}" does not exist.`));
	if (submission.selectedIds.length === 0) {
		return {
			status: "incorrect",
			score: 0,
			maxScore: 1,
			feedback: ["No option was selected."],
			issues: [issue("CHOICE_EMPTY", "incomplete", "No option was selected.")],
			correctAnswer: answerChoiceSummary(answer, choices)
		};
	}
	const multiSelect = format === "multi-select";
	const result = choiceStatus(selected, answer.correctIds, multiSelect);
	for (const id of selected) {
		const choice = choices.find((entry) => entry.id === id);
		if (!choice) continue;
		const isCorrect = answer.correctIds.includes(id);
		if (isCorrect) feedback.push(`Selected option ${id}: correct. ${choice.rationale ?? ""}`.trim());
		else if (choice.rationale) feedback.push(`Selected option ${id}: not correct. ${choice.rationale}`);
	}
	if (result.status === "correct") feedback.unshift("Correct selection.");
	else if (result.status === "partially-correct") feedback.unshift(`Partially correct: ${Math.round(result.score * 100)}% of the available credit.`);
	else feedback.unshift("Not yet. Review the forces or conditions in the prompt and the rationale for each option.");
	return { status: result.status, score: result.score, maxScore: 1, feedback, issues, correctAnswer: answerChoiceSummary(answer, choices) };
}
function answerChoiceSummary(answer: ChoiceAnswer, choices: readonly { id: string; content: string }[]): string {
	return answer.correctIds.map((id) => choices.find((entry) => entry.id === id)?.content ?? id).join("; ");
}
function answerSummary(answer: AnswerSpec): string {
	switch (answer.type) {
		case "numeric":
			return numericSummary(answer);
		case "symbolic":
			return symbolicSummary(answer);
		case "choice":
			return answer.correctIds.join(", ");
		case "free-response":
			return answer.parts.map((part) => `${part.id}: ${answerSummary(part.answer)}`).join("; ");
		case "qualitative":
			return answer.exemplar;
	}
}
function evaluatePart(part: FreeResponsePart, submission: FreeResponseSubmission, options: GradingOptions, choices: readonly { id: string; content: string; rationale?: string }[]): { evaluation: Evaluation; score: number; status: GradingStatus; parts: PartGrade[] } {
	const text = submission.parts[part.id];
	const rubricFeedback = part.rubric.map((entry) => `${entry.description} (${entry.points} point${entry.points === 1 ? "" : "s"})`);
	if (text === undefined || text.trim().length === 0) {
		const status: GradingStatus = part.answer.type === "qualitative" ? "undetermined" : "incorrect";
		const feedback = ["No response was submitted for this part.", ...rubricFeedback.map((entry) => `Rubric: ${entry}`)];
		return {
			evaluation: {
				status,
				score: 0,
				maxScore: 1,
				feedback,
				issues: [issue("FR_PART_MISSING", "incomplete", `Part "${part.id}" was not answered.`)],
				correctAnswer: answerSummary(part.answer)
			},
			score: 0,
			status,
			parts: [{ partId: part.id, status, score: 0, maxScore: part.points, feedback, issues: [issue("FR_PART_MISSING", "incomplete", `Part "${part.id}" was not answered.`)] }]
		};
	}
	let evaluation: Evaluation;
	if (part.answer.type === "qualitative") {
		evaluation = {
			status: "undetermined",
			score: 0,
			maxScore: 1,
			feedback: ["This response requires rubric or instructor review and was not awarded automatic points."],
			issues: [issue("FR_MANUAL_REVIEW", "manual-review", `Part "${part.id}" requires qualitative review.`)],
			correctAnswer: answerSummary(part.answer)
		};
	} else if (part.answer.type === "numeric") {
		evaluation = evalNumeric(part.answer, { kind: "numeric", text }, options);
	} else if (part.answer.type === "symbolic") {
		evaluation = evalSymbolic(part.answer, { kind: "symbolic", text });
	} else if (part.answer.type === "choice") {
		evaluation = evalChoice(part.answer, { kind: "choice", selectedIds: text.split(/[\s,]+/).filter((entry) => entry.length > 0) }, choices, "multi-select");
	} else {
		evaluation = {
			status: "undetermined",
			score: 0,
			maxScore: 1,
			feedback: ["Nested free-response parts are not supported."],
			issues: [issue("FR_NESTED", "unsupported", "A free-response part cannot itself be free-response.")],
			correctAnswer: answerSummary(part.answer)
		};
	}
	const fraction = evaluation.status === "correct" ? 1 : evaluation.status === "partially-correct" ? evaluation.score : 0;
	const score = fraction * part.points;
	const status: GradingStatus = evaluation.status === "correct" ? "correct" : evaluation.status === "partially-correct" ? "partially-correct" : evaluation.status === "undetermined" ? "undetermined" : "incorrect";
	const partGrade: PartGrade = {
		partId: part.id,
		status,
		score,
		maxScore: part.points,
		feedback: [...evaluation.feedback, ...rubricFeedback.map((entry) => `Rubric: ${entry}`)],
		issues: evaluation.issues
	};
	return { evaluation, score, status, parts: [partGrade] };
}
function evalFreeResponse(question: GeneratedQuestion, answer: FreeResponseAnswer, submission: FreeResponseSubmission, options: GradingOptions): Evaluation & { parts: readonly PartGrade[] } {
	const parts: PartGrade[] = [];
	const feedback: string[] = [];
	const issues: GradingIssue[] = [];
	let score = 0;
	let maxScore = 0;
	for (const part of answer.parts) {
		const graded = evaluatePart(part, submission, options, question.choices ?? []);
		parts.push(...graded.parts);
		score += graded.score;
		maxScore += part.points;
		const partFeedback = graded.parts[0]?.feedback ?? graded.evaluation.feedback;
		feedback.push(...partFeedback.map((entry) => `Part ${part.id}: ${entry}`));
		issues.push(...graded.evaluation.issues);
	}
	let status: GradingStatus;
	if (score >= maxScore - 1e-9) status = "correct";
	else if (score > 0) status = "partially-correct";
	else if (parts.some((entry) => entry.status === "undetermined")) status = "undetermined";
	else status = "incorrect";
	return { status, score, maxScore, feedback, issues, correctAnswer: answerSummary(answer), parts };
}
export function gradeQuestion(question: GeneratedQuestion, submission: Submission, options: GradingOptions = {}): GradeOutcome {
	const answer = question.answer;
	if (answer.type === "numeric") {
		if (submission.kind !== "numeric") {
			return { status: "incorrect", score: 0, maxScore: 1, feedback: ["This question expects a numeric answer with a unit."], issues: [issue("SUBMISSION_KIND", "unsupported", "A numeric submission was expected.")], correctAnswer: answerSummary(answer), parts: [] };
		}
		const evaluation = evalNumeric(answer, submission, options);
		return { status: evaluation.status, score: evaluation.score, maxScore: evaluation.maxScore, feedback: evaluation.feedback, issues: evaluation.issues, correctAnswer: evaluation.correctAnswer, parts: [] };
	}
	if (answer.type === "symbolic") {
		if (submission.kind !== "symbolic") {
			return { status: "incorrect", score: 0, maxScore: 1, feedback: ["This question expects a symbolic expression."], issues: [issue("SUBMISSION_KIND", "unsupported", "A symbolic submission was expected.")], correctAnswer: answerSummary(answer), parts: [] };
		}
		const evaluation = evalSymbolic(answer, submission);
		return { status: evaluation.status, score: evaluation.score, maxScore: evaluation.maxScore, feedback: evaluation.feedback, issues: evaluation.issues, correctAnswer: evaluation.correctAnswer, parts: [] };
	}
	if (answer.type === "choice") {
		if (submission.kind !== "choice") {
			return { status: "incorrect", score: 0, maxScore: 1, feedback: ["This question expects one or more selected options."], issues: [issue("SUBMISSION_KIND", "unsupported", "A choice submission was expected.")], correctAnswer: answerChoiceSummary(answer, question.choices ?? []), parts: [] };
		}
		const evaluation = evalChoice(answer, submission, question.choices ?? [], question.format);
		return { status: evaluation.status, score: evaluation.score, maxScore: evaluation.maxScore, feedback: evaluation.feedback, issues: evaluation.issues, correctAnswer: evaluation.correctAnswer, parts: [] };
	}
	if (answer.type === "qualitative") {
		return {
			status: "undetermined",
			score: 0,
			maxScore: 1,
			feedback: ["This response requires rubric or instructor review."],
			issues: [issue("FR_MANUAL_REVIEW", "manual-review", "Qualitative responses are not automatically graded.")],
			correctAnswer: answer.exemplar,
			parts: []
		};
	}
	if (submission.kind !== "free-response") {
		return { status: "incorrect", score: 0, maxScore: 1, feedback: ["This question expects answers for multiple parts."], issues: [issue("SUBMISSION_KIND", "unsupported", "A free-response submission was expected.")], correctAnswer: answerSummary(answer), parts: [] };
	}
	if (answer.type !== "free-response") {
		return { status: "incorrect", score: 0, maxScore: 1, feedback: ["The answer type is unsupported."], issues: [issue("ANSWER_TYPE", "unsupported", "The answer type is unsupported.")], correctAnswer: answerSummary(answer), parts: [] };
	}
	const evaluation = evalFreeResponse(question, answer, submission, options);
	return { status: evaluation.status, score: evaluation.score, maxScore: evaluation.maxScore, feedback: evaluation.feedback, issues: evaluation.issues, correctAnswer: evaluation.correctAnswer, parts: evaluation.parts };
}
function emptySubmission(question: GeneratedQuestion): Submission {
	switch (question.answer.type) {
		case "numeric":
			return { kind: "numeric", text: "" };
		case "symbolic":
			return { kind: "symbolic", text: "" };
		case "choice":
			return { kind: "choice", selectedIds: [] };
		default:
			return { kind: "free-response", parts: {} };
	}
}

export function gradeAll(questions: readonly GeneratedQuestion[], submissions: readonly Submission[], options: GradingOptions = {}): GradeOutcome[] {
	return questions.map((question, index) => gradeQuestion(question, submissions[index] ?? emptySubmission(question), options));
}
