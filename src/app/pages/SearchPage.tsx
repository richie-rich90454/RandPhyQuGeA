import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Badge, EmptyState } from "../../ui/Feedback";
import { searchContent, type SearchKind, type SearchResult } from "../search";
import { currentRoute, linkTo } from "../router";
import { activeProfile } from "../profile";
import { listCollections, listExperiments, listNotebookEntries, listSavedQuestions } from "../../storage";

const kindLabels: Readonly<Record<SearchKind, string>> = {
	unit: "Unit",
	topic: "Topic",
	concept: "Concept",
	lesson: "Lesson",
	objective: "Objective",
	equation: "Equation",
	misconception: "Misconception",
	"question-family": "Question family",
	"saved-question": "Saved question",
	collection: "Collection",
	notebook: "Notebook",
	experiment: "Experiment"
};

export function SearchPage(): JSX.Element {
	const [query, setQuery] = createSignal(currentRoute().query.q ?? "");
	const [kind, setKind] = createSignal<SearchKind | "all">("all");
	const [library, setLibrary] = createSignal<readonly SearchResult[]>([]);

	createEffect(
		() => currentRoute().query.q,
		(value) => {
			setQuery(value ?? "");
		}
	);

	createEffect(
		() => activeProfile()?.id,
		(profileId) => {
			if (!profileId) return;
			void Promise.all([
				listSavedQuestions(profileId),
				listCollections(profileId),
				listNotebookEntries(profileId),
				listExperiments(profileId)
			]).then(([saved, collections, notebook, experiments]) => {
				const results: SearchResult[] = [];
				if (saved.ok) {
					for (const record of saved.value) {
						results.push({
							id: record.id,
							kind: "saved-question",
							title: record.question.title,
							snippet: record.question.prompt.replace(/\$[^$]*\$/g, "equation"),
							href: "/library?tab=saved",
							keywords: `${record.question.familyId} ${record.tags.join(" ")} ${record.note ?? ""}`
						});
					}
				}
				if (collections.ok) {
					for (const collection of collections.value) {
						results.push({
							id: collection.id,
							kind: "collection",
							title: collection.name,
							snippet: collection.description,
							href: "/library?tab=saved",
							keywords: `${collection.name} ${collection.description}`
						});
					}
				}
				if (notebook.ok) {
					for (const entry of notebook.value) {
						results.push({
							id: entry.id,
							kind: "notebook",
							title: entry.title,
							snippet: entry.body.slice(0, 240),
							href: "/library?tab=notebook",
							keywords: `${entry.title} ${entry.body} ${entry.tags.join(" ")}`
						});
					}
				}
				if (experiments.ok) {
					for (const record of experiments.value) {
						results.push({
							id: record.id,
							kind: "experiment",
							title: record.title,
							snippet: record.researchQuestion,
							href: "/library?tab=experiments",
							keywords: `${record.title} ${record.researchQuestion} ${record.seed}`
						});
					}
				}
				setLibrary(results);
			});
		}
	);

	const results = createMemo(() => {
		const term = query().trim().toLowerCase();
		if (!term) return [];
		const selected = kind();
		const base = selected === "all" ? searchContent(term) : searchContent(term, [selected]);
		const local = library()
			.filter((result) => (selected === "all" || result.kind === selected) && `${result.title} ${result.snippet} ${result.keywords}`.toLowerCase().includes(term))
			.slice(0, 30);
		return [...base, ...local];
	});

	return (
		<div class="page">
			<PageHeader
				eyebrow="Search"
				title="Search physics content"
				lede="Search units, topics, concepts, objectives, lessons, equations, misconceptions, question families, and saved work. Search runs against the installed content and does not use a network service."
			/>
			<div class="field">
				<label class="field-label" for="global-search">
					Search term
				</label>
				<input
					id="global-search"
					class="input"
					type="search"
					placeholder="friction, momentum conservation, simple harmonic motion"
					value={query()}
					onInput={(event) => setQuery(event.currentTarget.value)}
				/>
			</div>
			<div class="control-row" role="group" aria-label="Filter by content type">
				<button type="button" class={`btn btn-sm ${kind() === "all" ? "btn-primary" : "btn-secondary"}`} onClick={() => setKind("all")}>
					All
				</button>
				<For each={Object.entries(kindLabels)}>
					{([value, label]) => (
						<button type="button" class={`btn btn-sm ${kind() === value ? "btn-primary" : "btn-secondary"}`} onClick={() => setKind(value as SearchKind)}>
							{label}
						</button>
					)}
				</For>
			</div>

			<div class="metadata-row">
				<span>{results().length} results</span>
				<Show when={query().trim()}>
					<span>for "{query().trim()}"</span>
				</Show>
			</div>

			<Show
				when={query().trim()}
				fallback={
					<EmptyState>
						Enter a term to search the curriculum. The command palette (Ctrl+K) provides quick navigation from anywhere.
					</EmptyState>
				}
			>
				<Show when={results().length > 0} fallback={<EmptyState>No content matches this search.</EmptyState>}>
					<div class="flat-list">
						<For each={results()}>
							{(result) => (
								<a class="list-link" href={linkTo(result.href)}>
									<div>
										<div style={{ display: "flex", "align-items": "center", gap: "8px", "flex-wrap": "wrap" }}>
											<Badge tone="accent">{kindLabels[result.kind]}</Badge>
											<span class="list-link-title">{result.title}</span>
										</div>
										<p class="list-link-meta" style={{ "margin-top": "4px" }}>
											{result.snippet.length > 220 ? `${result.snippet.slice(0, 217)}...` : result.snippet}
										</p>
									</div>
									<span aria-hidden="true">→</span>
								</a>
							)}
						</For>
					</div>
				</Show>
			</Show>
		</div>
	);
}
