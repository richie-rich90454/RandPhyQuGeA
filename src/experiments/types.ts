import type { RegressionResult } from "../math/numerical";
export type ExperimentId =
	| "constant-acceleration"
	| "hookes-law"
	| "pendulum-period"
	| "friction-coefficient"
	| "collision-momentum"
	| "fluid-pressure";
export interface ExperimentVariable {
	readonly id: string;
	readonly name: string;
	readonly symbol: string;
	readonly role: "independent" | "dependent" | "controlled";
	readonly unit: string;
	readonly description: string;
}
export interface ExperimentNoiseModel {
	readonly distribution: "gaussian";
	readonly independentSigma: number;
	readonly dependentSigma: number;
	readonly note: string;
}
export interface ExperimentResolution {
	readonly independent: number;
	readonly dependent: number;
}
export interface ExperimentDesign {
	readonly settings: readonly number[];
	readonly settingLabel: string;
	readonly settingUnit: string;
	readonly trialsPerSetting: number;
	readonly resolution: ExperimentResolution;
	readonly noise: ExperimentNoiseModel;
	readonly trueValues: Readonly<Record<string, number>>;
	readonly theorySlope: number;
	readonly slopeUnit: string;
	readonly model: string;
	readonly limitations: readonly string[];
}
export interface ExperimentLinearization {
	readonly x: string;
	readonly y: string;
	readonly note: string;
}
export interface ExperimentAnalysisPlan {
	readonly method: string;
	readonly expectedRelation: string;
	readonly slopeMeaning: string;
	readonly linearization: ExperimentLinearization | null;
}
export interface ExperimentDefinition {
	readonly id: ExperimentId;
	readonly title: string;
	readonly researchQuestion: string;
	readonly hypothesis: string;
	readonly variables: readonly ExperimentVariable[];
	readonly procedure: readonly string[];
	readonly apparatus: readonly string[];
	readonly analysis: ExperimentAnalysisPlan;
	readonly design: ExperimentDesign;
}
export interface ExperimentPoint {
	readonly settingIndex: number;
	readonly trial: number;
	readonly setting: number;
	readonly independent: number;
	readonly dependent: number;
}
export interface ExperimentDatasetMetadata {
	readonly synthetic: true;
	readonly provenance: "synthetic";
	readonly notice: string;
	readonly seed: string;
	readonly model: string;
	readonly trialsPerSetting: number;
	readonly noise: ExperimentNoiseModel;
	readonly resolution: ExperimentResolution;
	readonly trueValues: Readonly<Record<string, number>>;
	readonly limitations: readonly string[];
}
export interface ExperimentAxis {
	readonly id: string;
	readonly label: string;
	readonly unit: string;
}
export interface ExperimentDataset {
	readonly experimentId: ExperimentId;
	readonly title: string;
	readonly x: ExperimentAxis;
	readonly y: ExperimentAxis;
	readonly points: readonly ExperimentPoint[];
	readonly metadata: ExperimentDatasetMetadata;
}
export interface ExperimentDataOptions {
	readonly seed: string;
	readonly trialsPerSetting?: number;
}
export interface LinearizedExperimentData {
	readonly xs: readonly number[];
	readonly ys: readonly number[];
	readonly xLabel: string;
	readonly yLabel: string;
	readonly xUnit: string;
	readonly yUnit: string;
	readonly transformation: string;
}
export interface ExperimentAnalysisOptions {
	readonly outlierThreshold?: number;
}
export interface OutlierFlag {
	readonly index: number;
	readonly x: number;
	readonly y: number;
	readonly residual: number;
	readonly standardizedResidual: number;
	readonly outlier: boolean;
}
export interface DerivedValue {
	readonly label: string;
	readonly value: number;
	readonly unit: string;
	readonly uncertainty: number | null;
}
export interface ExperimentAnalysis {
	readonly experimentId: ExperimentId;
	readonly regression: RegressionResult;
	readonly linearized: boolean;
	readonly transformation: string;
	readonly xLabel: string;
	readonly yLabel: string;
	readonly xUnit: string;
	readonly yUnit: string;
	readonly percentError: number | null;
	readonly outliers: readonly OutlierFlag[];
	readonly outlierCount: number;
	readonly derived: DerivedValue | null;
	readonly limitations: readonly string[];
	readonly notes: readonly string[];
}
