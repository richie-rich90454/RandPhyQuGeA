import type { JSX } from "@solidjs/web";
import { For, Match, Show, Switch } from "solid-js";
import type { Lesson } from "../content/types";
import { TeX, RichText } from "./TeX";
import { Callout } from "./Feedback";
import { Diagram } from "../diagrams";

function Paragraph(props: { text: string }): JSX.Element {
	return (
		<p>
			<RichText text={props.text} />
		</p>
	);
}

export function LessonView(props: { lesson: Lesson }): JSX.Element {
	return (
		<article class="lesson" aria-labelledby="lesson-title">
			<header style={{ display: "flex", "flex-direction": "column", gap: "12px" }}>
				<div class="metadata-row">
					<span>{props.lesson.readingMinutes} min read</span>
					<span>{props.lesson.topicIds.length} topics</span>
					<span>{props.lesson.blocks.length} sections</span>
				</div>
				<h1 class="page-title" id="lesson-title">
					{props.lesson.title}
				</h1>
				<p class="page-lede">{props.lesson.summary}</p>
			</header>

			<For each={props.lesson.blocks}>
				{(block) => (
					<Switch>
						<Match when={block.kind === "paragraph"}>
							<Paragraph text={(block as Extract<typeof block, { kind: "paragraph" }>).text} />
						</Match>
						<Match when={block.kind === "heading"}>
							<Show
								when={(block as Extract<typeof block, { kind: "heading" }>).level === 2}
								fallback={<h3>{(block as Extract<typeof block, { kind: "heading" }>).text}</h3>}
							>
								<h2>{(block as Extract<typeof block, { kind: "heading" }>).text}</h2>
							</Show>
						</Match>
						<Match when={block.kind === "math"}>
							<figure style={{ display: "flex", "flex-direction": "column", gap: "4px", margin: "8px 0" }}>
								<TeX source={(block as Extract<typeof block, { kind: "math" }>).latex} display />
								<Show when={(block as Extract<typeof block, { kind: "math" }>).caption}>
									<figcaption style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)" }}>
										{(block as Extract<typeof block, { kind: "math" }>).caption}
									</figcaption>
								</Show>
							</figure>
						</Match>
						<Match when={block.kind === "list"}>
							<Show
								when={(block as Extract<typeof block, { kind: "list" }>).ordered}
								fallback={
									<ul>
										<For each={(block as Extract<typeof block, { kind: "list" }>).items}>
											{(item) => (
												<li>
													<RichText text={item} />
												</li>
											)}
										</For>
									</ul>
								}
							>
								<ol>
									<For each={(block as Extract<typeof block, { kind: "list" }>).items}>
										{(item) => (
											<li>
												<RichText text={item} />
											</li>
										)}
									</For>
								</ol>
							</Show>
						</Match>
						<Match when={block.kind === "definition"}>
							<dl class="lesson-definition">
								<dt>{(block as Extract<typeof block, { kind: "definition" }>).term}</dt>
								<dd>
									<RichText text={(block as Extract<typeof block, { kind: "definition" }>).text} />
								</dd>
							</dl>
						</Match>
						<Match when={block.kind === "callout"}>
							<Callout
								tone={(block as Extract<typeof block, { kind: "callout" }>).tone}
								title={(block as Extract<typeof block, { kind: "callout" }>).title}
							>
								<RichText text={(block as Extract<typeof block, { kind: "callout" }>).text} />
							</Callout>
						</Match>
						<Match when={block.kind === "example"}>
							<div class="lesson-example">
								<h4>{(block as Extract<typeof block, { kind: "example" }>).title}</h4>
								<p>
									<RichText text={(block as Extract<typeof block, { kind: "example" }>).problem} />
								</p>
								<For each={(block as Extract<typeof block, { kind: "example" }>).steps}>
									{(step, index) => (
										<div class="example-step">
											<span>{index() + 1}.</span>
											<span>
												<RichText text={step.text} />
												<Show when={step.latex}>
													<TeX source={step.latex!} display />
												</Show>
											</span>
										</div>
									)}
								</For>
								<div style={{ "font-weight": "600", "font-size": "var(--text-sm)" }}>
									Answer: <RichText text={(block as Extract<typeof block, { kind: "example" }>).answer} />
								</div>
							</div>
						</Match>
						<Match when={block.kind === "diagram"}>
							<figure class="lesson-figure">
								<Diagram spec={(block as Extract<typeof block, { kind: "diagram" }>).spec} />
							</figure>
						</Match>
						<Match when={block.kind === "simulation"}>
							<div class="workspace-panel">
								<h4 style={{ "font-size": "var(--text-sm)" }}>
									{(block as Extract<typeof block, { kind: "simulation" }>).title}
								</h4>
								<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)" }}>
									Open the linked simulation to change parameters and inspect the model.
								</p>
								<a
									href={`#/explore/sim/${(block as Extract<typeof block, { kind: "simulation" }>).simulationId}`}
									class="btn btn-secondary btn-sm"
									style={{ "align-self": "flex-start" }}
								>
									Open simulation
								</a>
							</div>
						</Match>
						<Match when={block.kind === "practice"}>
							<div class="workspace-panel">
								<h4 style={{ "font-size": "var(--text-sm)" }}>
									{(block as Extract<typeof block, { kind: "practice" }>).title}
								</h4>
								<a href="#/practice" class="btn btn-primary btn-sm" style={{ "align-self": "flex-start" }}>
									Practice this topic
								</a>
							</div>
						</Match>
						<Match when={block.kind === "table"}>
							<div>
								<Show when={(block as Extract<typeof block, { kind: "table" }>).caption}>
									<div class="section-note" style={{ "margin-bottom": "6px" }}>
										{(block as Extract<typeof block, { kind: "table" }>).caption}
									</div>
								</Show>
								<table class="lesson-table">
									<thead>
										<tr>
											<For each={(block as Extract<typeof block, { kind: "table" }>).headers}>
												{(header) => <th scope="col">{header}</th>}
											</For>
										</tr>
									</thead>
									<tbody>
										<For each={(block as Extract<typeof block, { kind: "table" }>).rows}>
											{(row) => (
												<tr>
													<For each={row}>{(cell) => <td>{cell}</td>}</For>
												</tr>
											)}
										</For>
									</tbody>
								</table>
							</div>
						</Match>
						<Match when={block.kind === "equation"}>
							<div class="lesson-definition">
								<TeX source={(block as Extract<typeof block, { kind: "equation" }>).latex} display />
								<div style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)" }}>
									{(block as Extract<typeof block, { kind: "equation" }>).caption}
								</div>
							</div>
						</Match>
					</Switch>
				)}
			</For>

			<Show when={props.lesson.keyEquations.length > 0}>
				<section class="section" aria-labelledby="key-equations-heading">
					<div class="section-header">
						<h2 class="section-title" id="key-equations-heading">
							Key relationships
						</h2>
					</div>
					<For each={props.lesson.keyEquations}>
						{(equation) => (
							<div class="lesson-definition">
								<TeX source={equation.latex} display />
								<div style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)" }}>{equation.description}</div>
								<Show when={equation.conditions}>
									<div style={{ "font-size": "var(--text-xs)", color: "var(--text-tertiary)" }}>{equation.conditions}</div>
								</Show>
							</div>
						)}
					</For>
				</section>
			</Show>

			<Show when={props.lesson.misconceptions.length > 0}>
				<section class="section" aria-labelledby="misconceptions-heading">
					<div class="section-header">
						<h2 class="section-title" id="misconceptions-heading">
							Common misconceptions
						</h2>
					</div>
					<For each={props.lesson.misconceptions}>
						{(misconception) => (
							<Callout tone="warning" title="Misconception">
								<p style={{ "margin-bottom": "4px" }}>{misconception.statement}</p>
								<p>
									<strong>Correction.</strong> {misconception.correction}
								</p>
							</Callout>
						)}
					</For>
				</section>
			</Show>

			<footer style={{ "font-size": "var(--text-xs)", color: "var(--text-tertiary)", "border-top": "1px solid var(--border)", "padding-top": "12px" }}>
				Sources: {props.lesson.sources.join("; ")}
			</footer>
		</article>
	);
}
