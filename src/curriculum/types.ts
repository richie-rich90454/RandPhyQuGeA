export type SciencePractice =
	| "representation.create"
	| "representation.graph"
	| "mathematics.derive"
	| "mathematics.calculate"
	| "mathematics.compare"
	| "mathematics.predict"
	| "questioning.design"
	| "argumentation.claim"
	| "argumentation.justify";

export interface CurriculumSource {
	readonly title: string;
	readonly publisher: string;
	readonly url: string;
	readonly effectiveYear: string;
	readonly retrieved: string;
	readonly notes?: string;
}

export interface LearningObjective {
	readonly id: string;
	readonly code: string;
	readonly statement: string;
	readonly topicId: string;
	readonly essentialKnowledge: readonly string[];
	readonly practices: readonly SciencePractice[];
}

export interface CurriculumTopic {
	readonly id: string;
	readonly code: string;
	readonly title: string;
	readonly unitId: string;
	readonly summary: string;
	readonly conceptIds: readonly string[];
	readonly equationIds: readonly string[];
	readonly lessonIds: readonly string[];
	readonly objectiveIds: readonly string[];
	readonly prerequisites: readonly string[];
	readonly boundaries: readonly string[];
}

export interface CurriculumUnit {
	readonly id: string;
	readonly number: number;
	readonly code: string;
	readonly title: string;
	readonly description: string;
	readonly topics: readonly CurriculumTopic[];
	readonly examWeight: string;
}

export interface Curriculum {
	readonly id: string;
	readonly title: string;
	readonly shortTitle: string;
	readonly version: string;
	readonly description: string;
	readonly source: CurriculumSource;
	readonly units: readonly CurriculumUnit[];
	readonly objectives: readonly LearningObjective[];
	readonly boundaryNotes: readonly string[];
}

export interface ConceptNode {
	readonly id: string;
	readonly name: string;
	readonly definition: string;
	readonly unitId: string;
	readonly topicIds: readonly string[];
	readonly prerequisiteIds: readonly string[];
	readonly equationIds: readonly string[];
}

export interface EquationDefinition {
	readonly id: string;
	readonly latex: string;
	readonly description: string;
	readonly variables: readonly { symbol: string; name: string; unit: string }[];
	readonly conditions: readonly string[];
	readonly topicIds: readonly string[];
}

export interface MisconceptionRecord {
	readonly id: string;
	readonly statement: string;
	readonly correction: string;
	readonly topicId: string;
}

export interface CurriculumCoverageRow {
	readonly unitId: string;
	readonly topicId: string;
	readonly objectiveCount: number;
	readonly lessonCount: number;
	readonly questionFamilyCount: number;
	readonly experimentCount: number;
	readonly simulationCount: number;
	readonly gaps: readonly string[];
}
