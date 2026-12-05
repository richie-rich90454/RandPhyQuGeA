import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Dialog";
import { curriculum } from "../../curriculum";
import { currentRoute, navigate } from "../router";
import { defaultDifficulty, setDefaultDifficulty, saveLearningPreferences } from "../preferences";
import { startPractice } from "../practice";
import { difficultyLabel } from "../format";
import { listFamilies } from "../../generation/api";
import type { QuestionFormat } from "../../generation/types";

const allFormats: readonly { value: QuestionFormat; label: string }[] = [
	{ value: "numeric", label: "Numerical calculation" },
	{ value: "symbolic", label: "Symbolic expression" },
	{ value: "multiple-choice", label: "Multiple choice" },
	{ value: "multi-select", label: "Multi-select" },
	{ value: "free-response", label: "Free response" }
];

export function PracticePage(): JSX.Element {
	const queryUnit = currentRoute().query.unit;
	const queryTopic = currentRoute().query.topic;
	const [unitId, setUnitId] = createSignal(queryUnit ?? "");
	const [topicId, setTopicId] = createSignal(queryTopic ?? "");
	const [difficulty, setDifficulty] = createSignal(defaultDifficulty());
	const [count, setCount] = createSignal(10);
	const [formats, setFormats] = createSignal<readonly QuestionFormat[]>([]);
	const [seed, setSeed] = createSignal(currentRoute().query.seed ?? "");
	const [error, setError] = createSignal("");

	createEffect(
		() => currentRoute().query,
		(query) => {
			setUnitId(query.unit ?? "");
			setTopicId(query.topic ?? "");
			setSeed(query.seed ?? "");
		}
	);

	const selectedUnit = createMemo(() => curriculum.units.find((unit) => unit.id === unitId()));
	const availableFamilies = createMemo(() =>
		listFamilies({
			unitIds: unitId() ? [unitId()] : undefined,
			topicIds: topicId() ? [topicId()] : undefined,
			formats: formats().length > 0 ? formats() : undefined
		})
	);

	const toggleFormat = (format: QuestionFormat) => {
		setFormats((current) => (current.includes(format) ? current.filter((entry) => entry !== format) : [...current, format]));
	};

	const start = () => {
		setError("");
		if (availableFamilies().length === 0) {
			setError("No question families match these filters. Choose a broader unit or include more formats.");
			return;
		}
		const result = startPractice({
			unitId: unitId() || undefined,
			topicId: topicId() || undefined,
			difficulty: difficulty(),
			count: count(),
			formats: formats(),
			seed: seed().trim() || undefined
		});
		if (!result.ok) {
			setError(result.message ?? "Practice could not start.");
			return;
		}
		setDefaultDifficulty(difficulty());
		saveLearningPreferences({ defaultDifficulty: difficulty() });
		navigate("/practice/session");
	};

	return (
		<div class="page">
			<PageHeader
				eyebrow="Practice"
				title="Build a problem set"
				lede="Each problem is generated from a physical model. The seed fixes the question family and parameters, and the answer is checked against the same model."
			/>

			<div class="split-layout">
				<div style={{ display: "flex", "flex-direction": "column", gap: "24px", "min-width": "0" }}>
					<section class="section">
						<div class="section-header">
							<h2 class="section-title">Scope</h2>
							<span class="section-note">{availableFamilies().length} families available</span>
						</div>
						<Field label="Unit">
							<select
								class="select"
								value={unitId()}
								onChange={(event) => {
									setUnitId(event.currentTarget.value);
									setTopicId("");
								}}
							>
								<option value="">All AP Physics 1 units</option>
								<For each={curriculum.units}>
									{(unit) => <option value={unit.id}>Unit {unit.number} — {unit.title}</option>}
								</For>
							</select>
						</Field>
						<Show when={selectedUnit()}>
							{(unit) => (
								<Field label="Topic" hint="Leave blank to mix every topic in the selected unit.">
									<select class="select" value={topicId()} onChange={(event) => setTopicId(event.currentTarget.value)}>
										<option value="">All topics in this unit</option>
										<For each={unit().topics}>{(topic) => <option value={topic.id}>{topic.code} — {topic.title}</option>}</For>
									</select>
								</Field>
							)}
						</Show>
						<Field label="Difficulty">
							<select class="select" value={String(difficulty())} onChange={(event) => setDifficulty(Number(event.currentTarget.value))}>
								<option value="1">Foundational</option>
								<option value="2">Developing</option>
								<option value="3">Proficient</option>
								<option value="4">Advanced</option>
								<option value="5">Challenging</option>
							</select>
						</Field>
						<Field label="Seed (optional)" hint="A fixed seed reproduces the same family selection and parameters. Leave blank for a new set.">
							<input class="input" type="text" value={seed()} onInput={(event) => setSeed(event.currentTarget.value)} placeholder="e.g. review-2026" />
						</Field>
						<Field label="Number of questions">
							<select class="select" value={String(count())} onChange={(event) => setCount(Number(event.currentTarget.value))}>
								<option value="5">5 questions</option>
								<option value="10">10 questions</option>
								<option value="15">15 questions</option>
								<option value="20">20 questions</option>
							</select>
						</Field>
						<fieldset>
							<legend>Question formats</legend>
							<div style={{ display: "flex", "flex-direction": "column", gap: "6px" }}>
								<For each={allFormats}>
									{(format) => (
										<label class="checkbox-row">
											<input
												type="checkbox"
												checked={formats().includes(format.value)}
												onChange={() => toggleFormat(format.value)}
											/>
											<span>{format.label}</span>
										</label>
									)}
								</For>
							</div>
							<span class="field-hint">With no format selected, every supported format is eligible.</span>
						</fieldset>
					</section>
				</div>

				<aside class="sticky-aside">
					<div class="workspace-panel">
						<h2 class="card-title">Session summary</h2>
						<dl class="definition-list">
							<dt>Unit</dt>
							<dd>{selectedUnit()?.title ?? "All units"}</dd>
							<dt>Questions</dt>
							<dd>{count()}</dd>
							<dt>Difficulty</dt>
							<dd>{difficultyLabel(difficulty())}</dd>
							<dt>Families</dt>
							<dd>{availableFamilies().length}</dd>
							<dt>Seed</dt>
							<dd>{seed().trim() || "Generated automatically"}</dd>
						</dl>
						<Button onClick={start} variant="primary" block>
							Start practice
						</Button>
						<Show when={error()}>
							<p style={{ color: "var(--danger)", "font-size": "var(--text-sm)" }} role="alert">
								{error()}
							</p>
						</Show>
					</div>
					<div class="workspace-panel">
						<h2 class="card-title">How generation works</h2>
						<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "line-height": "1.6" }}>
							Each question records its family version, seed, model parameters, and validation checks. The answer is computed from the same model that generated the problem.
						</p>
					</div>
				</aside>
			</div>
		</div>
	);
}
