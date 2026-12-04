import { allLessonsIncludingImported } from "../content";
import { allFamilies } from "../generation/api";
import { curriculum } from "./index";
import type { Curriculum } from "./types";

export type KnowledgeNodeType =
	| "unit"
	| "topic"
	| "objective"
	| "concept"
	| "equation"
	| "lesson"
	| "question-family"
	| "simulation"
	| "experiment";

export type KnowledgeEdgeType =
	| "contains"
	| "prerequisite-of"
	| "teaches"
	| "assesses"
	| "uses-equation"
	| "related-to";

export interface KnowledgeNode {
	readonly id: string;
	readonly type: KnowledgeNodeType;
	readonly label: string;
	readonly description?: string;
}

export interface KnowledgeEdge {
	readonly from: string;
	readonly to: string;
	readonly type: KnowledgeEdgeType;
}

export interface KnowledgeGraph {
	readonly nodes: ReadonlyMap<string, KnowledgeNode>;
	readonly edges: readonly KnowledgeEdge[];
	readonly outgoing: ReadonlyMap<string, readonly KnowledgeEdge[]>;
	readonly incoming: ReadonlyMap<string, readonly KnowledgeEdge[]>;
}

export function buildKnowledgeGraph(source: Curriculum = curriculum): KnowledgeGraph {
	const nodes = new Map<string, KnowledgeNode>();
	const edges: KnowledgeEdge[] = [];
	const seenEdges = new Set<string>();
	const addNode = (node: KnowledgeNode) => {
		const existing = nodes.get(node.id);
		if (!existing || (existing.label === existing.id && node.label !== node.id)) nodes.set(node.id, node);
	};
	const addEdge = (from: string, to: string, type: KnowledgeEdgeType) => {
		const key = `${type}:${from}->${to}`;
		if (seenEdges.has(key) || !nodes.has(from) || !nodes.has(to)) return;
		seenEdges.add(key);
		edges.push({ from, to, type });
	};

	for (const unit of source.units) {
		addNode({ id: unit.id, type: "unit", label: `Unit ${unit.number}: ${unit.title}`, description: unit.description });
		for (const topic of unit.topics) {
			addNode({ id: topic.id, type: "topic", label: topic.title, description: topic.summary });
			addEdge(unit.id, topic.id, "contains");
			for (const conceptId of topic.conceptIds) {
				addNode({ id: conceptId, type: "concept", label: conceptId.split(".").slice(-1).join(" ").replace(/-/g, " ") });
				addEdge(topic.id, conceptId, "contains");
			}
			for (const equationId of topic.equationIds) {
				addNode({ id: equationId, type: "equation", label: equationId.split(".").slice(-1).join(" ").replace(/-/g, " ") });
				addEdge(topic.id, equationId, "uses-equation");
			}
			for (const prerequisite of topic.prerequisites) {
				addNode({ id: prerequisite, type: "topic", label: prerequisite });
				addEdge(prerequisite, topic.id, "prerequisite-of");
			}
		}
	}
	for (const objective of source.objectives) {
		addNode({ id: objective.id, type: "objective", label: objective.statement, description: objective.essentialKnowledge.join(" ") });
		addEdge(objective.topicId, objective.id, "contains");
	}
	for (const lesson of allLessonsIncludingImported()) {
		addNode({ id: lesson.id, type: "lesson", label: lesson.title, description: lesson.summary });
		addEdge(lesson.unitId, lesson.id, "teaches");
		for (const topicId of lesson.topicIds) addEdge(topicId, lesson.id, "teaches");
		for (const objectiveId of lesson.objectiveIds) addEdge(lesson.id, objectiveId, "teaches");
		for (const simulationId of lesson.simulationIds) {
			addNode({ id: `simulation.${simulationId}`, type: "simulation", label: simulationId.replace(/-/g, " ") });
			addEdge(lesson.id, `simulation.${simulationId}`, "related-to");
		}
	}
	for (const family of allFamilies()) {
		addNode({ id: family.id, type: "question-family", label: family.title, description: family.description });
		for (const topicId of family.topicIds) addEdge(topicId, family.id, "assesses");
		for (const objectiveId of family.objectiveIds) addEdge(family.id, objectiveId, "assesses");
	}

	const outgoing = new Map<string, KnowledgeEdge[]>();
	const incoming = new Map<string, KnowledgeEdge[]>();
	for (const edge of edges) {
		const out = outgoing.get(edge.from) ?? [];
		out.push(edge);
		outgoing.set(edge.from, out);
		const incomingList = incoming.get(edge.to) ?? [];
		incomingList.push(edge);
		incoming.set(edge.to, incomingList);
	}
	return { nodes, edges, outgoing, incoming };
}

export function neighbors(graph: KnowledgeGraph, nodeId: string, type?: KnowledgeEdgeType): KnowledgeNode[] {
	const edges = graph.outgoing.get(nodeId) ?? [];
	return edges
		.filter((edge) => !type || edge.type === type)
		.map((edge) => graph.nodes.get(edge.to))
		.filter((node): node is KnowledgeNode => Boolean(node));
}

export function prerequisites(graph: KnowledgeGraph, nodeId: string): KnowledgeNode[] {
	const edges = graph.incoming.get(nodeId) ?? [];
	return edges
		.filter((edge) => edge.type === "prerequisite-of")
		.map((edge) => graph.nodes.get(edge.from))
		.filter((node): node is KnowledgeNode => Boolean(node));
}

export function relatedNodes(graph: KnowledgeGraph, nodeId: string): KnowledgeNode[] {
	const edges = [...(graph.outgoing.get(nodeId) ?? []), ...(graph.incoming.get(nodeId) ?? [])];
	const ids = new Set(edges.filter((edge) => edge.type === "related-to").map((edge) => (edge.from === nodeId ? edge.to : edge.from)));
	return [...ids].map((id) => graph.nodes.get(id)).filter((node): node is KnowledgeNode => Boolean(node));
}

export function findNode(graph: KnowledgeGraph, query: string): KnowledgeNode[] {
	const term = query.trim().toLowerCase();
	if (!term) return [];
	return [...graph.nodes.values()].filter((node) => node.label.toLowerCase().includes(term) || node.id.toLowerCase().includes(term));
}

export function graphStats(graph: KnowledgeGraph): Record<KnowledgeNodeType, number> {
	const stats: Record<KnowledgeNodeType, number> = {
		unit: 0,
		topic: 0,
		objective: 0,
		concept: 0,
		equation: 0,
		lesson: 0,
		"question-family": 0,
		simulation: 0,
		experiment: 0
	};
	for (const node of graph.nodes.values()) stats[node.type]++;
	return stats;
}
