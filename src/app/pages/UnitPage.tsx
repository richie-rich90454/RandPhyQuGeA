import type { JSX } from "@solidjs/web";
import { createMemo, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge } from "../../ui/Feedback";
import { curriculum, misconceptionsForTopic } from "../../curriculum";
import { lessonsForUnit, installedLessonIds } from "../../content";
import { linkTo } from "../router";
import { NotFoundPage } from "./NotFoundPage";

export function UnitPage(props: { unitId: string }): JSX.Element {
	const unit = createMemo(() => curriculum.units.find((entry) => entry.id === props.unitId));
	const lessons = createMemo(() => lessonsForUnit(props.unitId));

	return (
		<Show when={unit()} fallback={<NotFoundPage />}>
			{(resolved) => (
				<div class="page wide">
					<PageHeader
						breadcrumbs={[{ label: "Learn", href: "/learn" }, { label: resolved().title }]}
						eyebrow={`Unit ${resolved().number}`}
						title={resolved().title}
						lede={resolved().description}
						actions={
							<Button href={`/practice?unit=${resolved().id}`} variant="primary">
								Practice this unit
							</Button>
						}
					/>

					<div class="split-layout">
						<div style={{ display: "flex", "flex-direction": "column", gap: "32px", "min-width": "0" }}>
							<section class="section" aria-labelledby="lessons-heading">
								<div class="section-header">
									<h2 class="section-title" id="lessons-heading">
										Lessons
									</h2>
									<span class="section-note">{lessons().length} available</span>
								</div>
								<Show
									when={lessons().length > 0}
									fallback={<div class="empty-state">Lessons for this unit are not installed in this build.</div>}
								>
									<div class="flat-list">
										<For each={lessons()}>
											{(lesson) => (
												<a class="list-link" href={linkTo(`/learn/${resolved().id}/${lesson.id}`)}>
													<div>
														<div style={{ display: "flex", "align-items": "center", gap: "8px", "flex-wrap": "wrap" }}>
															<span class="list-link-title">{lesson.title}</span>
															<Show when={installedLessonIds().has(lesson.id)}>
																<Badge tone="accent">Imported</Badge>
															</Show>
														</div>
														<div class="list-link-meta">{lesson.summary}</div>
														<div class="metadata-row" style={{ "margin-top": "4px" }}>
															<span>{lesson.readingMinutes} min</span>
															<span>{lesson.objectiveIds.length} objectives</span>
														</div>
													</div>
													<span aria-hidden="true">→</span>
												</a>
											)}
										</For>
									</div>
								</Show>
							</section>

							<section class="section" aria-labelledby="topics-heading">
								<div class="section-header">
									<h2 class="section-title" id="topics-heading">
										Topics and objectives
									</h2>
									<span class="section-note">{resolved().topics.length} topics</span>
								</div>
								<For each={resolved().topics}>
									{(topic) => {
										const objectives = createMemo(() => curriculum.objectives.filter((objective) => objective.topicId === topic.id));
										const topicMisconceptions = createMemo(() => misconceptionsForTopic(topic.id));
										return (
											<div style={{ "border-top": "1px solid var(--border)", padding: "16px 0", display: "flex", "flex-direction": "column", gap: "8px" }}>
												<div style={{ display: "flex", "align-items": "baseline", gap: "10px", "flex-wrap": "wrap" }}>
													<Badge>{topic.code}</Badge>
													<h3 style={{ "font-size": "var(--text-base)", "font-weight": "600" }}>{topic.title}</h3>
												</div>
												<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)" }}>{topic.summary}</p>
												<ul style={{ "font-size": "var(--text-sm)", display: "flex", "flex-direction": "column", gap: "4px" }}>
													<For each={objectives()}>
														{(objective) => <li>{objective.statement}</li>}
													</For>
												</ul>
												<Show when={topic.boundaries.length > 0}>
													<div class="section-note">Scope: {topic.boundaries.join(" ")}</div>
												</Show>
												<Show when={topic.prerequisites.length > 0}>
													<div class="section-note">
														Prerequisites:{" "}
														{topic.prerequisites.map((prerequisite, index) => {
															const related = curriculum.units.flatMap((entry) => entry.topics).find((entry) => entry.id === prerequisite);
															return (
																<span>
																	{index > 0 ? ", " : ""}
																	{related ? (
																		<a href={linkTo(`/learn/${related.unitId}`)}>{related.title}</a>
																	) : (
																		prerequisite
																	)}
																</span>
															);
														})}
													</div>
												</Show>
												<Show when={topicMisconceptions().length > 0}>
													<details>
														<summary class="section-note" style={{ cursor: "pointer" }}>
															{topicMisconceptions().length} common misconceptions
														</summary>
														<ul style={{ "font-size": "var(--text-sm)", "padding-left": "18px", "margin-top": "6px", display: "flex", "flex-direction": "column", gap: "6px" }}>
															<For each={topicMisconceptions()}>
																{(misconception) => (
																	<li>
																		<div>{misconception.statement}</div>
																		<div class="section-note">{misconception.correction}</div>
																	</li>
																)}
															</For>
														</ul>
														<a href={linkTo(`/practice?topic=${topic.id}`)}>Practice this topic</a>
													</details>
												</Show>
											</div>
										);
									}}
								</For>
							</section>
						</div>

						<aside class="sticky-aside" aria-label="Unit summary">
							<div class="workspace-panel">
								<h2 class="card-title">Unit at a glance</h2>
								<dl class="definition-list">
									<dt>Topics</dt>
									<dd>{resolved().topics.length}</dd>
									<dt>Lessons</dt>
									<dd>{lessons().length}</dd>
									<dt>Objectives</dt>
									<dd>{curriculum.objectives.filter((objective) => objective.topicId.startsWith(resolved().id)).length}</dd>
								</dl>
							</div>
							<div class="workspace-panel">
								<h2 class="card-title">Practice</h2>
								<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "line-height": "1.6" }}>
									Practice questions are generated from the same physical models used in the lessons, not drawn from a fixed bank.
								</p>
								<Button href={`/practice?unit=${resolved().id}`} variant="secondary" size="sm">
									Open practice
								</Button>
							</div>
						</aside>
					</div>
				</div>
			)}
		</Show>
	);
}
