import { describe, expect, it } from "vitest";
import { buildKnowledgeGraph, findNode, graphStats, neighbors, prerequisites } from "../../src/curriculum/graph";
import { curriculum } from "../../src/curriculum";

describe("knowledge graph", () => {
	it("contains every curriculum topic, objective, lesson, and family", () => {
		const graph = buildKnowledgeGraph();
		const stats = graphStats(graph);
		expect(stats.unit).toBe(8);
		expect(stats.topic).toBe(40);
		expect(stats.objective).toBe(80);
		expect(stats.lesson).toBeGreaterThanOrEqual(24);
		expect(stats["question-family"]).toBeGreaterThanOrEqual(38);
		for (const unit of curriculum.units) {
			for (const topic of unit.topics) expect(graph.nodes.has(topic.id), topic.id).toBe(true);
		}
	});

	it("exposes typed prerequisite and assessment edges", () => {
		const graph = buildKnowledgeGraph();
		const prerequisitesOfUnit2 = prerequisites(graph, "ap1.u2.t5");
		expect(prerequisitesOfUnit2.length).toBeGreaterThan(0);
		expect(prerequisitesOfUnit2.every((node) => node.type === "topic")).toBe(true);

		const topicNeighbors = neighbors(graph, "ap1.u1.t1");
		expect(topicNeighbors.some((node) => node.type === "question-family")).toBe(true);
		expect(topicNeighbors.some((node) => node.type === "lesson")).toBe(true);
	});

	it("searches node labels and identifiers offline", () => {
		const graph = buildKnowledgeGraph();
		expect(findNode(graph, "kinematics").length).toBeGreaterThan(0);
		expect(findNode(graph, "ap1.u2.t5").some((node) => node.id === "ap1.u2.t5")).toBe(true);
	});
});
