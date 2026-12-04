import type { JSX } from "@solidjs/web";
import { createMemo, For } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge } from "../../ui/Feedback";
import { listSimulationModels } from "../../simulation";
import { EXPERIMENTS } from "../../experiments";
import { linkTo } from "../router";

export function ExplorePage(): JSX.Element {
	const simulations = createMemo(() => listSimulationModels());

	return (
		<div class="page wide">
			<PageHeader
				eyebrow="Explore"
				title="Simulations and experiments"
				lede="Inspect physical state directly, change model parameters, and analyze reproducible synthetic measurements. Simulations integrate the same models used for reasoning and question generation."
			/>

			<section class="section" aria-labelledby="simulations-heading">
				<div class="section-header">
					<h2 class="section-title" id="simulations-heading">
						Simulations
					</h2>
					<span class="section-note">{simulations().length} models</span>
				</div>
				<div class="flat-list">
					<For each={simulations()}>
						{(model) => (
							<a class="list-link" href={linkTo(`/explore/sim/${model.id}`)}>
								<div>
									<div style={{ display: "flex", gap: "8px", "align-items": "center", "flex-wrap": "wrap" }}>
										<span class="list-link-title">{model.title}</span>
										<Badge>{model.parameters.length} parameters</Badge>
									</div>
									<p class="list-link-meta" style={{ "margin-top": "3px", "max-width": "52rem" }}>
										{model.description}
									</p>
								</div>
								<span aria-hidden="true">→</span>
							</a>
						)}
					</For>
				</div>
			</section>

			<section class="section" aria-labelledby="experiments-heading">
				<div class="section-header">
					<h2 class="section-title" id="experiments-heading">
						Experimental investigations
					</h2>
					<span class="section-note">Synthetic data from physical models</span>
				</div>
				<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "max-width": "60rem", "line-height": "1.7" }}>
					These virtual investigations generate measurements from a documented model with instrument resolution and seeded Gaussian noise. They support analysis practice but do not replace hands-on laboratory work and are never presented as real observations.
				</p>
				<div class="flat-list">
					<For each={EXPERIMENTS}>
						{(experiment) => (
							<a class="list-link" href={linkTo(`/explore/lab/${experiment.id}`)}>
								<div>
									<div class="list-link-title">{experiment.title}</div>
									<p class="list-link-meta" style={{ "margin-top": "3px", "max-width": "56rem" }}>
										{experiment.researchQuestion}
									</p>
									<div class="metadata-row" style={{ "margin-top": "4px" }}>
										<span>{experiment.design.settings.length} settings</span>
										<span>{experiment.design.trialsPerSetting} trials each</span>
										<span>{experiment.analysis.slopeMeaning}</span>
									</div>
								</div>
								<span aria-hidden="true">→</span>
							</a>
						)}
					</For>
				</div>
			</section>
		</div>
	);
}
