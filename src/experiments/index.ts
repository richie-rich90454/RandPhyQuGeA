export type {
	DerivedValue,
	ExperimentAnalysis,
	ExperimentAnalysisOptions,
	ExperimentAnalysisPlan,
	ExperimentAxis,
	ExperimentDataOptions,
	ExperimentDataset,
	ExperimentDatasetMetadata,
	ExperimentDefinition,
	ExperimentDesign,
	ExperimentId,
	ExperimentLinearization,
	ExperimentNoiseModel,
	ExperimentPoint,
	ExperimentResolution,
	ExperimentVariable,
	LinearizedExperimentData,
	OutlierFlag
} from "./types";
export { EXPERIMENTS, EXPERIMENT_IDS, getExperiment } from "./registry";
export { generateExperimentData } from "./data";
export { analyzeExperiment, linearizeDataset } from "./analysis";
