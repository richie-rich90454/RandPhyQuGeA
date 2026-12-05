import { linearRegression } from "../math/numerical";
import { getExperiment } from "./registry";
import type {
	DerivedValue,
	ExperimentAnalysis,
	ExperimentAnalysisOptions,
	ExperimentDataset,
	ExperimentDefinition,
	LinearizedExperimentData,
	OutlierFlag
} from "./types";
export function linearizeDataset(dataset: ExperimentDataset): LinearizedExperimentData {
	const xs = dataset.points.map((point) => point.independent);
	const ys = dataset.points.map((point) => point.dependent);
	if (dataset.experimentId === "constant-acceleration") {
		return {
			xs: xs.map((value) => value ** 2),
			ys,
			xLabel: `${dataset.x.label}²`,
			yLabel: dataset.y.label,
			xUnit: `${dataset.x.unit}²`,
			yUnit: dataset.y.unit,
			transformation: "x → x²"
		};
	}
	if (dataset.experimentId === "pendulum-period") {
		return {
			xs,
			ys: ys.map((value) => value ** 2),
			xLabel: dataset.x.label,
			yLabel: `${dataset.y.label}²`,
			xUnit: dataset.x.unit,
			yUnit: `${dataset.y.unit}²`,
			transformation: "y → y²"
		};
	}
	return {
		xs,
		ys,
		xLabel: dataset.x.label,
		yLabel: dataset.y.label,
		xUnit: dataset.x.unit,
		yUnit: dataset.y.unit,
		transformation: "none"
	};
}
function deriveValue(
	dataset: ExperimentDataset,
	definition: ExperimentDefinition,
	slope: number,
	slopeUncertainty: number
): DerivedValue | null {
	if (!Number.isFinite(slope) || !Number.isFinite(slopeUncertainty)) return null;
	switch (dataset.experimentId) {
		case "constant-acceleration":
			return { label: "Acceleration", value: 2 * slope, unit: "m/s²", uncertainty: 2 * slopeUncertainty };
		case "hookes-law":
			if (slope === 0) return null;
			return {
				label: "Spring constant",
				value: 1 / slope,
				unit: "N/m",
				uncertainty: slopeUncertainty / (slope * slope)
			};
		case "pendulum-period":
			if (slope === 0) return null;
			return {
				label: "Gravitational acceleration",
				value: (4 * Math.PI ** 2) / slope,
				unit: "m/s²",
				uncertainty: ((4 * Math.PI ** 2) * slopeUncertainty) / (slope * slope)
			};
		case "friction-coefficient":
			return { label: "Coefficient of kinetic friction", value: slope, unit: "dimensionless", uncertainty: slopeUncertainty };
		case "collision-momentum":
			return { label: "Momentum transfer ratio", value: slope, unit: "dimensionless", uncertainty: slopeUncertainty };
		case "fluid-pressure": {
			const gravity = definition.design.trueValues["gravity"] ?? 9.8;
			if (!Number.isFinite(gravity) || gravity === 0) return null;
			return {
				label: "Fluid density",
				value: slope / gravity,
				unit: "kg/m³",
				uncertainty: slopeUncertainty / Math.abs(gravity)
			};
		}
	}
}
export function analyzeExperiment(dataset: ExperimentDataset, options: ExperimentAnalysisOptions = {}): ExperimentAnalysis | null {
	const definition = getExperiment(dataset.experimentId);
	if (!definition) return null;
	if (dataset.points.length < 2) return null;
	const linearized = linearizeDataset(dataset);
	if (!linearized.xs.every((value) => Number.isFinite(value)) || !linearized.ys.every((value) => Number.isFinite(value))) return null;
	const regression = linearRegression(linearized.xs, linearized.ys);
	if (!regression || !Number.isFinite(regression.slope) || !Number.isFinite(regression.intercept)) return null;
	const threshold = options.outlierThreshold ?? 2.5;
	if (!Number.isFinite(threshold) || threshold <= 0) return null;
	const degreesOfFreedom = Math.max(1, regression.n - 2);
	const residualScale = Math.sqrt(
		regression.residuals.reduce((total, residual) => total + residual * residual, 0) / degreesOfFreedom
	);
	const outliers: OutlierFlag[] = regression.residuals.map((residual, index) => {
		const standardizedResidual = residualScale > 0 ? residual / residualScale : 0;
		return {
			index,
			x: linearized.xs[index]!,
			y: linearized.ys[index]!,
			residual,
			standardizedResidual,
			outlier: Math.abs(standardizedResidual) > threshold
		};
	});
	const outlierCount = outliers.filter((entry) => entry.outlier).length;
	const theory = definition.design.theorySlope;
	const percentError =
		Number.isFinite(theory) && theory !== 0 ? (Math.abs(regression.slope - theory) / Math.abs(theory)) * 100 : null;
	const derived = deriveValue(dataset, definition, regression.slope, regression.slopeUncertainty);
	const limitations = [
		...definition.design.limitations,
		`Gaussian dependent-variable noise is σ = ${dataset.metadata.noise.dependentSigma} ${dataset.y.unit}; instrument resolutions are ${dataset.metadata.resolution.independent} ${dataset.x.unit} and ${dataset.metadata.resolution.dependent} ${dataset.y.unit}.`,
		"Ordinary least squares assumes independent, identically distributed Gaussian residuals and negligible uncertainty in the independent variable.",
		`Outliers are flagged at |standardized residual| > ${threshold}; no points are removed automatically.`
	];
	const notes = [
		`Fit of ${regression.n} points: slope = ${regression.slope.toPrecision(5)} ± ${regression.slopeUncertainty.toPrecision(3)} ${definition.design.slopeUnit}, intercept = ${regression.intercept.toPrecision(5)}, R² = ${regression.rSquared.toFixed(5)}.`,
		linearized.transformation === "none"
			? "No linearization transformation was applied."
			: `Linearization applied: ${linearized.transformation}.`,
		outlierCount === 0 ? "No points exceeded the outlier threshold." : `${outlierCount} point(s) exceeded the outlier threshold.`
	];
	return {
		experimentId: dataset.experimentId,
		regression,
		linearized: linearized.transformation !== "none",
		transformation: linearized.transformation,
		xLabel: linearized.xLabel,
		yLabel: linearized.yLabel,
		xUnit: linearized.xUnit,
		yUnit: linearized.yUnit,
		percentError,
		outliers,
		outlierCount,
		derived,
		limitations,
		notes
	};
}
