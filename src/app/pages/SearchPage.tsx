import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Badge, EmptyState } from "../../ui/Feedback";
import { searchContent, type SearchKind } from "../search";
import { linkTo } from "../router";

const kindLabels: Readonly<Record<SearchKind, string>> = {
	unit: "Unit",
	topic: "Topic",
	lesson: "Lesson",
	objective: "Objective",
	equation: "Equation",
	"question-family": "Question family"
};

export function SearchPage(): JSX.Element {
	const [query, setQuery] = createSignal("");
	const [kind, setKind] = createSignal<SearchKind | "all">("all");
	const results = createMemo(() => {
		const term = query().trim();
		if (!term) return [];
		return searchContent(term, kind() === "all" ? undefined : [kind() as SearchKind]);
	});

	return (
		<div class="page">
			<PageHeader
				eyebrow="Search"
				title="Search physics content"
				lede="Search units, topics, objectives, lessons, equations, and question families. Search runs against the installed content and does not use a network service."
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
