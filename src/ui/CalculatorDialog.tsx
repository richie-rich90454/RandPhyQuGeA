import type { JSX } from "@solidjs/web";
import { createSignal, For, Show } from "solid-js";
import { Dialog } from "./Dialog";
import { Button } from "./Button";
import { evaluate, parseMath } from "../math";

interface Calculation {
	readonly expression: string;
	readonly result: string;
}

export function CalculatorDialog(props: { open: boolean; onClose: () => void }): JSX.Element {
	const [expression, setExpression] = createSignal("");
	const [answer, setAnswer] = createSignal(0);
	const [history, setHistory] = createSignal<readonly Calculation[]>([]);
	const [error, setError] = createSignal("");

	const calculate = () => {
		setError("");
		if (!expression().trim()) return;
		const parsed = parseMath(expression());
		if (!parsed.ok) {
			setError(parsed.error.message);
			return;
		}
		const result = evaluate(parsed.value, { ans: answer() });
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		setAnswer(result.value);
		setHistory((previous) => [{ expression: expression(), result: String(result.value) }, ...previous].slice(0, 8));
	};

	const append = (text: string) => setExpression((current) => current + text);

	return (
		<Dialog
			open={props.open}
			title="Scientific calculator"
			onClose={props.onClose}
			actions={
				<>
					<Button onClick={() => { setExpression(""); setError(""); }} variant="ghost">Clear</Button>
					<Button onClick={props.onClose} variant="secondary">Close</Button>
				</>
			}
		>
			<div style={{ display: "flex", "flex-direction": "column", gap: "12px" }}>
				<label class="field">
					<span class="field-label">Expression</span>
					<input
						class="input"
						type="text"
						value={expression()}
						placeholder="sqrt(2) * 9.8 / sin(pi/4)"
						onInput={(event) => setExpression(event.currentTarget.value)}
						onKeyDown={(event) => {
							if (event.key === "Enter") {
								event.preventDefault();
								calculate();
							}
						}}
					/>
				</label>
				<div class="control-row">
					<For each={["+", "-", "*", "/", "^", "(", ")", "sqrt(", "sin(", "cos(", "tan(", "pi", "ans"]}>
						{(key) => (
							<button type="button" class="btn btn-secondary btn-sm" onClick={() => append(key)}>
								{key === "(" ? "(" : key.replace("(", "")}
							</button>
						)}
					</For>
					<Button onClick={calculate} variant="primary" size="sm">=</Button>
				</div>
				<div class="workspace-panel">
					<div class="stat-label">Result</div>
					<div class="stat-value" aria-live="polite">{answer()}</div>
				</div>
				<Show when={error()}>
					<p role="alert" style={{ color: "var(--danger)", "font-size": "var(--text-sm)" }}>{error()}</p>
				</Show>
				<p class="section-note">
					Uses the validated expression parser. Trigonometric functions use radians. Use <code>ans</code> for the previous result. Unit conversion is handled by the answer grader, not this calculator.
				</p>
				<Show when={history().length > 0}>
					<div>
						<div class="field-label">History</div>
						<ol style={{ "font-size": "var(--text-sm)", "padding-left": "18px" }}>
							<For each={history()}>
								{(entry) => <li>{entry.expression} = {entry.result}</li>}
							</For>
						</ol>
					</div>
				</Show>
			</div>
		</Dialog>
	);
}
