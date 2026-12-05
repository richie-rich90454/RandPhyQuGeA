import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge, EmptyState, ProgressBar } from "../../ui/Feedback";
import { QuestionView, SolutionPanel } from "../../ui/QuestionView";
import { formatDuration, formatPercent, pluralize } from "../format";
import {
	clearPractice,
	finishPractice,
	practiceSaveError,
	practiceScore,
	practiceSession,
	revealPracticeHint,
	startPractice,
	submitPracticeAnswer,
	togglePracticeFlag,
	togglePracticeSolution
} from "../practice";
import { navigate } from "../router";
import { activeProfile } from "../profile";
import { feedbackMode } from "../preferences";
import { saveSavedQuestion } from "../../storage";
import { openPrintableHtml } from "../download";
import { renderWorksheetHtml } from "../../export";

export function PracticeSessionPage(): JSX.Element {
	const [index, setIndex] = createSignal(0);
	const [elapsed, setElapsed] = createSignal(0);
	const [reviewIndex, setReviewIndex] = createSignal<number | null>(null);
	const [savedIds, setSavedIds] = createSignal<ReadonlySet<string>>(new Set());
	const [saveMessage, setSaveMessage] = createSignal("");

	createEffect(
		() => practiceSession()?.startedAt,
		(startedAt) => {
			if (!startedAt) return;
			const update = () => setElapsed(Math.floor(((practiceSession()?.finishedAt ?? Date.now()) - startedAt) / 1000));
			update();
			const interval = setInterval(update, 1000);
			return () => clearInterval(interval);
		}
	);

	const session = practiceSession;
	const entry = createMemo(() => session()?.entries[index()]);
	const score = createMemo(() => (session() ? practiceScore(session()!) : { score: 0, maximum: 0, answered: 0 }));
	const finished = createMemo(() => Boolean(session()?.finishedAt));
	const reviewEntry = createMemo(() => {
		const current = session();
		const position = reviewIndex();
		return current && position !== null ? current.entries[position] : undefined;
	});

	const go = (offset: number) => {
		const current = session();
		if (!current) return;
		setIndex((value) => Math.max(0, Math.min(current.entries.length - 1, value + offset)));
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const saveCurrentQuestion = async () => {		const profile = activeProfile();
		const question = entry()?.question;
		if (!profile || !question) {
			setSaveMessage("A local profile is required to save questions.");
			return;
		}
		const result = await saveSavedQuestion({ profileId: profile.id, question, tags: ["practice", question.familyId] });
		if (!result.ok) {
			setSaveMessage(result.error.message);
			return;
		}
		setSavedIds((previous) => new Set(previous).add(question.id));
		setSaveMessage("Saved to the library.");
	};

	const printWorksheet = (includeAnswerKey: boolean) => {
		const current = session();
		if (!current) return;
		try {
			openPrintableHtml(
				renderWorksheetHtml(
					current.entries.map((item) => item.question),
					{ title: "AP Physics 1 Practice", subtitle: `${current.entries.length} generated questions`, includeAnswerKey, showRubric: includeAnswerKey }
				)
			);
		} catch (error) {
			setSaveMessage(error instanceof Error ? error.message : "The printable worksheet could not be opened.");
		}
	};

	return (
		<Show
			when={session()}
			fallback={
				<div class="page narrow">
					<EmptyState action={<Button href="/practice" variant="primary">Build a problem set</Button>}>
						No practice session is active.
					</EmptyState>
				</div>
			}
		>
			{(active) => (
				<Show
					when={!finished() || reviewEntry()}
					fallback={
						<div class="page">
							<PageHeader
								eyebrow="Practice complete"
								title="Session review"
								lede={`${pluralize(score().answered, "question")} answered with ${score().score} of ${score().maximum} available points.`}
								actions={
									<>
										<Button
											onClick={() => {
												const result = startPractice({ ...active().config, seed: undefined });
												if (!result.ok) {
													setSaveMessage(result.message ?? "A new set could not be generated.");
													return;
												}
												setIndex(0);
												setReviewIndex(null);
												setSaveMessage("New set generated from the same configuration.");
												window.scrollTo({ top: 0, behavior: "smooth" });
											}}
											variant="primary"
										>
											Practice again
										</Button>
										<Button href="/practice" variant="secondary">
											New practice set
										</Button>
										<Button onClick={() => printWorksheet(false)} variant="secondary">
											Print worksheet
										</Button>
										<Button onClick={() => printWorksheet(true)} variant="secondary">
											Print answer key
										</Button>
										<Button
											onClick={() => {
												clearPractice();
												navigate("/");
											}}
											variant="secondary"
										>
											Return home
										</Button>
									</>
								}
							/>
							<Show when={saveMessage()}>
								<p role="status" class="section-note">{saveMessage()}</p>
							</Show>
							<div class="stat-row">
								<div class="stat">
									<div class="stat-value">{score().answered}/{active().entries.length}</div>
									<div class="stat-label">Answered</div>
								</div>
								<div class="stat">
									<div class="stat-value">{score().maximum > 0 ? formatPercent(score().score / score().maximum) : "—"}</div>
									<div class="stat-label">Score on answered problems</div>
								</div>
								<div class="stat">
									<div class="stat-value">{formatDuration(elapsed())}</div>
									<div class="stat-label">Session time</div>
								</div>
							</div>
							<div class="flat-list">
								<For each={active().entries}>
									{(item, itemIndex) => (
										<button
											type="button"
											class="list-link"
											style={{ background: "transparent", border: "0", "border-bottom": "1px solid var(--border)", "text-align": "left", width: "100%" }}
											onClick={() => {
												setIndex(itemIndex());
												setReviewIndex(itemIndex());
											}}
										>
											<div>
												<div class="list-link-title">
													{itemIndex() + 1}. {item.question.title}
												</div>
												<div class="list-link-meta">
													{item.grade ? `${item.grade.status.replace("-", " ")}, ${item.grade.score}/${item.grade.maxScore}` : "Not answered"}
													{item.flagged ? " (flagged for review)" : ""}
												</div>
											</div>
											<Badge tone={item.grade?.status === "correct" ? "success" : item.grade ? "warning" : "neutral"}>
												{item.grade?.status === "correct" ? "Correct" : item.grade ? "Review" : "Skipped"}
											</Badge>
										</button>
									)}
								</For>
							</div>
						</div>
					}
				>
					<div class="page">
						<div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", gap: "16px", "flex-wrap": "wrap" }}>
							<div>
								<div class="eyebrow">Practice</div>
								<div class="section-note">
									Question {index() + 1} of {active().entries.length}, {formatDuration(elapsed())}
								</div>
							</div>
							<div class="control-row">
								<Show when={finished()}>
									<Button onClick={() => setReviewIndex(null)} variant="secondary" size="sm">
										Back to summary
									</Button>
								</Show>
								<Button onClick={() => go(-1)} variant="ghost" size="sm" ariaLabel="Previous question" disabled={finished()}>
									Previous
								</Button>
								<Button onClick={() => go(1)} variant="secondary" size="sm" ariaLabel="Next question" disabled={finished()}>
									Next
								</Button>
								<Show when={!finished() && entry()}>
									<Button onClick={() => togglePracticeFlag(index())} variant="ghost" size="sm">
										{entry()!.flagged ? "Unflag" : "Flag for review"}
									</Button>
								</Show>
								<Show when={!finished()}>
									<Button
										onClick={() => {
											finishPractice();
											setReviewIndex(null);
											window.scrollTo({ top: 0, behavior: "smooth" });
										}}
										variant="primary"
										size="sm"
									>
										Finish session
									</Button>
								</Show>
							</div>
						</div>

						<ProgressBar value={index() + 1} max={active().entries.length} label="Practice progress" />

						<Show when={entry()}>
							{(current) => (
								<div class="split-layout">
									<div class="workspace-panel" style={{ gap: "24px" }}>
										<QuestionView
											question={current().question}
											submission={current().submission}
											grade={feedbackMode() === "deferred" && !finished() ? undefined : current().grade}
											onSubmit={(submission) => submitPracticeAnswer(index(), submission)}
											disabled={finished() || Boolean(current().grade)}
										/>
										<SolutionPanel
											question={current().question}
											hintsRevealed={current().hintsRevealed}
											onRevealHint={() => revealPracticeHint(index())}
											showSolution={current().showSolution}
											onToggleSolution={() => togglePracticeSolution(index())}
										/>
									</div>

									<aside class="sticky-aside">
										<div class="workspace-panel">
											<h2 class="card-title">Problem context</h2>
											<dl class="definition-list">
												<dt>Family</dt>
												<dd>{current().question.familyId}</dd>
												<dt>Difficulty</dt>
												<dd>{current().question.difficulty} of 5</dd>
												<dt>Seed</dt>
												<dd style={{ "font-variant-numeric": "tabular-nums" }}>{current().question.provenance.seed}</dd>
												<dt>Model</dt>
												<dd>{current().question.provenance.modelKind}</dd>
											</dl>
											<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)", "line-height": "1.5" }}>
												The seed and family version reproduce this question. Validation: {current().question.provenance.validation.join(", ")}.
											</p>
											<Button
												onClick={saveCurrentQuestion}
												variant="secondary"
												size="sm"
												disabled={savedIds().has(current().question.id)}
											>
												{savedIds().has(current().question.id) ? "Saved" : "Save question"}
											</Button>
											<Show when={saveMessage()}>
												<p class="section-note" role="status">{saveMessage()}</p>
											</Show>
											<Show when={practiceSaveError()}>
												<p class="section-note" style={{ color: "var(--danger)" }} role="alert">
													Attempt storage: {practiceSaveError()}
												</p>
											</Show>
										</div>
										<div class="workspace-panel">
											<h2 class="card-title">Question map</h2>
											<div style={{ display: "flex", "flex-wrap": "wrap", gap: "6px" }}>
												<For each={active().entries}>
													{(item, itemIndex) => (
														<button
															type="button"
															class="btn btn-sm"
															style={{
																"min-width": "34px",
																background: itemIndex() === index() ? "var(--accent)" : item.grade ? "var(--accent-soft)" : "var(--surface)",
																color: itemIndex() === index() ? "var(--accent-contrast)" : "var(--text)",
																border: item.flagged ? "1px solid var(--warning)" : undefined
															}}
															aria-label={`Question ${itemIndex() + 1}${item.flagged ? ", flagged" : ""}`}
															onClick={() => setIndex(itemIndex())}
														>
															{itemIndex() + 1}
														</button>
													)}
												</For>
											</div>
										</div>
									</aside>
								</div>
							)}
						</Show>
					</div>
				</Show>
			)}
		</Show>
	);
}
