import type { GeneratedQuestion } from "../generation/types";
import type { ExamInstance } from "../assessment/types";
import { describeCorrectAnswer } from "../assessment/scoring";

export interface WorksheetOptions {
	readonly title?: string;
	readonly subtitle?: string;
	readonly includeAnswerKey?: boolean;
	readonly showPoints?: boolean;
	readonly showRubric?: boolean;
}

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (character) => {
		switch (character) {
			case "&":
				return "&amp;";
			case "<":
				return "&lt;";
			case ">":
				return "&gt;";
			case '"':
				return "&quot;";
			case "'":
				return "&#39;";
			default:
				return character;
		}
	});
}

function textHtml(value: string): string {
	return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

function workspaceClass(question: GeneratedQuestion): string {
	switch (question.format) {
		case "free-response":
			return "workspace workspace-large";
		case "multiple-choice":
		case "multi-select":
			return "workspace workspace-small";
		default:
			return "workspace";
	}
}

function choicesHtml(question: GeneratedQuestion): string {
	if (!question.choices || question.choices.length === 0) return "";
	const items = question.choices
		.map((choice, index) => `<li><span class="choice-label">${String.fromCharCode(65 + index)}.</span> ${textHtml(choice.content)}</li>`)
		.join("");
	const instruction = question.format === "multi-select" ? "Select all that apply." : "Select one answer.";
	return `<p class="instruction">${instruction}</p><ol class="choices">${items}</ol>`;
}

function questionHtml(question: GeneratedQuestion, index: number, showPoints: boolean): string {
	const points = showPoints ? ` <span class="points">(${question.rubric.reduce((total, criterion) => total + criterion.points, 0) || 1} pt)</span>` : "";
	return `<section class="question">
<div class="question-heading"><span class="question-number">${index + 1}.</span><span class="format">${escapeHtml(question.format)}</span>${points}</div>
<p class="prompt">${textHtml(question.prompt)}</p>
${choicesHtml(question)}
<div class="${workspaceClass(question)}"></div>
</section>`;
}

function answerKeyHtml(questions: readonly GeneratedQuestion[], showRubric: boolean): string {
	const items = questions
		.map((question, index) => {
			const steps = question.solution.steps
				.map((step) => `<li><strong>${textHtml(step.title)}</strong> ${textHtml(step.explanation)}${step.latex ? ` <span class="latex">${textHtml(step.latex)}</span>` : ""}</li>`)
				.join("");
			const rubric = showRubric && question.format === "free-response"
				? `<div class="rubric"><strong>Rubric</strong><ul>${question.rubric.map((criterion) => `<li>${textHtml(criterion.description)} (${criterion.points} pt)</li>`).join("")}</ul></div>`
				: "";
			return `<section class="key-item">
<h3>${index + 1}. ${escapeHtml(question.title)}</h3>
<p><strong>Answer:</strong> ${textHtml(describeCorrectAnswer(question))}</p>
${steps ? `<div class="solution"><strong>Solution</strong><ol>${steps}</ol></div>` : ""}
${rubric}
</section>`;
		})
		.join("");
	return `<section class="answer-key"><h2>Answer Key</h2><p class="note">Free-response answers are scored with the rubric. Numerical and symbolic answers may accept equivalent forms within the stated tolerance.</p>${items}</section>`;
}

export function renderWorksheetHtml(questions: readonly GeneratedQuestion[], options: WorksheetOptions = {}): string {
	const title = options.title ?? "Physics Practice Worksheet";
	const subtitle = options.subtitle ?? "AP Physics 1 practice";
	const includeAnswerKey = options.includeAnswerKey ?? true;
	const showPoints = options.showPoints ?? true;
	const showRubric = options.showRubric ?? true;
	const body = questions.map((question, index) => questionHtml(question, index, showPoints)).join("");
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
:root{color-scheme:light;--ink:#1c2430;--muted:#5d6875;--rule:#9aa5b1;--paper:#ffffff}
*{box-sizing:border-box}
body{margin:0;padding:32px;background:var(--paper);color:var(--ink);font:16px/1.5 "Noto Sans",system-ui,sans-serif}
header{border-bottom:2px solid var(--ink);margin-bottom:24px;padding-bottom:12px}
h1{font-size:24px;margin:0 0 4px}
h2{font-size:20px;margin:0 0 12px}
h3{font-size:16px;margin:0 0 6px}
.subtitle,.format,.points,.note,.instruction{color:var(--muted)}
.identity{display:flex;gap:24px;margin-top:12px;color:var(--muted)}
.identity span{flex:1;border-bottom:1px solid var(--rule);padding-bottom:2px}
.question{break-inside:avoid;margin:0 0 28px;padding-bottom:12px;border-bottom:1px solid #d8dee5}
.question-heading{display:flex;gap:8px;align-items:baseline;font-weight:600}
.question-number{font-size:17px}
.format{font-weight:400;text-transform:uppercase;font-size:12px;letter-spacing:.04em}
.prompt{margin:8px 0 10px;white-space:normal}
.choices{list-style:none;margin:0;padding:0}
.choices li{margin:4px 0}
.choice-label{display:inline-block;min-width:1.6em;font-weight:600}
.workspace{border:1px dashed var(--rule);border-radius:4px;min-height:180px;margin-top:10px;background:repeating-linear-gradient(to bottom,transparent 0,transparent 31px,#eef1f4 32px)}
.workspace-large{min-height:300px}
.workspace-small{min-height:90px}
.answer-key{page-break-before:always;break-before:page}
.key-item{break-inside:avoid;margin-bottom:20px;padding-bottom:12px;border-bottom:1px solid #d8dee5}
.solution ol,.rubric ul{margin:6px 0;padding-left:22px}
.latex{font-family:"Cambria Math",Georgia,serif}
.legal{font-size:11px;line-height:1.45;color:var(--muted);border-top:1px solid var(--rule);margin-top:28px;padding-top:8px}
@media print{body{padding:0}.question{break-inside:avoid}@page{margin:18mm}}
</style>
</head>
<body>
<header><h1>${escapeHtml(title)}</h1><p class="subtitle">${escapeHtml(subtitle)}</p><div class="identity"><span>Name</span><span>Date</span><span>Period</span></div></header>
<p class="legal">Independent educational project. Not affiliated with, authorized, sponsored, or endorsed by the College Board. AP® and Advanced Placement® are registered trademarks of the College Board. No official AP examination questions are reproduced. Generated practice content may contain errors and is not predicted AP score evidence. Virtual experiments are not hands-on laboratory work.</p>
${body}
${includeAnswerKey ? answerKeyHtml(questions, showRubric) : ""}
</body>
</html>`;
}

export function renderExamWorksheetHtml(instance: ExamInstance, options: WorksheetOptions = {}): string {
	return renderWorksheetHtml(
		instance.questions.map((entry) => entry.question),
		{
			title: options.title ?? instance.title,
			subtitle: options.subtitle ?? `Practice exam • ${instance.totalMinutes} minutes${instance.calculatorAllowed ? " • calculator allowed" : ""}`,
			includeAnswerKey: options.includeAnswerKey,
			showPoints: options.showPoints,
			showRubric: options.showRubric
		}
	);
}
