import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge, Callout, EmptyState, ProgressBar } from "../../ui/Feedback";
import { Dialog } from "../../ui/Dialog";
import { QuestionView } from "../../ui/QuestionView";
import { RichText, TeX } from "../../ui/TeX";
import { formatDuration, formatPercent } from "../format";
import {
	answerExamQuestion,
	clearExam,
	examError,
	examSaving,
	examSession,
	finishExam,
	jumpToQuestion,
	moveExam,
	syncExamClock,
	toggleExamFlag
} from "../exam-session";
import { buildReviewData, type Submission } from "../../assessment";
import { navigate } from "../router";
import { openPrintableHtml } from "../download";
import { renderExamWorksheetHtml } from "../../export";
import { CalculatorDialog } from "../../ui/CalculatorDialog";
import { activeProfile } from "../profile";
import { saveSavedQuestion } from "../../storage";

export function ExamSessionPage(): JSX.Element {
	const [showReference, setShowReference] = createSignal(false);
	const [showCalculator, setShowCalculator] = createSignal(false);
	const [confirmSubmit, setConfirmSubmit] = createSignal(false);
	const [savedNotice, setSavedNotice] = createSignal("");
	const [savedReviewIds, setSavedReviewIds] = createSignal<ReadonlySet<string>>(new Set());
	const [reviewSaveMessage, setReviewSaveMessage] = createSignal("");

	const session = examSession;
	const attempt = createMemo(() => session()?.attempt);
	const submitted = createMemo(() => attempt()?.status === "submitted");
	const current = createMemo(() => {
		const active = session();
		if (!active) return null;
		const index = Math.min(active.attempt.currentIndex, active.instance.questions.length - 1);
		return active.instance.questions[index] ?? null;
	});
	const review = createMemo(() => {
		const active = session();
		if (!active || !active.attempt.result) return [];
		return buildReviewData(active.instance, active.attempt, active.attempt.result);
	});

	onSettled(() => {
		syncExamClock();
		const interval = setInterval(() => {
			const seconds = syncExamClock();
			const active = examSession();
			if (seconds === 0 && active?.attempt.status === "in-progress") void finishExam();
		}, 1000);
		return () => clearInterval(interval);
	});

	createEffect(
		() => current()?.question.id,
		() => {
			setSavedNotice("");
		}
	);

	const remaining = createMemo(() => {
		const active = session();
		if (!active) return 0;
		return active.instance.untimed ? -1 : active.attempt.remainingSeconds;
	});

	const sectionLabel = (sectionId: string) => {
		if (sectionId === "mcq") return "Multiple choice";
		if (sectionId === "frq") return "Free response";
		if (sectionId === "calc") return "Calculations";
		return sectionId.replace(/-/g, " ");
	};

	const saveReviewQuestion = async (questionId: string) => {
		const profile = activeProfile();
		const active = session();
		const question = active?.instance.questions.find((entry) => entry.question.id === questionId)?.question;
		if (!profile || !question) {
			setReviewSaveMessage("A local profile and an examination question are required.");
			return;
		}
		const result = await saveSavedQuestion({ profileId: profile.id, question, tags: ["exam", question.familyId] });
		if (!result.ok) {
			setReviewSaveMessage(result.error.message);
			return;
		}
		setSavedReviewIds((previous) => new Set(previous).add(questionId));
		setReviewSaveMessage("Question saved to the library.");
	};

	const submissionSummary = (submission: Submission | undefined): string => {
		if (!submission) return "No answer was saved.";
		if (submission.kind === "numeric" || submission.kind === "symbolic") return submission.text;
		if (submission.kind === "choice") return submission.selectedIds.join(", ");
		return Object.entries(submission.parts)
			.map(([id, text]) => `${id}: ${text.trim() || "(blank)"}`)
			.join("\n");
	};

	return (
		<>
		<Show
			when={session()}
			fallback={
				<div class="page narrow">
					<EmptyState action={<Button href="/examine" variant="primary">Choose an examination</Button>}>
						No examination session is active.
					</EmptyState>
				</div>
			}
		>
			{(active) => (
				<Show
					when={!submitted()}
					fallback={
						<div class="page">
							<PageHeader
								eyebrow="Examination report"
								title={active().instance.title}
								lede={`${active().attempt.result?.totalScore ?? 0} of ${active().attempt.result?.maximumScore ?? active().instance.totalPoints} points (${formatPercent(active().attempt.result?.percentage ?? 0, 1)}). ${examSaving() ? "Saving attempt records." : ""}`}
								actions={
									<>
										<Button
											onClick={() => {
												clearExam();
												navigate("/examine");
											}}
											variant="primary"
										>
											New examination
										</Button>
										<Button
											onClick={() => {
												document.querySelectorAll("details").forEach((element) => {
													element.open = true;
												});
												window.print();
											}}
											variant="secondary"
										>
											Print report
										</Button>
										<Button
											onClick={() =>
												openPrintableHtml(
													renderExamWorksheetHtml(active().instance, { includeAnswerKey: false, showPoints: true, showRubric: true })
												)
											}
											variant="secondary"
										>
											Print paper
										</Button>
										<Button
											onClick={() =>
												openPrintableHtml(
													renderExamWorksheetHtml(active().instance, { includeAnswerKey: true, showPoints: true, showRubric: true })
												)
											}
											variant="ghost"
										>
											Answer key
										</Button>
									</>
								}
							/>

							<Show when={examError()}>
								<p role="alert" style={{ color: "var(--danger)" }}>{examError()}</p>
							</Show>

							<div class="stat-row">
								<div class="stat">
									<div class="stat-value">{active().attempt.result?.totalScore ?? 0}</div>
									<div class="stat-label">Total points</div>
								</div>
								<div class="stat">
									<div class="stat-value">{formatPercent(active().attempt.result?.percentage ?? 0, 1)}</div>
									<div class="stat-label">Overall</div>
								</div>
								<For each={active().attempt.result?.sectionScores ?? []}>
									{(section) => (
										<div class="stat">
											<div class="stat-value">{section.score}/{section.maximum}</div>
											<div class="stat-label">{sectionLabel(section.sectionId)}</div>
										</div>
									)}
								</For>
							</div>

							<Callout tone="note" title="Score interpretation">
								This is a practice score against the generated rubric, not a predicted AP score. Qualitative free-response reasoning requires review against the displayed rubric and is not automatically judged.
							</Callout>

							<section class="section" aria-labelledby="review-heading">
								<div class="section-header">
									<h2 class="section-title" id="review-heading">
										Question review
									</h2>
									<span class="section-note">{active().instance.questions.length} questions</span>
								</div>
								<Show when={reviewSaveMessage()}>
									<p class="section-note" role="status">{reviewSaveMessage()}</p>
								</Show>
								<div style={{ display: "flex", "flex-direction": "column", gap: "10px" }}>
									<For each={review()}>
										{(entry) => (
											<details class="workspace-panel" style={{ padding: "0" }}>
												<summary style={{ padding: "12px 16px", cursor: "pointer", display: "flex", "justify-content": "space-between", gap: "12px", "align-items": "center" }}>
													<span>
														<strong>{entry.order + 1}.</strong> <RichText text={entry.prompt.slice(0, 160)} />
													</span>
													<span style={{ display: "flex", gap: "8px", "align-items": "center", "flex-shrink": "0" }}>
														<Show when={entry.needsManualReview}>
															<Badge tone="warning">Rubric review</Badge>
														</Show>
														<Badge tone={entry.status === "correct" ? "success" : entry.score > 0 ? "warning" : "neutral"}>
															{entry.score}/{entry.maximum}
														</Badge>
													</span>
												</summary>
												<div style={{ padding: "0 16px 16px", display: "flex", "flex-direction": "column", gap: "12px" }}>
													<Show when={entry.submission}>
														<div>
															<div class="field-label">Your answer</div>
															<pre style={{ "white-space": "pre-wrap", "font-family": "var(--font-sans)", margin: "4px 0", "font-size": "var(--text-sm)" }}>
																{submissionSummary(entry.submission)}
															</pre>
														</div>
													</Show>
													<div class="control-row">
														<Button
															onClick={() => void saveReviewQuestion(entry.questionId)}
															variant="secondary"
															size="sm"
															disabled={savedReviewIds().has(entry.questionId)}
														>
															{savedReviewIds().has(entry.questionId) ? "Saved" : "Save to library"}
														</Button>
													</div>
													<div>
														<div class="field-label">Correct answer</div>
														<RichText text={entry.correctAnswer} />
													</div>
													<div>
														<div class="field-label">Worked solution</div>
														<For each={entry.solution.steps}>
															{(step) => (
																<div style={{ "margin-top": "6px" }}>
																	<div style={{ "font-size": "var(--text-sm)", "font-weight": "600" }}>{step.title}</div>
																	<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)" }}>{step.explanation}</p>
																	<Show when={step.latex}>
																		<TeX source={step.latex!} display />
																	</Show>
																</div>
															)}
														</For>
													</div>
													<div>
														<div class="field-label">Rubric</div>
														<ul style={{ "font-size": "var(--text-sm)", "padding-left": "18px" }}>
															<For each={entry.rubric}>{(criterion) => <li>{criterion.description} ({criterion.points})</li>}</For>
														</ul>
													</div>
													<Show when={entry.needsManualReview}>
														<Callout tone="warning">
															This response contains reasoning that cannot be graded from a final value alone. Use the rubric to assess the explanation or ask an instructor to review it.
														</Callout>
													</Show>
												</div>
											</details>
										)}
									</For>
								</div>
							</section>
						</div>
					}
				>
					<div class="page wide">
						<div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", gap: "12px", "flex-wrap": "wrap" }}>
							<div>
								<div class="eyebrow">{active().instance.title}</div>
								<div class="section-note">
									Question {active().attempt.currentIndex + 1} of {active().instance.questions.length}
								</div>
							</div>
							<div class="control-row">
								<span class="badge" style={{ "font-variant-numeric": "tabular-nums", color: remaining() >= 0 && remaining() < 300 ? "var(--danger)" : undefined }}>
									{remaining() < 0 ? "Untimed" : `${formatDuration(remaining())} remaining`}
								</span>
								<Button onClick={() => setShowReference(true)} variant="ghost" size="sm" disabled={active().referenceSheets.length === 0}>
									Reference sheet
								</Button>
								<Show when={active().instance.calculatorAllowed}>
									<Button onClick={() => setShowCalculator(true)} variant="ghost" size="sm">
										Calculator
									</Button>
								</Show>
								<Button onClick={() => setConfirmSubmit(true)} variant="primary" size="sm">
									Submit examination
								</Button>
							</div>
						</div>

						<ProgressBar value={active().attempt.currentIndex + 1} max={active().instance.questions.length} label="Examination progress" />

						<div class="split-layout">
							<div>
								<Show when={current()}>
									{(examQuestion) => (
										<div class="workspace-panel" style={{ gap: "20px" }}>
											<div class="metadata-row">
												<span>{examQuestion().points === 1 ? "1 point" : `${examQuestion().points} points`}</span>
												<span>{examQuestion().question.title}</span>
												<button
													type="button"
													class="btn btn-ghost btn-sm"
													style={{ "margin-left": "auto" }}
													onClick={() => toggleExamFlag(examQuestion().question.id)}
												>
													{active().attempt.flaggedQuestionIds.includes(examQuestion().question.id) ? "Unflag" : "Flag for review"}
												</button>
											</div>
											<QuestionView
												question={examQuestion().question}
												submission={active().attempt.submissions[examQuestion().question.id]}
												onSubmit={async (submission) => {
													const saved = await answerExamQuestion(examQuestion().question.id, submission);
													setSavedNotice(saved ? "Answer saved locally for this examination." : "");
												}}
												submitLabel="Save answer"
											/>
											<Show when={savedNotice()}>
												<p class="section-note" role="status">{savedNotice()}</p>
											</Show>
											<div class="control-row" style={{ "border-top": "1px solid var(--border)", "padding-top": "12px" }}>
												<Button onClick={() => moveExam(-1)} variant="ghost" size="sm">
													Previous
												</Button>
												<Button onClick={() => moveExam(1)} variant="secondary" size="sm">
													Next
												</Button>
											</div>
										</div>
									)}
								</Show>
							</div>

							<aside class="sticky-aside">
								<div class="workspace-panel">
									<h2 class="card-title">Question navigator</h2>
									<div style={{ display: "flex", "flex-wrap": "wrap", gap: "5px" }}>
										<For each={active().instance.questions}>
											{(examQuestion, index) => {
												const answered = createMemo(() => Boolean(active().attempt.submissions[examQuestion.question.id]));
												const flagged = createMemo(() => active().attempt.flaggedQuestionIds.includes(examQuestion.question.id));
												const isCurrent = createMemo(() => index() === active().attempt.currentIndex);
												return (
													<button
														type="button"
														class="btn btn-sm"
														style={{
															"min-width": "32px",
															padding: "4px 6px",
															background: isCurrent() ? "var(--accent)" : answered() ? "var(--accent-soft)" : "var(--surface)",
															color: isCurrent() ? "var(--accent-contrast)" : "var(--text)",
															border: flagged() ? "1px solid var(--warning)" : undefined
														}}
														aria-label={`Question ${index() + 1}${answered() ? ", answered" : ""}${flagged() ? ", flagged" : ""}`}
														onClick={() => jumpToQuestion(examQuestion.question.id)}
													>
														{index() + 1}
													</button>
												);
											}}
										</For>
									</div>
									<dl class="definition-list" style={{ "margin-top": "12px" }}>
										<dt>Answered</dt>
										<dd>{Object.keys(active().attempt.submissions).length}</dd>
										<dt>Flagged</dt>
										<dd>{active().attempt.flaggedQuestionIds.length}</dd>
									</dl>
								</div>
								<div class="workspace-panel">
									<h2 class="card-title">Examination conditions</h2>
									<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)", "line-height": "1.5" }}>
										Calculator: {active().instance.calculatorAllowed ? "permitted" : "not permitted"}. Answers are saved locally. {active().instance.untimed ? "No countdown or automatic submission applies to this paper." : "The clock runs continuously until you submit."}
									</p>
								</div>
							</aside>
						</div>
					</div>
				</Show>
			)}
		</Show>
		<Dialog
			open={showReference()}
			title="AP Physics 1 reference sheet"
			onClose={() => setShowReference(false)}
			actions={<Button onClick={() => setShowReference(false)} variant="secondary">Close</Button>}
		>
			<For each={session()?.referenceSheets ?? []}>
				{(sheet) => (
					<div style={{ display: "flex", "flex-direction": "column", gap: "16px" }}>
						<For each={sheet.sections}>
							{(section) => (
								<section>
									<h3 style={{ "font-size": "var(--text-sm)", "font-weight": "600", "margin-bottom": "6px" }}>{section.heading}</h3>
									<For each={section.equations}>
										{(equation) => (
											<div style={{ display: "flex", "flex-direction": "column", gap: "2px", "margin-bottom": "6px" }}>
												<TeX source={equation.latex} display />
												<span style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)" }}>{equation.description}</span>
											</div>
										)}
									</For>
								</section>
							)}
						</For>
						<section>
							<h3 style={{ "font-size": "var(--text-sm)", "font-weight": "600", "margin-bottom": "6px" }}>Constants</h3>
							<dl class="definition-list">
								<For each={sheet.constants}>
									{(constant) => (
										<>
											<dt>{constant.symbol}</dt>
											<dd>{constant.value} {constant.unit}</dd>
										</>
									)}
								</For>
							</dl>
						</section>
					</div>
				)}
			</For>
		</Dialog>
		<CalculatorDialog open={showCalculator()} onClose={() => setShowCalculator(false)} />
		<Dialog
			open={confirmSubmit()}
			title="Submit the examination?"
			onClose={() => setConfirmSubmit(false)}
			actions={
				<>
					<Button onClick={() => setConfirmSubmit(false)} variant="secondary">Keep working</Button>
					<Button
						onClick={() => {
							setConfirmSubmit(false);
							void finishExam();
						}}
						variant="primary"
					>
						Submit and score
					</Button>
				</>
			}
		>
			<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "line-height": "1.6" }}>
				{Object.keys(session()?.attempt.submissions ?? {}).length} of {session()?.instance.questions.length ?? 0} questions have saved answers. You will not be able to change answers after submission.
			</p>
		</Dialog>
		</>
	);
}
