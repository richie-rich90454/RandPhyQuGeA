export type DiagramSpec =
	| {
			readonly kind: "free-body";
			readonly caption: string;
			readonly bodyLabel: string;
			readonly forces: readonly { readonly label: string; readonly angleDeg: number; readonly magnitude: number; readonly color?: string }[];
	  }
	| {
			readonly kind: "incline";
			readonly caption: string;
			readonly angleDeg: number;
			readonly massLabel?: string;
			readonly friction?: boolean;
			readonly forces?: readonly { readonly label: string; readonly angleDeg: number; readonly magnitude: number }[];
	  }
	| {
			readonly kind: "projectile";
			readonly caption: string;
			readonly speed: number;
			readonly angleDeg: number;
			readonly height: number;
			readonly gravity?: number;
	  }
	| {
			readonly kind: "spring";
			readonly caption: string;
			readonly amplitude: number;
			readonly phase?: number;
	  }
	| {
			readonly kind: "pendulum";
			readonly caption: string;
			readonly length: number;
			readonly angleDeg: number;
	  }
	| {
			readonly kind: "motion-graph";
			readonly caption: string;
			readonly series: readonly {
				readonly label: string;
				readonly points: readonly { readonly x: number; readonly y: number }[];
			}[];
			readonly xLabel: string;
			readonly yLabel: string;
	  }
	| {
			readonly kind: "collision";
			readonly caption: string;
			readonly before: readonly { readonly label: string; readonly velocity: number }[];
			readonly after: readonly { readonly label: string; readonly velocity: number }[];
	  }
	| {
			readonly kind: "fluid-column";
			readonly caption: string;
			readonly depth: number;
			readonly density: number;
	  };

export interface SimulationReference {
	readonly simulationId: string;
	readonly title: string;
}

export interface LessonEquation {
	readonly latex: string;
	readonly description: string;
	readonly conditions?: string;
}

export interface WorkedExample {
	readonly title: string;
	readonly problem: string;
	readonly steps: readonly { readonly text: string; readonly latex?: string }[];
	readonly answer: string;
}

export type LessonBlock =
	| { readonly kind: "paragraph"; readonly text: string }
	| { readonly kind: "heading"; readonly level: 2 | 3; readonly text: string }
	| { readonly kind: "math"; readonly latex: string; readonly caption?: string }
	| { readonly kind: "list"; readonly ordered?: boolean; readonly items: readonly string[] }
	| { readonly kind: "definition"; readonly term: string; readonly text: string }
	| { readonly kind: "callout"; readonly tone: "insight" | "warning" | "note"; readonly title?: string; readonly text: string }
	| ({ readonly kind: "example" } & WorkedExample)
	| { readonly kind: "diagram"; readonly spec: DiagramSpec }
	| { readonly kind: "simulation"; readonly simulationId: string; readonly title: string }
	| { readonly kind: "practice"; readonly familyIds: readonly string[]; readonly title: string }
	| { readonly kind: "table"; readonly caption?: string; readonly headers: readonly string[]; readonly rows: readonly (readonly string[])[] }
	| { readonly kind: "equation"; readonly latex: string; readonly caption: string };

export interface Lesson {
	readonly id: string;
	readonly unitId: string;
	readonly topicIds: readonly string[];
	readonly title: string;
	readonly summary: string;
	readonly readingMinutes: number;
	readonly objectiveIds: readonly string[];
	readonly blocks: readonly LessonBlock[];
	readonly keyEquations: readonly LessonEquation[];
	readonly misconceptions: readonly { readonly statement: string; readonly correction: string }[];
	readonly sources: readonly string[];
	readonly simulationIds: readonly string[];
	readonly practiceFamilyIds: readonly string[];
}

export interface TextbookSection {
	readonly unitId: string;
	readonly lessonIds: readonly string[];
}
