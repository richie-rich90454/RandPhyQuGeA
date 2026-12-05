import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge } from "../../ui/Feedback";
import { TimeSeriesPlot } from "../../ui/TimeSeriesPlot";
import { drawSimulation } from "../../ui/sim-canvas";
import { PauseIcon, PlayIcon, ResetIcon } from "../../ui/icons";
import { downloadText, toCsv } from "../download";
import {
	createSimulationModel,
	listSimulationModels,
	SimulationController,
	type SimulationParameterValues,
	type SimulationSnapshot
} from "../../simulation";
import { NotFoundPage } from "./NotFoundPage";

export function SimulationPage(props: { simulationId: string }): JSX.Element {
	const [parameterStore, setParameterStore] = createSignal<Readonly<Record<string, SimulationParameterValues>>>({});
	const parameters = () => parameterStore()[props.simulationId] ?? {};
	const [snapshot, setSnapshot] = createSignal<SimulationSnapshot | null>(null);
	const [running, setRunning] = createSignal(false);
	const [speed, setSpeed] = createSignal(1);
	const [times, setTimes] = createSignal<number[]>([]);
	const [series, setSeries] = createSignal<readonly { label: string; values: readonly number[] }[]>([]);
	const [trail, setTrail] = createSignal<readonly (readonly [number, number])[]>([]);
	let controller: SimulationController | undefined;
	let canvas: HTMLCanvasElement | undefined;
	let lastSampleTime = 0;
	let frameCount = 0;

	const modelResult = createMemo(() => createSimulationModel(props.simulationId as never, parameters()));
	const model = createMemo(() => {
		const result = modelResult();
		return result.ok ? result.value : null;
	});
	const related = createMemo(() => listSimulationModels().filter((entry) => entry.id !== props.simulationId).slice(0, 3));

	const record = (current: SimulationSnapshot) => {
		if (current.time - lastSampleTime < 0.04) return;
		lastSampleTime = current.time;
		setTimes((previous) => [...previous.slice(-599), current.time]);
		setSeries((previous) =>
			[current.state[0] ?? 0, current.state[1] ?? 0].map((_, index) => ({
				label: model()?.stateLabels[index] ?? `state ${index + 1}`,
				values: [...(previous[index]?.values ?? []).slice(-599), current.state[index] ?? 0]
			}))
		);
		frameCount++;
		if (model()?.id === "projectile" && frameCount % 2 === 0) {
			setTrail((previous) => [...previous.slice(-399), [current.state[0] ?? 0, current.state[1] ?? 0]]);
		}
	};

	createEffect(
		() => model(),
		(current) => {
			if (!current) return;
			controller = new SimulationController(current);
			lastSampleTime = 0;
			frameCount = 0;
			setTimes([]);
			setSeries([]);
			setTrail([[current.initialState[0] ?? 0, current.initialState[1] ?? 0]]);
			setRunning(false);
			setSnapshot(controller.snapshot());
			if (canvas) drawSimulation(canvas, current, controller.snapshot(), []);
		}
	);

	createEffect(
		() => snapshot(),
		(current) => {
			if (current && canvas && model()) drawSimulation(canvas, model()!, current, trail());
		}
	);

	onSettled(() => {
		if (!canvas || typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(() => {
			if (canvas && model() && snapshot()) drawSimulation(canvas, model()!, snapshot()!, trail());
		});
		observer.observe(canvas);
		return () => observer.disconnect();
	});

	onSettled(() => {
		{
			let frame = 0;
			let last = performance.now();
			const loop = (now: number) => {
				frame = requestAnimationFrame(loop);
				if (!running()) {
					last = now;
					return;
				}
				if (!controller) return;
				controller.setSpeed(speed());
				const realSeconds = Math.min(0.05, (now - last) / 1000);
				last = now;
				const steps = controller.advance(realSeconds);
				if (steps > 0) {
					const current = controller.snapshot();
					setSnapshot(current);
					record(current);
					if (current.event) setRunning(false);
				}
			};
			frame = requestAnimationFrame(loop);
			return () => cancelAnimationFrame(frame);
		}
	});

	const toggleRun = () => {
		if (!controller) return;
		if (running()) {
			controller.pause();
			setRunning(false);
		} else if (controller.canStart) {
			controller.start();
			setRunning(true);
		}
	};

	const reset = () => {
		if (!controller) return;
		controller.reset();
		controller.pause();
		lastSampleTime = 0;
		frameCount = 0;
		setRunning(false);
		setTimes([]);
		setSeries([]);
		setTrail([[controller.state[0] ?? 0, controller.state[1] ?? 0]]);
		setSnapshot(controller.snapshot());
	};

	const step = () => {
		if (!controller || running()) return;
		const current = controller.step(1);
		setSnapshot(current);
		record(current);
	};
	const exportRecorded = () => {
		if (times().length === 0) return;
		const labels = series().map((entry) => entry.label);
		const rows: (string | number)[][] = [
			["time (s)", ...labels],
			...times().map((time, index) => [time, ...series().map((entry) => entry.values[index] ?? "")])
		];
		downloadText(`randphyqugea-${props.simulationId}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows), "text/csv;charset=utf-8");
	};

	const updateParameter = (id: string, value: number) => {
		setParameterStore((previous) => ({
			...previous,
			[props.simulationId]: { ...(previous[props.simulationId] ?? {}), [id]: value }
		}));
	};

	return (
		<Show when={model()} fallback={<NotFoundPage />}>
			{(currentModel) => (
				<div class="page wide">
					<PageHeader
						breadcrumbs={[{ label: "Explore", href: "/explore" }, { label: currentModel().title }]}
						eyebrow="Simulation"
						title={currentModel().title}
						lede={currentModel().description}
						actions={
							<Button href="/explore" variant="secondary">
								All simulations
							</Button>
						}
					/>

					<div class="split-layout">
						<div style={{ display: "flex", "flex-direction": "column", gap: "16px", "min-width": "0" }}>
							<div class="workspace-panel" style={{ padding: "0", overflow: "hidden" }}>
								<div class="sim-stage">
									<canvas
										ref={canvas}
										role="img"
										aria-label={`${currentModel().title} simulation state: ${(snapshot()?.observables ?? [])
											.map((observable) => `${observable.label} ${observable.value.toFixed(observable.digits)} ${observable.unit}`)
											.join(", ")}`}
									/>
									<span class="sim-time">{snapshot()?.time.toFixed(2) ?? "0.00"} s</span>
								</div>
								<div style={{ padding: "12px", display: "flex", "flex-wrap": "wrap", gap: "8px", "align-items": "center" }}>
									<Button onClick={toggleRun} variant="primary" size="sm" disabled={Boolean(snapshot()?.event)}>
										<Show when={running()} fallback={<><PlayIcon size={14} /> Run</>}>
											<><PauseIcon size={14} /> Pause</>
										</Show>
									</Button>
									<Button onClick={step} variant="secondary" size="sm" disabled={running() || Boolean(snapshot()?.event)}>
										Step
									</Button>
									<Button onClick={reset} variant="ghost" size="sm">
										<ResetIcon size={14} /> Reset
									</Button>
									<Button onClick={exportRecorded} variant="secondary" size="sm" disabled={times().length < 2}>
										Export recorded data
									</Button>
									<label class="slider-row" style={{ flex: "1 1 220px", "min-width": "200px" }}>
										<span>Speed</span>
										<input
											type="range"
											min="0.1"
											max="4"
											step="0.1"
											value={speed()}
											onInput={(event) => setSpeed(Number(event.currentTarget.value))}
										/>
										<span class="slider-value">{speed().toFixed(1)}×</span>
									</label>
								</div>
							</div>

							<Show when={snapshot()?.event}>
								{(event) => (
									<div class="callout warning" role="status">
										<div class="callout-title">Simulation stopped</div>
										<div class="callout-body">{event().message}</div>
									</div>
								)}
							</Show>

							<div class="workspace-panel">
								<h2 class="card-title">State observables</h2>
								<div class="stat-row">
									<For each={snapshot()?.observables ?? []}>
										{(observable) => (
											<div class="stat">
												<div class="stat-value">
													{observable.value.toFixed(observable.digits)} <span style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)" }}>{observable.unit}</span>
												</div>
												<div class="stat-label">{observable.label}</div>
											</div>
										)}
									</For>
								</div>
								<Show when={snapshot()}>
									{(current) => (
										<Show when={current().energy !== null}>
											<div class="metadata-row">
												<span>{currentModel().energyLabel ?? "Energy"}: {current().energy!.toFixed(4)} {currentModel().energyUnit ?? ""}</span>
											</div>
										</Show>
									)}
								</Show>
							</div>

							<div class="workspace-panel">
								<h2 class="card-title">Recorded state</h2>
								<Show
									when={times().length > 1}
									fallback={<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)" }}>Run the simulation to record a state history.</p>}
								>
									<TimeSeriesPlot
										times={times()}
										series={series()}
										xLabel="time (s)"
										yLabel={currentModel().stateLabels.slice(0, 2).join(", ")}
										caption={`Recorded ${currentModel().stateLabels[0] ?? "state"} and ${currentModel().stateLabels[1] ?? "state"} against time.`}
									/>
								</Show>
							</div>
						</div>

						<aside class="sticky-aside">
							<div class="workspace-panel">
								<h2 class="card-title">Parameters</h2>
								<div style={{ display: "flex", "flex-direction": "column", gap: "12px" }}>
									<For each={currentModel().parameters} keyed={false}>
										{(parameter) => (
											<label class="slider-row" style={{ "grid-template-columns": "1fr", gap: "4px" }}>
												<span style={{ display: "flex", "justify-content": "space-between", gap: "8px" }}>
													<span>{parameter().label}</span>
													<span class="slider-value">
														{(parameters()[parameter().id] ?? parameter().value).toFixed(parameter().step < 0.1 ? 2 : 1)} {parameter().unit}
													</span>
												</span>
												<input
													type="range"
													min={parameter().min}
													max={parameter().max}
													step={parameter().step}
													value={parameters()[parameter().id] ?? parameter().value}
													onInput={(event) => updateParameter(parameter().id, Number(event.currentTarget.value))}
												/>
											</label>
										)}
									</For>
								</div>
								<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)" }}>
									Changing a parameter creates a new model and resets the simulation. This keeps the state consistent with the stated physical assumptions.
								</p>
							</div>

							<div class="workspace-panel">
								<h2 class="card-title">Model</h2>
								<dl class="definition-list">
									<dt>Energy</dt>
									<dd>{typeof snapshot()?.energy === "number" ? `${snapshot()!.energy!.toFixed(3)} ${currentModel().energyUnit ?? ""}` : "Not conserved by this model"}</dd>
									<dt>Model</dt>
									<dd>{currentModel().id}</dd>
								</dl>
								<Show when={(snapshot()?.validation.issues ?? []).length > 0}>
									<ul style={{ "font-size": "var(--text-xs)", color: "var(--warning)", "padding-left": "16px" }}>
										<For each={snapshot()?.validation.issues ?? []}>{(issue) => <li>{issue.message}</li>}</For>
									</ul>
								</Show>
							</div>

							<div class="workspace-panel">
								<h2 class="card-title">Other simulations</h2>
								<div style={{ display: "flex", "flex-direction": "column", gap: "6px", "font-size": "var(--text-sm)" }}>
									<For each={related()}>
										{(relatedModel) => <a href={`#/explore/sim/${relatedModel.id}`}>{relatedModel.title}</a>}
									</For>
								</div>
							</div>
						</aside>
					</div>
				</div>
			)}
		</Show>
	);
}
