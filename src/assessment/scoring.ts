import type { AnswerSpec, GeneratedQuestion } from "../generation/types";
import type { GradeOutcome, GradeQuestion, GradingOptions } from "../grading/types";
import type { ExamAttempt, ExamInstance, ExamResult, Submission } from "./types";

export interface ExamReviewEntry {
	readonly order: number;
	readonly sectionId: string;
	readonly questionId: string;
	readonly prompt: string;
	readonly format: GeneratedQuestion["format"];
	readonly submission?: Submission;
	readonly status: string;
	readonly score: number;
	readonly maximum: number;
	readonly correctAnswer: string;
	readonly hints: readonly string[];
	readonly solution: GeneratedQuestion["solution"];
	readonly rubric: GeneratedQuestion["rubric"];
	readonly needsManualReview: boolean;
}

function clamp(value: number, minimum: number, maximum: number): number {
	return Math.min(maximum, Math.max(minimum, value));
}

function describeAnswer(answer: AnswerSpec): string {
	switch (answer.type) {
		case "numeric": {
			const tolerance = answer.toleranceRelative > 0 ? ` ± ${(answer.toleranceRelative * 100).toFixed(1)}%` : "";
			return `${answer.value} ${answer.unit}${tolerance}`.trim();
		}
		case "symbolic":
			return answer.latex || answer.expression;
		case "choice":
			return answer.correctIds.join(", ");
		case "free-response":
			return answer.parts
				.map((part) => `${part.prompt} → ${describeAnswer(part.answer)}`)
				.join("; ");
		case "qualitative":
			return answer.exemplar;
		default:
			return "";
	}
}

export function describeCorrectAnswer(question: GeneratedQuestion): string {
	if (question.answer.type === "choice") {
		const choices = new Map((question.choices ?? []).map((choice) => [choice.id, choice.content]));
		return question.answer.correctIds.map((id) => choices.get(id) ?? id).join(", ");
	}
	return describeAnswer(question.answer);
}

export function requiresManualReview(question: GeneratedQuestion, outcome: GradeOutcome): boolean {
	if (question.format === "free-response") {
		return (
			outcome.status === "undetermined" ||
			outcome.parts.length === 0 ||
			outcome.parts.some((part) => part.status === "undetermined")
		);
	}
	return outcome.status === "undetermined";
}

