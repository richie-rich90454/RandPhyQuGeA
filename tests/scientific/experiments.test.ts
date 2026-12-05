import { describe, expect, it } from "vitest";
import {
	analyzeExperiment,
	EXPERIMENTS,
	EXPERIMENT_IDS,
	generateExperimentData,
	getExperiment,
	linearizeDataset,
	type ExperimentDataset,
	type ExperimentId
} from "../../src/experiments";
function dataset(id: ExperimentId, seed = `seed-${id}`, trialsPerSetting?: number): ExperimentDataset {
	const result = generateExperimentData(id, { seed, trialsPerSetting });
	if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`);
	return result.value;
}
function isMultiple(value: number, resolution: number): boolean {
	const quotient = value / resolution;
	return Number.isFinite(quotient) && Math.abs(quotient - Math.round(quotient)) < 1e-9;
}
describe("experiment registry", () => {
	it("registers every required experiment id with a complete definition", () => {
		expect(EXPERIMENT_IDS).toEqual([
			"constant-acceleration",
			"hookes-law",
			"pendulum-period",
			"friction-coefficient",
			"collision-momentum",
			"fluid-pressure"
		]);
		for (const id of EXPERIMENT_IDS) {
			const definition = getExperiment(id);
			expect(definition).not.toBeNull();
			expect(definition?.title.length).toBeGreaterThan(0);
			expect(definition?.researchQuestion.length).toBeGreaterThan(0);
			expect(definition?.hypothesis.length).toBeGreaterThan(0);
			expect(definition?.variables.length).toBeGreaterThanOrEqual(2);
			expect(definition?.procedure.length).toBeGreaterThanOrEqual(3);
			expect(definition?.apparatus.length).toBeGreaterThanOrEqual(2);
			expect(definition?.analysis.method.length).toBeGreaterThan(0);
			expect(definition?.design.settings.length).toBeGreaterThanOrEqual(5);
			expect(definition?.design.trialsPerSetting).toBeGreaterThanOrEqual(2);
		}
	});
	it("rejects empty seeds and invalid trial counts", () => {
		const empty = generateExperimentData("hookes-law", { seed: "   " });
		expect(empty.ok).toBe(false);
		if (!empty.ok) expect(empty.error.code).toBe("EXP_SEED_REQUIRED");
		const invalid = generateExperimentData("hookes-law", { seed: "abc", trialsPerSetting: 0 });
		expect(invalid.ok).toBe(false);
		if (!invalid.ok) expect(invalid.error.code).toBe("EXP_TRIALS_RANGE");
	});
});
describe("synthetic data", () => {
	it("is reproducible for a fixed seed and changes when the seed changes", () => {
		const first = dataset("hookes-law", "reproducible-seed");
		const second = dataset("hookes-law", "reproducible-seed");
		const different = dataset("hookes-law", "different-seed");
		expect(first.points).toEqual(second.points);
		expect(first.points).not.toEqual(different.points);
		expect(first.metadata.seed).toBe("reproducible-seed");
	});
	it("documents Gaussian noise, instrument resolution, and synthetic provenance", () => {
		for (const id of EXPERIMENT_IDS) {
			const data = dataset(id, `metadata-${id}`);
			expect(data.metadata.synthetic).toBe(true);
			expect(data.metadata.provenance).toBe("synthetic");
			expect(data.metadata.notice.toLowerCase()).toContain("synthetic");
			expect(data.metadata.notice.toLowerCase()).toContain("not experimental");
			expect(data.metadata.noise.distribution).toBe("gaussian");
			expect(data.metadata.noise.dependentSigma).toBeGreaterThan(0);
			expect(data.metadata.noise.independentSigma).toBeGreaterThanOrEqual(0);
			expect(data.metadata.noise.note.length).toBeGreaterThan(20);
			expect(data.metadata.resolution.independent).toBeGreaterThan(0);
			expect(data.metadata.resolution.dependent).toBeGreaterThan(0);
			expect(Object.keys(data.metadata.trueValues).length).toBeGreaterThan(0);
			for (const value of Object.values(data.metadata.trueValues)) expect(Number.isFinite(value)).toBe(true);
			expect(data.points).toHaveLength(data.metadata.trialsPerSetting * EXPERIMENTS.find((entry) => entry.id === id)!.design.settings.length);
		}
	});
	it("never produces NaN and respects instrument resolution", () => {
		for (const id of EXPERIMENT_IDS) {
			const data = dataset(id, `resolution-${id}`, 4);
			for (const point of data.points) {
				expect(Number.isFinite(point.independent)).toBe(true);
				expect(Number.isFinite(point.dependent)).toBe(true);
				expect(Number.isFinite(point.setting)).toBe(true);
				expect(isMultiple(point.independent, data.metadata.resolution.independent)).toBe(true);
				expect(isMultiple(point.dependent, data.metadata.resolution.dependent)).toBe(true);
			}
		}
	});
	it("repeats trials at each setting", () => {
		const data = dataset("pendulum-period", "repeated-trials", 4);
		const counts = new Map<number, number>();
		for (const point of data.points) counts.set(point.settingIndex, (counts.get(point.settingIndex) ?? 0) + 1);
		for (const count of counts.values()) expect(count).toBe(4);
	});
});
describe("analysis", () => {
	it("recovers the Hooke's-law slope and spring constant within uncertainty", () => {
		const data = dataset("hookes-law", "hooke-fit");
		const analysis = analyzeExperiment(data);
		expect(analysis).not.toBeNull();
		const definition = getExperiment("hookes-law")!;
		expect(Math.abs(analysis!.regression.slope - definition.design.theorySlope)).toBeLessThanOrEqual(
			3 * analysis!.regression.slopeUncertainty
		);
		expect(analysis!.derived?.label).toBe("Spring constant");
		expect(Math.abs((analysis!.derived?.value ?? 0) - 25)).toBeLessThan(0.5);
		expect(analysis!.regression.rSquared).toBeGreaterThan(0.99);
		expect(analysis!.regression.residuals).toHaveLength(data.points.length);
	});
	it("linearizes the pendulum period data and recovers g", () => {
		const data = dataset("pendulum-period", "pendulum-fit");
		const analysis = analyzeExperiment(data);
		expect(analysis).not.toBeNull();
		expect(analysis!.linearized).toBe(true);
		expect(analysis!.transformation).toBe("y → y²");
		expect(analysis!.yLabel).toContain("²");
		const linearized = linearizeDataset(data);
		expect(linearized.ys[0]).toBeCloseTo(data.points[0]!.dependent ** 2, 12);
		const definition = getExperiment("pendulum-period")!;
		expect(Math.abs(analysis!.regression.slope - definition.design.theorySlope)).toBeLessThanOrEqual(
			3 * analysis!.regression.slopeUncertainty
		);
		expect(analysis!.derived?.label).toBe("Gravitational acceleration");
		expect(Math.abs((analysis!.derived?.value ?? 0) - 9.8)).toBeLessThan(0.2);
	});
	it("linearizes constant-acceleration data and recovers the acceleration", () => {
		const data = dataset("constant-acceleration", "acceleration-fit");
		const analysis = analyzeExperiment(data);
		expect(analysis).not.toBeNull();
		expect(analysis!.linearized).toBe(true);
		expect(analysis!.xLabel).toContain("²");
		expect(analysis!.derived?.label).toBe("Acceleration");
		expect(Math.abs((analysis!.derived?.value ?? 0) - 1.8)).toBeLessThan(0.05);
	});
	it("recovers friction, momentum, and fluid slopes within uncertainty", () => {
		for (const id of ["friction-coefficient", "collision-momentum", "fluid-pressure"] as const) {
			const data = dataset(id, `slope-${id}`);
			const analysis = analyzeExperiment(data);
			expect(analysis).not.toBeNull();
			const definition = getExperiment(id)!;
			expect(Math.abs(analysis!.regression.slope - definition.design.theorySlope)).toBeLessThanOrEqual(
				3 * analysis!.regression.slopeUncertainty
			);
			expect(analysis!.percentError).not.toBeNull();
			expect(Number.isFinite(analysis!.percentError!)).toBe(true);
			expect(analysis!.outlierCount).toBeGreaterThanOrEqual(0);
			expect(analysis!.limitations.length).toBeGreaterThan(0);
			expect(analysis!.notes.length).toBeGreaterThan(0);
		}
	});
	it("reports residuals and does not remove outliers automatically", () => {
		const data = dataset("fluid-pressure", "outlier-check");
		const analysis = analyzeExperiment(data, { outlierThreshold: 1.5 });
		expect(analysis).not.toBeNull();
		expect(analysis!.outliers).toHaveLength(data.points.length);
		expect(analysis!.regression.n).toBe(data.points.length);
		expect(analysis!.outliers.every((entry) => Number.isFinite(entry.standardizedResidual))).toBe(true);
	});
});
