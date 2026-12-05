import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Callout, EmptyState } from "../../ui/Feedback";
import { Field } from "../../ui/Dialog";
import { TimeSeriesPlot } from "../../ui/TimeSeriesPlot";
import {
	analyzeExperiment,
	EXPERIMENTS,
	generateExperimentData,
	linearizeDataset,
	type ExperimentAnalysis,
	type ExperimentDataset
} from "../../experiments";
import { newSeed } from "../../core/rng";
import { downloadText, toCsv } from "../download";
import { activeProfile } from "../profile";
import { saveExperimentRecord } from "../../storage";
import { NotFoundPage } from "./NotFoundPage";

export function ExperimentPage(props: { experimentId: string }): JSX.Element {
	const definition = createMemo(() => EXPERIMENTS.find((experiment) => experiment.id === props.experimentId));
	const [seed, setSeed] = createSignal(newSeed());
	const [trials, setTrials] = createSignal(4);
	const [dataset, setDataset] = createSignal<ExperimentDataset | null>(null);
	const [analysis, setAnalysis] = createSignal<ExperimentAnalysis | null>(null);
	const [error, setError] = createSignal("");
	const [saveMessage, setSaveMessage] = createSignal("");

	createEffect(
		() => props.experimentId,
		() => {
			setSeed(newSeed());
			setDataset(null);
			setAnalysis(null);
			setError("");
			setSaveMessage("");
		}
	);

	const run = () => {
		setError("");
		const result = generateExperimentData(props.experimentId as never, { seed: seed(), trialsPerSetting: trials() });
		if (!result.ok) {
			setError(`${result.error.message}${result.error.detail ? ` ${result.error.detail}` : ""}`);
			setDataset(null);
			setAnalysis(null);
			return;
		}
		setDataset(result.value);
		setAnalysis(analyzeExperiment(result.value));
	};

	const linearized = createMemo(() => (dataset() ? linearizeDataset(dataset()!) : null));

	const exportCsv = () => {
		const current = dataset();
		if (!current) return;
		const rows: (string | number)[][] = [
			["Synthetic dataset", current.title],
			["Seed", current.metadata.seed],
			["Model", current.metadata.model],
			["Notice", current.metadata.notice],
			[],
			["setting", current.x.label, current.y.label, "trial"],
			...current.points.map((point) => [point.setting, point.independent, point.dependent, point.trial])
		];
		downloadText(`randphyqugea-${current.experimentId}-${current.metadata.seed}.csv`, toCsv(rows), "text/csv;charset=utf-8");
	};

	const saveRecord = async () => {
		const profile = activeProfile();
		const current = dataset();
		if (!profile || !current) {
			setSaveMessage("A local profile and a generated dataset are required.");
			return;
		}
		const result = await saveExperimentRecord({
			profileId: profile.id,
			experimentId: current.experimentId,
			title: current.title,
			researchQuestion: definition()?.researchQuestion ?? "",
			hypothesis: definition()?.hypothesis ?? "",
			procedure: definition()?.procedure.join("\n") ?? "",
			measurements: current.points.map((point) => ({
				trial: point.trial,
				independent: point.independent,
				dependent: point.dependent,
				independentUncertainty: current.metadata.resolution.independent,
				dependentUncertainty: current.metadata.resolution.dependent
			})),
			conclusion: analysis() ? `Slope ${analysis()!.regression.slope.toFixed(4)}, r² ${analysis()!.regression.rSquared.toFixed(4)}.` : "",
			limitations: current.metadata.limitations.join(" "),
			seed: current.metadata.seed,
			settings: { trialsPerSetting: current.metadata.trialsPerSetting }
		});
		if (!result.ok) {
			setSaveMessage(result.error.message);
			return;
		}
		setSaveMessage("Experiment record saved to the library.");
	};

	return (
		<Show when={definition()} fallback={<NotFoundPage />}>
			{(experiment) => (
				<div class="page wide">
					<PageHeader
						breadcrumbs={[{ label: "Explore", href: "/explore" }, { label: experiment().title }]}
						eyebrow="Experimental investigation"
						title={experiment().title}
						lede={experiment().researchQuestion}
						actions={
							<Button href="/explore" variant="secondary">
								All investigations
							</Button>
						}
					/>

					<div class="split-layout">
						<div style={{ display: "flex", "flex-direction": "column", gap: "24px", "min-width": "0" }}>
							<Callout tone="warning" title="Synthetic data">
								{dataset()?.metadata.notice ??
									"This investigation generates measurements from a stated physical model with instrument resolution and seeded Gaussian noise. The data are synthetic and must not be presented as real laboratory observations."}
							</Callout>

							<section class="section" aria-labelledby="design-heading">
								<div class="section-header">
									<h2 class="section-title" id="design-heading">
										Design and procedure
									</h2>
									<span class="section-note">{experiment().variables.length} variables</span>
								</div>
								<dl class="definition-list">
									<dt>Hypothesis</dt>
									<dd>{experiment().hypothesis}</dd>
									<dt>Apparatus</dt>
									<dd>{experiment().apparatus.join(", ")}</dd>
									<dt>Analysis</dt>
									<dd>{experiment().analysis.method}</dd>
								</dl>
								<ol style={{ "font-size": "var(--text-sm)", "padding-left": "20px", display: "flex", "flex-direction": "column", gap: "4px" }}>
									<For each={experiment().procedure}>{(step) => <li>{step}</li>}</For>
								</ol>
								<table class="lesson-table">
									<thead>
										<tr>
											<th scope="col">Variable</th>
											<th scope="col">Role</th>
											<th scope="col">Unit</th>
										</tr>
									</thead>
									<tbody>
										<For each={experiment().variables}>
											{(variable) => (
												<tr>
													<td>{variable.name} ({variable.symbol})</td>
													<td>{variable.role}</td>
													<td>{variable.unit}</td>
												</tr>
											)}
										</For>
									</tbody>
								</table>
							</section>

							<section class="section" aria-labelledby="data-heading">
								<div class="section-header">
									<h2 class="section-title" id="data-heading">
										Measurements
									</h2>
									<span class="section-note">{dataset()?.points.length ?? 0} rows</span>
								</div>
								<Show
									when={dataset()}
									fallback={
										<EmptyState action={<Button onClick={run} variant="primary">Generate synthetic dataset</Button>}>
											Run the investigation to generate measurements from the model.
										</EmptyState>
									}
								>
									{(current) => (
										<>
											<div class="control-row no-print">
												<Button onClick={run} variant="secondary" size="sm">
													Generate a new dataset
												</Button>
												<Button onClick={exportCsv} variant="ghost" size="sm">
													Export CSV
												</Button>
												<Button onClick={saveRecord} variant="ghost" size="sm">
													Save to notebook
												</Button>
												<Button onClick={() => window.print()} variant="ghost" size="sm">
													Print
												</Button>
												<Show when={saveMessage()}>
													<span class="section-note" role="status">{saveMessage()}</span>
												</Show>
											</div>
											<div style={{ "overflow-x": "auto" }}>
												<table class="lesson-table">
													<thead>
														<tr>
															<th scope="col">{current().x.label} ({current().x.unit})</th>
															<th scope="col">{current().y.label} ({current().y.unit})</th>
															<th scope="col">Trial</th>
														</tr>
													</thead>
													<tbody>
														<For each={current().points}>
															{(point) => (
																<tr>
																	<td>{point.independent.toFixed(3)}</td>
																	<td>{point.dependent.toFixed(4)}</td>
																	<td>{point.trial}</td>
																</tr>
															)}
														</For>
													</tbody>
												</table>
											</div>
										</>
									)}
								</Show>
							</section>

							<Show when={dataset() && analysis() && linearized()}>
								{(current) => {
									const data = createMemo(() => dataset()!);
									const result = createMemo(() => analysis()!);
									const linear = createMemo(() => linearized()!);
									return (
										<section class="section" aria-labelledby="analysis-heading">
											<div class="section-header">
												<h2 class="section-title" id="analysis-heading">
													Analysis
												</h2>
												<span class="section-note">Least-squares fit</span>
											</div>
											<div class="workspace-panel">
												<TimeSeriesPlot
													times={linear().xs}
													series={[{ label: linear().yLabel, values: linear().ys }]}
													xLabel={`${linear().xLabel} (${linear().xUnit})`}
													yLabel={`${linear().yLabel} (${linear().yUnit})`}
													scatter
													caption={`${linear().transformation}. Each point is one synthetic trial. The fit is not drawn as data.`}
												/>
												<dl class="definition-list">
													<dt>Slope</dt>
													<dd>
														{result().regression.slope.toFixed(4)} ± {result().regression.slopeUncertainty.toFixed(4)} {linear().yUnit}/{linear().xUnit}
													</dd>
													<dt>Intercept</dt>
													<dd>
														{result().regression.intercept.toFixed(4)} ± {result().regression.interceptUncertainty.toFixed(4)} {linear().yUnit}
													</dd>
													<dt>Coefficient of determination</dt>
													<dd>r² = {result().regression.rSquared.toFixed(4)}</dd>
													<dt>Slope meaning</dt>
													<dd>{experiment().analysis.slopeMeaning}</dd>
													<Show when={result().derived}>
														{(derived) => (
															<>
																<dt>{derived().label}</dt>
																<dd>
																	{derived().value.toFixed(4)}
																	{derived().uncertainty !== null ? ` ± ${derived().uncertainty!.toFixed(4)}` : ""} {derived().unit}
																</dd>
															</>
														)}
													</Show>
													<Show when={result().percentError !== null}>
														<dt>Percent difference from model</dt>
														<dd>{result().percentError!.toFixed(2)}%</dd>
													</Show>
													<dt>Outliers</dt>
													<dd>{result().outlierCount}</dd>
													<dt>Seed</dt>
													<dd style={{ "font-variant-numeric": "tabular-nums" }}>{data().metadata.seed}</dd>
												</dl>
												<div class="metadata-row">
													<span>{data().metadata.trialsPerSetting} trials per setting</span>
													<span>Resolution: {data().metadata.resolution.independent} {data().x.unit}, {data().metadata.resolution.dependent} {data().y.unit}</span>
													<span>{data().metadata.noise.distribution} noise</span>
												</div>
												<Callout tone="note" title="Limitations">
													<ul style={{ "padding-left": "18px" }}>
														<For each={result().limitations}>{(limitation) => <li>{limitation}</li>}</For>
													</ul>
												</Callout>
											</div>
										</section>
									);
								}}
							</Show>
							<Show when={error()}>
								<p role="alert" style={{ color: "var(--danger)" }}>
									{error()}
								</p>
							</Show>
						</div>

						<aside class="sticky-aside no-print">
							<div class="workspace-panel">
								<h2 class="card-title">Run settings</h2>
								<Field label="Seed" hint="The seed reproduces the same synthetic measurements and analysis.">
									<input class="input" type="text" value={seed()} onInput={(event) => setSeed(event.currentTarget.value)} />
								</Field>
								<Field label="Trials per setting">
									<select class="select" value={String(trials())} onChange={(event) => setTrials(Number(event.currentTarget.value))}>
										<option value="2">2 trials</option>
										<option value="3">3 trials</option>
										<option value="4">4 trials</option>
										<option value="5">5 trials</option>
										<option value="6">6 trials</option>
									</select>
								</Field>
								<div class="control-row">
									<Button onClick={run} variant="primary" block>
										Generate dataset
									</Button>
								</div>
								<Button onClick={() => setSeed(newSeed())} variant="ghost" size="sm">
									New seed
								</Button>
							</div>
							<div class="workspace-panel">
								<h2 class="card-title">Data provenance</h2>
								<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)", "line-height": "1.6" }}>
									The model constant and the noise process are recorded with every dataset. The true model value is used only to compute the comparison; it is never inserted into the measurement column.
								</p>
							</div>
						</aside>
					</div>
				</div>
			)}
		</Show>
	);
}
