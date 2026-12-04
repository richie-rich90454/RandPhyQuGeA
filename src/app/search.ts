import { curriculum, equationById, equations } from "../curriculum";
import { allLessonsIncludingImported } from "../content";
import { allFamilies } from "../generation/api";

export type SearchKind =
	| "unit"
	| "topic"
	| "lesson"
	| "objective"
	| "equation"
	| "question-family"
	| "saved-question"
	| "collection"
	| "notebook"
	| "experiment";

export interface SearchResult {
	readonly id: string;
	readonly kind: SearchKind;
	readonly title: string;
	readonly snippet: string;
	readonly href: string;
	readonly keywords: string;
}

let cachedIndex: readonly SearchResult[] | null = null;

function stripMath(text: string): string {
	return text.replace(/\$[^$]*\$/g, " equation ").replace(/\\[a-zA-Z]+/g, " ");
}

export function searchIndex(): readonly SearchResult[] {
	if (cachedIndex) return cachedIndex;
	const results: SearchResult[] = [];

	for (const unit of curriculum.units) {
		results.push({
			id: unit.id,
			kind: "unit",
			title: `Unit ${unit.number}: ${unit.title}`,
			snippet: unit.description,
			href: `/learn/${unit.id}`,
			keywords: `${unit.title} ${unit.description}`
		});
		for (const topic of unit.topics) {
			results.push({
				id: topic.id,
				kind: "topic",
				title: topic.title,
				snippet: topic.summary,
				href: `/learn/${unit.id}`,
				keywords: `${topic.code} ${topic.title} ${topic.summary}`
			});
		}
	}
	for (const objective of curriculum.objectives) {
		results.push({
			id: objective.id,
			kind: "objective",
			title: objective.statement,
			snippet: objective.essentialKnowledge.join(" "),
			href: `/learn/${objective.topicId.split(".").slice(0, 2).join(".")}`,
			keywords: objective.statement
		});
	}
	for (const lesson of allLessonsIncludingImported()) {
		const text = stripMath(
			lesson.blocks
				.map((block) => {
					switch (block.kind) {
						case "paragraph":
						case "heading":
							return block.text;
						case "definition":
							return `${block.term} ${block.text}`;
						case "callout":
							return block.text;
						case "example":
							return `${block.title} ${block.problem}`;
						case "list":
							return block.items.join(" ");
						default:
							return "";
					}
				})
				.join(" ")
		);
		results.push({
			id: lesson.id,
			kind: "lesson",
			title: lesson.title,
			snippet: lesson.summary,
			href: `/learn/${lesson.unitId}/${lesson.id}`,
			keywords: text
		});
	}
	for (const equation of equations) {
		results.push({
			id: equation.id,
			kind: "equation",
			title: equation.description,
			snippet: equation.latex,
			href: `/learn/${equation.topicIds[0]?.split(".").slice(0, 2).join(".") ?? "ap1"}`,
			keywords: `${equation.id} ${equation.description} ${equation.variables.map((variable) => variable.name).join(" ")}`
		});
	}
	for (const family of allFamilies()) {		results.push({
			id: family.id,
			kind: "question-family",
			title: family.title,
			snippet: family.description,
			href: `/practice?family=${encodeURIComponent(family.id)}`,
			keywords: `${family.id} ${family.title} ${family.description} ${family.topicIds.join(" ")}`
		});
	}
	cachedIndex = results;
	return results;
}

export function searchContent(query: string, kinds?: readonly SearchKind[]): readonly SearchResult[] {
	const normalized = query.trim().toLowerCase();
	if (!normalized) return [];
	const terms = normalized.split(/\s+/).filter(Boolean);
	return searchIndex()
		.filter((result) => !kinds || kinds.includes(result.kind))
		.map((result) => {
			const title = result.title.toLowerCase();
			const keywords = result.keywords.toLowerCase();
			const snippet = result.snippet.toLowerCase();
			let score = 0;
			for (const term of terms) {
				if (title.includes(term)) score += 8;
				if (keywords.includes(term)) score += 3;
				if (snippet.includes(term)) score += 1;
			}
			return { result, score };
		})
		.filter((entry) => entry.score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, 60)
		.map((entry) => entry.result);
}

export function findEquationForDisplay(id: string): string | undefined {
	return equationById(id)?.latex;
}

export function invalidateSearchIndex(): void {
	cachedIndex = null;
}