export function scoreExam(
	instance: ExamInstance,
	attempt: ExamAttempt,
	grade: GradeQuestion,
	options: GradingOptions = {},
	now = new Date().toISOString()
): ExamResult {
	const questionScores: Array<{ questionId: string; score: number; maximum: number; status: string }> = [];
	const sectionTotals = new Map<string, { score: number; maximum: number }>();
	const notes = new Set<string>();
	let unanswered = 0;
	let manualReview = 0;
	let gradingErrors = 0;
	for (const examQuestion of instance.questions) {
		const question = examQuestion.question;
		const maximum = examQuestion.points;
		const section = sectionTotals.get(examQuestion.sectionId) ?? { score: 0, maximum: 0 };
		section.maximum += maximum;
		const submission = attempt.submissions[question.id];
		if (!submission) {
			unanswered++;
			sectionTotals.set(examQuestion.sectionId, section);
			questionScores.push({ questionId: question.id, score: 0, maximum, status: "unanswered" });
			continue;
		}
		let outcome: GradeOutcome;
		try {
			outcome = grade(question, submission, options);
		} catch (error) {
			gradingErrors++;
			notes.add(`Question ${question.id} could not be graded automatically: ${error instanceof Error ? error.message : String(error)}.`);
			sectionTotals.set(examQuestion.sectionId, section);
			questionScores.push({ questionId: question.id, score: 0, maximum, status: "grading-error" });
			continue;
		}
		const manual = requiresManualReview(question, outcome);
		if (manual) manualReview++;
		let scaled = 0;
		let usedParts = false;
		if (question.format === "free-response" && outcome.parts.length > 0) {
			const partsMaximum = outcome.parts.reduce((total, part) => total + Math.max(0, part.maxScore), 0);
			const partsScore = outcome.parts.reduce(
				(total, part) => total + (part.status === "undetermined" ? 0 : clamp(part.score, 0, Math.max(0, part.maxScore))),
				0
			);
			scaled = partsMaximum > 0 ? partsScore * (maximum / partsMaximum) : 0;
			usedParts = true;
			if (partsMaximum !== maximum) {
				notes.add(`Question ${question.id} rubric parts total ${partsMaximum} points and were scaled to the ${maximum}-point exam allocation.`);
			}
		} else {
			scaled = outcome.maxScore > 0 ? clamp(outcome.score, 0, outcome.maxScore) * (maximum / outcome.maxScore) : 0;
		}
		if (manual && question.format === "free-response" && outcome.parts.length === 0) {
			scaled = 0;
			notes.add(`Free-response question ${question.id} has no part-level grading; it requires rubric or self review and was not awarded automatic points.`);
		} else if (!usedParts && outcome.status === "undetermined" && question.format !== "free-response") {
			scaled = 0;
			notes.add(`Question ${question.id} was undetermined by the automatic grader and was not awarded points.`);
		}
		if (!Number.isFinite(scaled)) scaled = 0;
		scaled = clamp(scaled, 0, maximum);
		if (!usedParts && outcome.maxScore !== maximum && outcome.maxScore > 0) {
			notes.add(`Question ${question.id} was scored out of ${outcome.maxScore} and scaled to the ${maximum}-point exam allocation.`);
		}
		if (manual && question.format === "free-response" && outcome.parts.length > 0) {
			notes.add(`Free-response question ${question.id} includes rubric or self-review parts; only automatically gradable parts were awarded points.`);
		}
		const status = manual ? (question.format === "free-response" ? "needs-rubric" : "undetermined") : outcome.status;
		section.score += scaled;
		sectionTotals.set(examQuestion.sectionId, section);
		questionScores.push({ questionId: question.id, score: scaled, maximum, status });
	}
	const sectionScores = [...sectionTotals.entries()].map(([sectionId, totals]) => ({ sectionId, score: totals.score, maximum: totals.maximum }));
	const totalScore = questionScores.reduce((total, score) => total + score.score, 0);
	const maximumScore = questionScores.reduce((total, score) => total + score.maximum, 0);
	if (unanswered > 0) notes.add(`${unanswered} question${unanswered === 1 ? " was" : "s were"} unanswered and received no points.`);
	if (manualReview > 0) notes.add(`${manualReview} question${manualReview === 1 ? "" : "s"} ${manualReview === 1 ? "requires" : "require"} rubric or self review; those responses were not treated as perfect.`);
	if (gradingErrors > 0) notes.add(`${gradingErrors} question${gradingErrors === 1 ? "" : "s"} failed automatic grading and received no points.`);
	return {
		scoredAt: now,
		totalScore,
		maximumScore,
		percentage: maximumScore > 0 ? Number(((totalScore / maximumScore) * 100).toFixed(1)) : 0,
		sectionScores,
		questionScores,
		notes: [...notes]
	};
}

export function buildReviewData(instance: ExamInstance, attempt: ExamAttempt, result: ExamResult): ExamReviewEntry[] {
	const scoreMap = new Map(result.questionScores.map((entry) => [entry.questionId, entry]));
	return instance.questions.map((examQuestion) => {
		const question = examQuestion.question;
		const score = scoreMap.get(question.id);
		const needsManualReview = score?.status === "needs-rubric" || score?.status === "undetermined";
		return {
			order: examQuestion.order,
			sectionId: examQuestion.sectionId,
			questionId: question.id,
			prompt: question.prompt,
			format: question.format,
			submission: attempt.submissions[question.id],
			status: score?.status ?? "unanswered",
			score: score?.score ?? 0,
			maximum: score?.maximum ?? examQuestion.points,
			correctAnswer: describeCorrectAnswer(question),
			hints: question.hints,
			solution: question.solution,
			rubric: question.rubric,
			needsManualReview
		};
	});
}
