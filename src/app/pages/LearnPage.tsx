import type { JSX } from "@solidjs/web";
import { createMemo, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge } from "../../ui/Feedback";
import { curriculum } from "../../curriculum";
import { allLessonsIncludingImported } from "../../content";
import { linkTo } from "../router";

export function LearnPage(): JSX.Element {
	const lessonCount = createMemo(() => allLessonsIncludingImported().length);

	return (
		<div class="page wide">
			<PageHeader
				eyebrow="Textbook"
				title="AP Physics 1"
				lede="A concept-by-concept treatment of the eight AP Physics 1 units, with derivations, worked examples, diagrams, and direct links into practice and simulation."
				actions={
					<>
						<Button href="/practice" variant="primary">
							Practice
						</Button>
						<Button href="/search" variant="secondary">
							Search content
						</Button>
					</>
				}
			/>

			<div class="metadata-row">
				<span>{curriculum.units.length} units</span>
				<span>{curriculum.units.reduce((total, unit) => total + unit.topics.length, 0)} topics</span>
				<span>{curriculum.objectives.length} learning objectives</span>
				<span>{lessonCount()} lessons available</span>
				<span>{curriculum.source.publisher}, {curriculum.source.effectiveYear}</span>
			</div>

			<div class="flat-list">
				<For each={curriculum.units}>
					{(unit) => {
						const lessons = createMemo(() => allLessonsIncludingImported().filter((lesson) => lesson.unitId === unit.id));
						return (
							<a class="list-link" href={linkTo(`/learn/${unit.id}`)} style={{ padding: "20px 4px" }}>
								<div style={{ "min-width": "0" }}>
									<div style={{ display: "flex", "align-items": "center", gap: "10px", "flex-wrap": "wrap" }}>
										<Badge>Unit {unit.number}</Badge>
										<span class="list-link-title" style={{ "font-size": "var(--text-lg)" }}>
											{unit.title}
										</span>
									</div>
									<p style={{ "margin-top": "6px", color: "var(--text-secondary)", "font-size": "var(--text-sm)", "max-width": "52rem" }}>
										{unit.description}
									</p>
									<div class="metadata-row" style={{ "margin-top": "8px" }}>
										<span>{unit.topics.length} topics</span>
										<span>{lessons().length} lessons</span>
										<span>Exam weight {unit.examWeight}</span>
									</div>
								</div>
								<span aria-hidden="true" style={{ "font-size": "var(--text-lg)", color: "var(--text-tertiary)" }}>
									→
								</span>
							</a>
						);
					}}
				</For>
			</div>

			<Show when={lessonCount() === 0}>
				<p class="section-note">Lesson content is being installed into this build.</p>
			</Show>

			<section class="section" aria-labelledby="source-heading">
				<div class="section-header">
					<h2 class="section-title" id="source-heading">
						Curriculum source
					</h2>
				</div>
				<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "max-width": "60rem", "line-height": "1.7" }}>
					{curriculum.source.title}. {curriculum.source.publisher}. {curriculum.source.notes ?? ""} Source retrieved {curriculum.source.retrieved}. Objective statements in this application are authored to support instruction and assessment; topic structure follows the eight-unit course framework.
				</p>
				<a href={curriculum.source.url} rel="noreferrer" target="_blank" style={{ "font-size": "var(--text-sm)" }}>
					Open the official course description
				</a>
			</section>
		</div>
	);
}
