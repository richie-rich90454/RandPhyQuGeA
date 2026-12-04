import { createRng, type Rng } from "../core/rng";
import { fail, ok, type Result } from "../core/result";
import { getExperiment } from "./registry";
import type {
	ExperimentDataOptions,
	ExperimentDataset,
	ExperimentDefinition,
	ExperimentId,
	ExperimentPoint
} from "./types";
function roundToResolution(value: number, resolution: number): number {
	if (!Number.isFinite(value) || !Number.isFinite(resolution) || resolution <= 0) return Number.NaN;
	return Number((Math.round(value / resolution) * resolution).toPrecision(12));
}
function measured(value: number, sigma: number, resolution: number, rng: Rng): number {
	const noisy = sigma > 0 ? value + rng.normal(0, sigma) : value;
	return roundToResolution(noisy, resolution);
}
function trueValues(definition: ExperimentDefinition, id: ExperimentId, setting: number): { independent: number; dependent: number } {
	const values = definition.design.trueValues;
	switch (id) {
		case "constant-acceleration": {
			const acceleration = values["acceleration"] ?? 1.8;
			return { independent: setting, dependent: 0.5 * acceleration * setting ** 2 };
		}
		case "hookes-law": {
			const springConstant = values["springConstant"] ?? 25;
			return { independent: setting, dependent: setting / springConstant };
		}
		case "pendulum-period": {
			const gravity = values["gravity"] ?? 9.8;
			return { independent: setting, dependent: 2 * Math.PI * Math.sqrt(setting / gravity) };
		}
		case "friction-coefficient": {
			const coefficient = values["coefficient"] ?? 0.32;
			return { independent: setting, dependent: coefficient * setting };
		}
		case "collision-momentum": {
			const slope = values["slope"] ?? 1;
			return { independent: setting, dependent: slope * setting };
		}
		case "fluid-pressure": {
			const density = values["density"] ?? 1000;
			const gravity = values["gravity"] ?? 9.8;
			return { independent: setting, dependent: density * gravity * setting };
		}
	}
}
export function generateExperimentData(id: ExperimentId, options: ExperimentDataOptions): Result<ExperimentDataset> {
	const definition = getExperiment(id);
	if (!definition) return fail("EXP_UNKNOWN_EXPERIMENT", "generation", `Unknown experiment "${id}".`);
	const seed = options.seed.trim();
	if (seed.length === 0) return fail("EXP_SEED_REQUIRED", "validation", "A non-empty seed is required for synthetic data generation.");
	const trials = options.trialsPerSetting ?? definition.design.trialsPerSetting;
	if (!Number.isInteger(trials) || trials < 1 || trials > 20) {
		return fail("EXP_TRIALS_RANGE", "validation", "trialsPerSetting must be an integer between 1 and 20.");
	}
	const { resolution, noise } = definition.design;
	if (!(resolution.independent > 0) || !(resolution.dependent > 0)) {
		return fail("EXP_RESOLUTION_INVALID", "validation", "Instrument resolutions must be positive.");
	}
	const rng = createRng(seed, id);
	const points: ExperimentPoint[] = [];
	for (let settingIndex = 0; settingIndex < definition.design.settings.length; settingIndex++) {
		const setting = definition.design.settings[settingIndex]!;
		const truth = trueValues(definition, id, setting);
		for (let trial = 1; trial <= trials; trial++) {
			const independent = measured(truth.independent, noise.independentSigma, resolution.independent, rng);
			const dependent = measured(truth.dependent, noise.dependentSigma, resolution.dependent, rng);
			if (!Number.isFinite(independent) || !Number.isFinite(dependent)) {
				return fail("EXP_GENERATION_NONFINITE", "generation", "The synthetic data generator produced a non-finite value.");
			}
			points.push({ settingIndex, trial, setting, independent, dependent });
		}
	}
	const independentVariable = definition.variables.find((entry) => entry.role === "independent");
	const dependentVariable = definition.variables.find((entry) => entry.role === "dependent");
	if (!independentVariable || !dependentVariable) {
		return fail("EXP_VARIABLES_INVALID", "generation", "The experiment definition is missing an independent or dependent variable.");
	}
	return ok({
		experimentId: id,
		title: definition.title,
		x: { id: independentVariable.id, label: independentVariable.name, unit: independentVariable.unit },
		y: { id: dependentVariable.id, label: dependentVariable.name, unit: dependentVariable.unit },
		points,
		metadata: {
			synthetic: true,
			provenance: "synthetic",
			notice: "Synthetic data generated from the ideal model. These values are not experimental measurements.",
			seed,
			model: definition.design.model,
			trialsPerSetting: trials,
			noise,
			resolution,
			trueValues: definition.design.trueValues,
			limitations: definition.design.limitations
		}
	});
}
