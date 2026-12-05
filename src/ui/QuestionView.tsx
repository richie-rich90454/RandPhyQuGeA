import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, For, Show, Switch, Match } from "solid-js";
import type { GeneratedQuestion } from "../generation/types";
import type { Submission } from "../assessment/types";
import type { GradeOutcome } from "../grading/types";
import { RichText, TeX } from "./TeX";
import { Badge } from "./Feedback";
import { Diagram } from "../diagrams";
import { mathInput } from "../app/preferences";
import { difficultyLabel } from "../app/format";

export interface QuestionViewProps {
	readonly question: GeneratedQuestion;
	readonly submission?: Submission;
	readonly grade?: GradeOutcome;
	readonly onSubmit: (submission: Submission) => void;
	readonly disabled?: boolean;
	readonly submitLabel?: string;
}

function choiceLetter(index: number): string {
	return String.fromCharCode(65 + index);
}

export function QuestionView(props: QuestionViewProps): JSX.Element {
	let textInput: HTMLInputElement | undefined;
	const [text, setText] = createSignal("");
	const [selected, setSelected] = createSignal<readonly string[]>([]);
	const [partTexts, setPartTexts] = createSignal<Readonly<Record<string, string>>>({});

	createEffect(
		() => props.question.id,
		() => {
			setText("");
			setSelected([]);
			setPartTexts({});
			const previous = props.submission;
			if (previous?.kind === "numeric" || previous?.kind === "symbolic") setText(previous.text);
			if (previous?.kind === "choice") setSelected(previous.selectedIds);
			if (previous?.kind === "free-response") setPartTexts(previous.parts);
			queueMicrotask(() => textInput?.focus());
		}
	);

	const submit = () => {
		if (props.disabled || !hasAnswer()) return;
		const answer = props.question.answer;
		if (answer.type === "choice") {
			props.onSubmit({ kind: "choice", selectedIds: selected() });
			return;
		}
		if (answer.type === "numeric") {
			props.onSubmit({ kind: "numeric", text: text().trim() });
			return;
		}
		if (answer.type === "symbolic") {
			props.onSubmit({ kind: "symbolic", text: text().trim() });
			return;
		}
		if (answer.type === "free-response") {
			props.onSubmit({ kind: "free-response", parts: partTexts() });
			return;
		}
		props.onSubmit({ kind: "numeric", text: text().trim() });
	};

	const toggleChoice = (id: string) => {
		if (props.question.format === "multiple-choice") {
			setSelected([id]);
			return;
		}
		setSelected((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
	};

	const isSelected = (id: string) => selected().includes(id);

	const hasAnswer = () => {
		const answer = props.question.answer;
		if (answer.type === "choice") return selected().length > 0;
		if (answer.type === "free-response") return Object.values(partTexts()).some((value) => value.trim().length > 0);
		return text().trim().length > 0;
	};

	return (
		<div style={{ display: "flex", "flex-direction": "column", gap: "24px" }}>
			<div style={{ display: "flex", "align-items": "center", gap: "8px", "flex-wrap": "wrap" }}>
				<Badge tone="accent">{props.question.format === "multiple-choice" ? "Multiple choice" : props.question.format === "multi-select" ? "Multi-select" : props.question.format === "symbolic" ? "Symbolic" : props.question.format === "numeric" ? "Calculation" : "Free response"}</Badge>
				<Badge>{difficultyLabel(props.question.difficulty)}</Badge>
				<span class="section-note" style={{ "margin-left": "auto", "font-size": "var(--text-xs)" }}>
					Seed {props.question.provenance.seed}
				</span>
			</div>

			<div>
				<h2 style={{ "font-size": "var(--text-xl)", "font-weight": "600", "line-height": "1.45" }}>
					<RichText text={props.question.prompt} />
				</h2>
			</div>

			<Show when={props.question.diagram}>
				<figure class="lesson-figure">
					<Diagram spec={props.question.diagram!} />
				</figure>
			</Show>

			<Switch>
				<Match when={props.question.choices && props.question.choices.length > 0}>
					<div class="choice-list" role={props.question.format === "multiple-choice" ? "radiogroup" : "group"} aria-label="Answer choices">
						<For each={props.question.choices}>
							{(choice, index) => {
								const correct = () => {
									const answer = props.question.answer;
									return answer.type === "choice" && answer.correctIds.includes(choice.id);
								};
								const gradedClass = () => {
									if (!props.grade) return "";
									if (isSelected(choice.id) && props.grade.status === "correct") return "choice-correct";
									if (isSelected(choice.id) && props.grade.status !== "correct") return "choice-incorrect";
									if (correct() && props.grade.status !== "correct") return "choice-correct";
									return "";
								};
								return (
									<button
										type="button"
										class={`choice ${gradedClass()}`}
										role={props.question.format === "multiple-choice" ? "radio" : "checkbox"}
										aria-checked={isSelected(choice.id) ? "true" : "false"}
										disabled={props.disabled}
										onClick={() => toggleChoice(choice.id)}
									>
										<span class="choice-letter">{choiceLetter(index())}</span>
										<span>
											<RichText text={choice.content} />
											<Show when={props.grade && choice.rationale && (isSelected(choice.id) || correct())}>
												<span style={{ display: "block", "margin-top": "6px", "font-size": "var(--text-xs)", color: "var(--text-secondary)" }}>
													{choice.rationale}
												</span>
											</Show>
										</span>
									</button>
								);
							}}
						</For>
					</div>
				</Match>
				<Match when={props.question.answer.type === "numeric"}>
					<div class="field">
						<label class="field-label" for="answer-input">
							Your answer
						</label>
						<input
							ref={textInput}
							id="answer-input"
							class="input"
							type="text"
							inputmode="decimal"
							placeholder="Enter a value with units, for example 12.5 m/s^2"
							value={text()}
							disabled={props.disabled}
							onInput={(event) => setText(event.currentTarget.value)}
							onKeyDown={(event) => {
								if (event.key === "Enter") {
									event.preventDefault();
									submit();
								}
							}}
						/>
						<span class="field-hint">Units are required when the answer has a physical dimension.</span>
					</div>
				</Match>
				<Match when={props.question.answer.type === "symbolic"}>
					<div class="field">
						<label class="field-label" for="symbolic-input">
							Your expression
						</label>
						<input
							ref={textInput}
							id="symbolic-input"
							class="input"
							type="text"
							placeholder={mathInput() === "latex" ? "\\frac{1}{2}mv^2" : "m*v^2/2"}
							value={text()}
							disabled={props.disabled}
							onInput={(event) => setText(event.currentTarget.value)}
							onKeyDown={(event) => {
								if (event.key === "Enter") {
									event.preventDefault();
									submit();
								}
							}}
						/>
						<span class="field-hint">
							Symbolic equivalence is checked algebraically. If equivalence cannot be established, the result is reported as undetermined rather than marked wrong.
						</span>
					</div>
				</Match>
				<Match when={props.question.answer.type === "free-response"}>
					<div style={{ display: "flex", "flex-direction": "column", gap: "18px" }}>
						<For each={(props.question.answer as Extract<typeof props.question.answer, { type: "free-response" }>).parts}>
							{(part, index) => (
								<div class="workspace-panel" style={{ gap: "10px" }}>
									<div style={{ display: "flex", "justify-content": "space-between", gap: "8px", "align-items": "baseline" }}>
										<div class="field-label">
											Part {String.fromCharCode(97 + index())}. <RichText text={part.prompt} />
										</div>
										<Badge>{part.points} {part.points === 1 ? "point" : "points"}</Badge>
									</div>
									<Show
										when={part.answer.type === "qualitative"}
										fallback={
											<input
												class="input"
												type="text"
												aria-label={`Answer for part ${String.fromCharCode(97 + index())}`}
												placeholder="Enter the value or expression for this part"
												value={partTexts()[part.id] ?? ""}
												disabled={props.disabled}
												onInput={(event) =>
													setPartTexts((current) => ({ ...current, [part.id]: event.currentTarget.value }))
												}
											/>
										}
									>
										<textarea
											class="textarea"
											rows={3}
											aria-label={`Reasoning for part ${String.fromCharCode(97 + index())}`}
											placeholder="Write your reasoning. This part is reviewed against the rubric and is not graded automatically."
											value={partTexts()[part.id] ?? ""}
											disabled={props.disabled}
											onInput={(event) =>
												setPartTexts((current) => ({ ...current, [part.id]: event.currentTarget.value }))
											}
										/>
									</Show>
									<div class="section-note">
										Rubric: {part.rubric.map((criterion) => criterion.description).join("; ")}
									</div>
								</div>
							)}
						</For>
					</div>
				</Match>
			</Switch>

			<div class="control-row">
				<button
					type="button"
					class="btn btn-primary"
					onClick={submit}
					disabled={props.disabled || !hasAnswer()}
				>
					{props.submitLabel ?? "Check answer"}
				</button>
			</div>

			<Show when={props.grade}>
				{(grade) => (
					<div
						class={`feedback ${grade().status === "correct" ? "correct" : grade().status === "undetermined" ? "undetermined" : "incorrect"}`}
						role="status"
						aria-live="polite"
					>
						<div style={{ "font-weight": "600", "margin-bottom": "4px" }}>
							{grade().status === "correct" ? "Correct" : grade().status === "partially-correct" ? `Partially correct — ${grade().score} of ${grade().maxScore}` : grade().status === "undetermined" ? "Equivalence could not be determined" : `Incorrect — ${grade().score} of ${grade().maxScore}`}
						</div>
						<For each={grade().feedback}>{(line) => <div>{line}</div>}</For>
						<Show when={grade().correctAnswer}>
							<div style={{ "margin-top": "6px" }}>
								Answer: <TeX source={grade().correctAnswer} />
							</div>
						</Show>
					</div>
				)}
			</Show>
		</div>
	);
}

export function SolutionPanel(props: { question: GeneratedQuestion; hintsRevealed: number; onRevealHint: () => void; showSolution: boolean; onToggleSolution: () => void; }): JSX.Element {
	return (
		<div style={{ display: "flex", "flex-direction": "column", gap: "16px", "border-top": "1px solid var(--border)", "padding-top": "16px" }}>
			<div class="control-row">
				<button type="button" class="btn btn-secondary btn-sm" onClick={props.onRevealHint} disabled={props.hintsRevealed >= props.question.hints.length}>
					{props.hintsRevealed >= props.question.hints.length ? "All hints shown" : `Show hint ${props.hintsRevealed + 1} of ${props.question.hints.length}`}
				</button>
				<button type="button" class="btn btn-ghost btn-sm" onClick={props.onToggleSolution}>
					{props.showSolution ? "Hide solution" : "Show worked solution"}
				</button>
			</div>

			<Show when={props.hintsRevealed > 0}>
				<ol style={{ display: "flex", "flex-direction": "column", gap: "8px", "font-size": "var(--text-sm)", "padding-left": "20px" }}>
					<For each={props.question.hints.slice(0, props.hintsRevealed)}>
						{(hint) => (
							<li>
								<RichText text={hint} />
							</li>
						)}
					</For>
				</ol>
			</Show>

			<Show when={props.showSolution}>
				<section aria-label="Worked solution" style={{ display: "flex", "flex-direction": "column", gap: "14px" }}>
					<h3 style={{ "font-size": "var(--text-lg)", "font-weight": "600" }}>Worked solution</h3>
					<For each={props.question.solution.steps}>
						{(step, index) => (
							<div style={{ display: "grid", "grid-template-columns": "28px minmax(0, 1fr)", gap: "8px" }}>
								<span style={{ color: "var(--text-tertiary)", "font-variant-numeric": "tabular-nums" }}>{index() + 1}.</span>
								<div>
									<div style={{ "font-weight": "600", "font-size": "var(--text-sm)" }}>{step.title}</div>
									<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "line-height": "1.6" }}>{step.explanation}</p>
									<Show when={step.latex}>
										<TeX source={step.latex!} display />
									</Show>
								</div>
							</div>
						)}
					</For>
					<div class="feedback correct">
						<div style={{ "font-weight": "600" }}>Final answer</div>
						<RichText text={props.question.solution.finalAnswer} />
					</div>
					<Show when={props.question.solution.verification}>
						<div class="callout note">
							<div class="callout-title">Verification</div>
							<div class="callout-body">{props.question.solution.verification}</div>
						</div>
					</Show>
					<Show when={props.question.solution.misconceptions.length > 0}>
						<div>
							<h4 style={{ "font-size": "var(--text-sm)", "font-weight": "600", "margin-bottom": "8px" }}>Common misconceptions</h4>
							<For each={props.question.solution.misconceptions}>
								{(misconception) => (
									<div style={{ "margin-bottom": "10px", "font-size": "var(--text-sm)" }}>
										<div style={{ color: "var(--danger)" }}>{misconception.statement}</div>
										<div style={{ color: "var(--text-secondary)" }}>{misconception.correction}</div>
									</div>
								)}
							</For>
						</div>
					</Show>
					<Show when={props.question.solution.alternatives.length > 0}>
						<div>
							<h4 style={{ "font-size": "var(--text-sm)", "font-weight": "600", "margin-bottom": "8px" }}>Alternative approach</h4>
							<For each={props.question.solution.alternatives}>
								{(alternative) => (
									<div style={{ "margin-bottom": "10px" }}>
										<div style={{ "font-weight": "600", "font-size": "var(--text-sm)" }}>{alternative.title}</div>
										<For each={alternative.steps}>
											{(step) => (
												<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)" }}>
													{step.explanation}
												</p>
											)}
										</For>
									</div>
								)}
							</For>
						</div>
					</Show>
				</section>
			</Show>
		</div>
	);
}
