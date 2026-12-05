import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge, Callout, EmptyState } from "../../ui/Feedback";
import { Field } from "../../ui/Dialog";
import { curriculum } from "../../curriculum";
import { createCustomBlueprint, createFullExamBlueprint, createMixedBlueprint, createTopicBlueprint, type ExamBlueprint, type ExamSectionBlueprint } from "../../assessment";
import { examError, examSeed, startExam } from "../exam-session";
import { initializeProfile, profileStatus } from "../profile";
import { navigate } from "../router";
import { pluralize } from "../format";

interface ExamOption {
	readonly id: string;
	readonly title: string;
	readonly description: string;
	readonly blueprint: ExamBlueprint;
	readonly note: string;
}

export function ExaminePage(): JSX.Element {
	void initializeProfile();
	const units = curriculum.units;
	const [topicUnit, setTopicUnit] = createSignal(units[0]?.id ?? "");
	const [mode, setMode] = createSignal<"full" | "mixed" | "topic" | "custom">("full");
	const [seed, setSeed] = createSignal("");
	const [error, setError] = createSignal("");
	const [customUnit, setCustomUnit] = createSignal("");
	const [customMcqCount, setCustomMcqCount] = createSignal(10);
	const [customMcqMinutes, setCustomMcqMinutes] = createSignal(20);
	const [customFrqCount, setCustomFrqCount] = createSignal(1);
	const [customFrqMinutes, setCustomFrqMinutes] = createSignal(25);
	const [untimed, setUntimed] = createSignal(false);

	const customSections = createMemo<readonly ExamSectionBlueprint[]>(() => {
		const sections: ExamSectionBlueprint[] = [];
		const unitIds = customUnit() ? [customUnit()] : undefined;
		if (customMcqCount() > 0) {
			sections.push({
				id: "mcq",
				title: "Custom Multiple Choice",
				kind: "multiple-choice",
				questionCount: customMcqCount(),
				durationMinutes: customMcqMinutes(),
				pointsPerQuestion: 1,
				unitIds
			});
		}
		if (customFrqCount() > 0) {
			sections.push({
				id: "frq",
				title: "Custom Free Response",
				kind: "free-response",
				questionCount: customFrqCount(),
				durationMinutes: customFrqMinutes(),
				pointsPerQuestion: 10.5,
				unitIds
			});
		}
		return sections;
	});

	const customInvalid = createMemo(
		() =>
			customSections().length === 0 ||
			!Number.isInteger(customMcqCount()) ||
			!Number.isInteger(customFrqCount()) ||
			customMcqCount() < 0 ||
			customFrqCount() < 0 ||
			customMcqCount() > 42 ||
			customFrqCount() > 4 ||
			customSections().some((section) => !Number.isFinite(section.durationMinutes) || section.durationMinutes < 1)
	);

	const baseBlueprint = createMemo<ExamBlueprint>(() => {
		if (mode() === "custom") {
			return createCustomBlueprint({
				id: "ap-physics-1.custom",
				title: "Custom AP Physics 1 Examination",
				description: "A locally configured practice examination. Question counts, durations, and scope are chosen here and are not official AP timings.",
				sections: customSections()
			});
		}
		if (mode() === "full") return createFullExamBlueprint();
		if (mode() === "mixed") return createMixedBlueprint({ unitIds: units.map((unit) => unit.id) });
		return createTopicBlueprint({ unitId: topicUnit() });
	});

	const blueprint = createMemo<ExamBlueprint>(() => ({ ...baseBlueprint(), untimed: untimed() }));

	const structure = createMemo(() =>
		blueprint().sections.map((section) => ({
			...section,
			label: section.kind === "multiple-choice" ? "Multiple choice" : section.kind === "calculation" ? "Calculation" : "Free response"
		}))
	);

	const begin = async () => {
		setError("");
		if (mode() === "custom" && customInvalid()) {
			setError("A custom examination needs at least one section, 1 to 42 multiple-choice questions, 1 to 4 free-response questions, and a positive duration for every included section.");
			return;
		}
		if (profileStatus() === "error") {
			setError("Local storage is unavailable, so an examination cannot be saved. Enable browser storage and reload.");
			return;
		}
		const requested = seed().trim();
		if (requested && !/^[a-zA-Z0-9-]{4,64}$/.test(requested)) {
			setError("The seed must be 4 to 64 letters, digits, or hyphens.");
			return;
		}
		const result = await startExam(blueprint(), requested || examSeed(), 2.5);
		if (!result.ok) {
			setError(result.error ?? "The examination could not be generated.");
			return;
		}
		navigate("/examine/session");
	};

	return (
		<div class="page wide">
			<PageHeader
				eyebrow="Examine"
				title="Examinations"
				lede="The current curriculum is AP Physics 1. A full examination has two timed sections: 42 multiple-choice questions in 85 minutes and 4 free-response questions in 95 minutes. Scores are reported by section and by question. This is an independent practice environment, not the official College Board delivery platform."
			/>

			<div class="split-layout">
				<div style={{ display: "flex", "flex-direction": "column", gap: "24px", "min-width": "0" }}>
					<section class="section">
						<div class="section-header">
							<h2 class="section-title">Examination type</h2>
						</div>
						<div style={{ display: "flex", "flex-direction": "column", gap: "10px" }}>
							<label class="checkbox-row" style={{ "align-items": "flex-start" }}>
								<input type="radio" name="exam-mode" checked={mode() === "full"} onChange={() => setMode("full")} />
								<span>
									<strong style={{ display: "block" }}>Full-length examination</strong>
									<span style={{ color: "var(--text-secondary)", "font-size": "var(--text-sm)" }}>
										42 multiple-choice questions in 85 minutes and 4 free-response questions in 95 minutes, equally weighted.
									</span>
								</span>
							</label>
							<label class="checkbox-row" style={{ "align-items": "flex-start" }}>
								<input type="radio" name="exam-mode" checked={mode() === "mixed"} onChange={() => setMode("mixed")} />
								<span>
									<strong style={{ display: "block" }}>Mixed-topic examination</strong>
									<span style={{ color: "var(--text-secondary)", "font-size": "var(--text-sm)" }}>
										A shorter examination across all eight units with both multiple-choice and free-response sections.
									</span>
								</span>
							</label>
							<label class="checkbox-row" style={{ "align-items": "flex-start" }}>
								<input type="radio" name="exam-mode" checked={mode() === "topic"} onChange={() => setMode("topic")} />
								<span>
									<strong style={{ display: "block" }}>Unit examination</strong>
									<span style={{ color: "var(--text-secondary)", "font-size": "var(--text-sm)" }}>
										A focused examination on one AP Physics 1 unit.
									</span>
								</span>
							</label>
							<label class="checkbox-row" style={{ "align-items": "flex-start" }}>
								<input type="radio" name="exam-mode" checked={mode() === "custom"} onChange={() => setMode("custom")} />
								<span>
									<strong style={{ display: "block" }}>Custom examination</strong>
									<span style={{ color: "var(--text-secondary)", "font-size": "var(--text-sm)" }}>
										Choose the scope, question counts, and section durations.
									</span>
								</span>
							</label>
						</div>
						<Show when={mode() === "topic"}>
							<Field label="Unit">
								<select class="select" value={topicUnit()} onChange={(event) => setTopicUnit(event.currentTarget.value)}>
									<For each={units}>
										{(unit) => <option value={unit.id}>Unit {unit.number} — {unit.title}</option>}
									</For>
								</select>
							</Field>
						</Show>
						<Show when={mode() === "custom"}>
							<div style={{ display: "grid", gap: "12px", "grid-template-columns": "repeat(auto-fit, minmax(180px, 1fr))" }}>
								<Field label="Scope">
									<select class="select" value={customUnit()} onChange={(event) => setCustomUnit(event.currentTarget.value)}>
										<option value="">All AP Physics 1 units</option>
										<For each={units}>{(unit) => <option value={unit.id}>Unit {unit.number} — {unit.title}</option>}</For>
									</select>
								</Field>
								<Field label="Multiple-choice questions" hint="0 to 42">
									<input
										class="input"
										type="number"
										min="0"
										max="42"
										step="1"
										value={customMcqCount()}
										onInput={(event) => setCustomMcqCount(Number(event.currentTarget.value))}
									/>
								</Field>
								<Field label="Multiple-choice minutes">
									<input
										class="input"
										type="number"
										min="1"
										max="180"
										step="1"
										value={customMcqMinutes()}
										onInput={(event) => setCustomMcqMinutes(Number(event.currentTarget.value))}
									/>
								</Field>
								<Field label="Free-response questions" hint="0 to 4">
									<input
										class="input"
										type="number"
										min="0"
										max="4"
										step="1"
										value={customFrqCount()}
										onInput={(event) => setCustomFrqCount(Number(event.currentTarget.value))}
									/>
								</Field>
								<Field label="Free-response minutes">
									<input
										class="input"
										type="number"
										min="1"
										max="180"
										step="1"
										value={customFrqMinutes()}
										onInput={(event) => setCustomFrqMinutes(Number(event.currentTarget.value))}
									/>
								</Field>
							</div>
						</Show>
						<label class="checkbox-row" style={{ "align-items": "flex-start" }}>
							<input type="checkbox" checked={untimed()} onChange={(event) => setUntimed(event.currentTarget.checked)} />
							<span>
								<strong style={{ display: "block" }}>Untimed examination</strong>
								<span style={{ color: "var(--text-secondary)", "font-size": "var(--text-sm)" }}>
									No countdown and no automatic submission. Section durations remain the timed equivalents for reference.
								</span>
							</span>
						</label>
					</section>

					<section class="section" aria-labelledby="structure-heading">
						<div class="section-header">
							<h2 class="section-title" id="structure-heading">
								Structure
							</h2>
							<Badge>{blueprint().totalPoints} points</Badge>
						</div>
						<table class="lesson-table">
							<thead>
								<tr>
									<th scope="col">Section</th>
									<th scope="col">Questions</th>
									<th scope="col">Time</th>
									<th scope="col">Points</th>
								</tr>
							</thead>
							<tbody>
								<For each={structure()}>
									{(section) => (
										<tr>
											<td>{section.title}</td>
											<td>{section.questionCount}</td>
											<td>{section.durationMinutes} min</td>
											<td>{section.questionCount * section.pointsPerQuestion}</td>
										</tr>
									)}
								</For>
							</tbody>
						</table>
						<Callout tone="note" title="Scoring limits">
							Multiple-choice and single-answer calculations are graded deterministically. Multi-part free-response work receives partial credit where each part has a verifiable answer; qualitative reasoning must be reviewed against the rubric and is never marked automatically correct.
						</Callout>
					</section>
				</div>

				<aside class="sticky-aside">
					<div class="workspace-panel">
						<h2 class="card-title">Before you begin</h2>
						<dl class="definition-list">
							<dt>Total time</dt>
							<dd>{blueprint().untimed ? "Untimed" : pluralize(blueprint().totalMinutes, "minute")}</dd>
							<dt>Calculator</dt>
							<dd>{blueprint().calculatorAllowed ? "Permitted" : "Not permitted"}</dd>
							<dt>Reference sheet</dt>
							<dd>{blueprint().referenceSheetIds.length > 0 ? "Available" : "None"}</dd>
						</dl>
						<label class="field">
							<span class="field-label">Seed (optional)</span>
							<input class="input" type="text" value={seed()} onInput={(event) => setSeed(event.currentTarget.value)} placeholder="e.g. exam-2026" />
							<span class="field-hint">A fixed seed reproduces the generated paper.</span>
						</label>
						<Button onClick={begin} variant="primary" block disabled={profileStatus() === "loading"}>
							Begin examination
						</Button>
						<Show when={error() || examError()}>
							<p role="alert" style={{ color: "var(--danger)", "font-size": "var(--text-sm)" }}>
								{error() || examError()}
							</p>
						</Show>
						<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)", "line-height": "1.5" }}>
							Timing starts immediately. Answers are stored locally as you work. The clock keeps running if you leave or reload; resume the attempt from the Library.
						</p>
					</div>
					<div class="workspace-panel">
						<h2 class="card-title">Scoring note</h2>
						<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)", "line-height": "1.6" }}>
							{blueprint().scoringNote}
						</p>
					</div>
				</aside>
			</div>
		</div>
	);
}
