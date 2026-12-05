import type { JSX } from "@solidjs/web";
import { createMemo, For, Show } from "solid-js";
import { Breadcrumbs } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { LessonView } from "../../ui/LessonView";
import { curriculum } from "../../curriculum";
import { lessonById, lessonsForUnit } from "../../content";
import { linkTo } from "../router";
import { NotFoundPage } from "./NotFoundPage";

export function LessonPage(props: { unitId: string; lessonId: string }): JSX.Element {
	const lesson = createMemo(() => lessonById(props.lessonId));
	const unit = createMemo(() => curriculum.units.find((entry) => entry.id === props.unitId));
	const siblings = createMemo(() => lessonsForUnit(props.unitId));
	const index = createMemo(() => siblings().findIndex((entry) => entry.id === props.lessonId));
	const previous = createMemo(() => (index() > 0 ? siblings()[index() - 1] : undefined));
	const next = createMemo(() => (index() >= 0 && index() < siblings().length - 1 ? siblings()[index() + 1] : undefined));

	return (
		<Show when={lesson()} fallback={<NotFoundPage />}>
			{(resolved) => (
				<div class="page wide">
					<div class="lesson-toolbar no-print">
						<Breadcrumbs
							items={[
								{ label: "Learn", href: "/learn" },
								{ label: unit()?.title ?? "Unit", href: `/learn/${props.unitId}` },
								{ label: resolved().title }
							]}
						/>
						<div class="control-row">
							<Button href={`/practice?unit=${props.unitId}`} variant="primary" size="sm">
								Practice
							</Button>
							<Button onClick={() => window.print()} variant="secondary" size="sm">
								Print lesson
							</Button>
						</div>
					</div>

					<div class="split-layout lesson-layout">
						<div>
							<LessonView lesson={resolved()} />
							<nav class="control-row no-print" style={{ "justify-content": "space-between", "margin-top": "32px", "border-top": "1px solid var(--border)", "padding-top": "16px" }}>
								<Show when={previous()} fallback={<span />}>
									<Button href={`/learn/${props.unitId}/${previous()!.id}`} variant="ghost">
										← {previous()!.title}
									</Button>
								</Show>
								<Show when={next()} fallback={<span />}>
									<Button href={`/learn/${props.unitId}/${next()!.id}`} variant="secondary">
										{next()!.title} →
									</Button>
								</Show>
							</nav>
						</div>

						<aside class="sticky-aside no-print" aria-label="Lesson navigation">
							<div class="workspace-panel">
								<h2 class="card-title">Objectives</h2>
								<ul style={{ display: "flex", "flex-direction": "column", gap: "8px", "font-size": "var(--text-sm)", "padding-left": "18px" }}>
									{resolved().objectiveIds.map((objectiveId) => {
										const objective = curriculum.objectives.find((entry) => entry.id === objectiveId);
										return <li>{objective?.statement ?? objectiveId}</li>;
									})}
								</ul>
							</div>
							<div class="workspace-panel">
								<h2 class="card-title">Concepts</h2>
								<div style={{ display: "flex", "flex-wrap": "wrap", gap: "6px", "font-size": "var(--text-sm)" }}>
									<For
										each={[
											...new Set(
												resolved()
													.topicIds.flatMap((topicId) => curriculum.units.flatMap((entry) => entry.topics).find((topic) => topic.id === topicId)?.conceptIds ?? [])
											)
										]}
									>
										{(conceptId) => {
											const label = conceptId.split(".").slice(-1).join(" ").replace(/-/g, " ");
											return <a href={linkTo(`/search?q=${encodeURIComponent(label)}`)}>{label}</a>;
										}}
									</For>
								</div>
							</div>
							<div class="workspace-panel">
								<h2 class="card-title">In this unit</h2>
								<div style={{ display: "flex", "flex-direction": "column", gap: "6px", "font-size": "var(--text-sm)" }}>
									{siblings().map((sibling) => (
										<a
											href={linkTo(`/learn/${props.unitId}/${sibling.id}`)}
											style={{ color: sibling.id === props.lessonId ? "var(--text)" : "var(--text-secondary)", "font-weight": sibling.id === props.lessonId ? "600" : "400" }}
										>
											{sibling.title}
										</a>
									))}
								</div>
							</div>
							<Button href={`/learn/${props.unitId}`} variant="ghost" size="sm">
								All lessons in {unit()?.title ?? "this unit"}
							</Button>
						</aside>
					</div>
				</div>
			)}
		</Show>
	);
}
