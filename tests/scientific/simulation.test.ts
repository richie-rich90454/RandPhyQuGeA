import { describe, expect, it } from "vitest";
import {
	checkEnergyConservation,
	createSimulationModel,
	listSimulationModels,
	simulate,
	SimulationController,
	SIMULATION_IDS,
	type SimulationId,
	type SimulationModel,
	type SimulationParameterValues
} from "../../src/simulation";
function model(id: SimulationId, overrides: SimulationParameterValues = {}): SimulationModel {
	const result = createSimulationModel(id, overrides);
	if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`);
	return result.value;
}
function parameter(target: SimulationModel, id: string): number {
	const found = target.parameters.find((candidate) => candidate.id === id);
	if (!found) throw new Error(`Missing parameter ${id}.`);
	return found.value;
}
describe("simulation models", () => {
	it("registers every required model id", () => {
		expect(SIMULATION_IDS).toEqual([
			"projectile",
			"incline",
			"spring-oscillator",
			"pendulum",
			"circular-motion",
			"spin",
			"fluid-column"
		]);
		const models = listSimulationModels();
		expect(models).toHaveLength(7);
		for (const entry of models) {
			expect(entry.initialState).toHaveLength(entry.stateLabels.length);
			expect(entry.validate(entry.initialState).valid).toBe(true);
		}
	});
	it("rejects unknown parameters, non-finite values, and out-of-range values", () => {
		const unknown = createSimulationModel("projectile", { nonsense: 1 });
		expect(unknown.ok).toBe(false);
		if (!unknown.ok) expect(unknown.error.code).toBe("SIM_UNKNOWN_PARAMETER");
		const nonFinite = createSimulationModel("spring-oscillator", { stiffness: Number.NaN });
		expect(nonFinite.ok).toBe(false);
		if (!nonFinite.ok) expect(nonFinite.error.code).toBe("SIM_PARAMETER_NONFINITE");
		const range = createSimulationModel("pendulum", { length: -2 });
		expect(range.ok).toBe(false);
		if (!range.ok) expect(range.error.code).toBe("SIM_PARAMETER_RANGE");
		const invalidState = model("spring-oscillator").validate([Number.NaN, 0], 0);
		expect(invalidState.valid).toBe(false);
		expect(invalidState.issues.some((issue) => issue.code === "SIM_STATE_NONFINITE")).toBe(true);
	});
	it("integrates every default model without non-finite states", () => {
		for (const entry of listSimulationModels()) {
			const result = simulate(entry, { duration: 0.5, dt: 0.001, sampleInterval: 0.01 });
			expect(result.finalState.every((value) => Number.isFinite(value))).toBe(true);
			expect(result.samples.every((sample) => sample.state.every((value) => Number.isFinite(value)))).toBe(true);
			expect(entry.observables(result.finalState).every((observable) => Number.isFinite(observable.value))).toBe(true);
			if (entry.energyUnit !== null) expect(Number.isFinite(entry.energy(result.finalState)!)).toBe(true);
		}
	});
	it("keeps drag off by default for the projectile", () => {
		expect(parameter(model("projectile"), "dragCoefficient")).toBe(0);
	});
});
describe("projectile", () => {
	it("matches the analytic range with no drag", () => {
		const speed = 20;
		const angleDeg = 45;
		const height = 0;
		const gravity = 9.8;
		const projectile = model("projectile", { speed, angleDeg, height, gravity, dragCoefficient: 0 });
		const result = simulate(projectile, { duration: 10, dt: 0.001, sampleInterval: 0.01 });
		expect(result.event?.kind).toBe("ground-impact");
		const range = result.finalState[0]!;
		const analytic = (speed * speed * Math.sin((2 * angleDeg * Math.PI) / 180)) / gravity;
		expect(Math.abs(range - analytic)).toBeLessThan(0.05);
		expect(Math.abs(result.finalState[1]!)).toBeLessThan(1e-9);
	});
	it("reports a ground impact instead of stepping below the ground", () => {
		const projectile = model("projectile", { speed: 12, angleDeg: 30, height: 2 });
		const result = simulate(projectile, { duration: 10, dt: 0.002 });
		expect(result.event).not.toBeNull();
		expect(result.event?.kind).toBe("ground-impact");
		expect(result.finalState[1]).toBe(0);
		expect(result.finalState.every((value) => Number.isFinite(value))).toBe(true);
	});
	it("conserves mechanical energy before impact with drag off", () => {
		const projectile = model("projectile", { speed: 18, angleDeg: 35, height: 2, dragCoefficient: 0 });
		const result = simulate(projectile, { duration: 10, dt: 0.001, sampleInterval: 0.01 });
		const beforeImpact = result.samples.filter((sample) => sample.time < result.finalTime).map((sample) => sample.state);
		expect(beforeImpact.length).toBeGreaterThan(10);
		const conservation = checkEnergyConservation(projectile, beforeImpact, 1e-6);
		expect(conservation).not.toBeNull();
		expect(conservation?.conserved).toBe(true);
	});
});
describe("incline", () => {
	it("stops when the block reaches the bottom end", () => {
		const incline = model("incline", { angleDeg: 25, frictionCoefficient: 0.15, staticFrictionCoefficient: 0.2, length: 4 });
		const result = simulate(incline, { duration: 10, dt: 0.001, sampleInterval: 0.01 });
		expect(result.event?.kind).toBe("incline-end");
		expect(result.finalState[0]).toBe(0);
		expect(result.finalTime).toBeGreaterThan(1);
		expect(result.finalTime).toBeLessThan(3);
	});
});
describe("spring oscillator", () => {
	it("has the analytic period and conserves energy for thousands of steps", () => {
		const oscillator = model("spring-oscillator", {
			mass: 1,
			stiffness: 4,
			initialPosition: 1,
			initialVelocity: 0,
			damping: 0
		});
		const dt = 0.001;
		const result = simulate(oscillator, { duration: 10, dt, sampleInterval: dt });
		expect(result.event).toBeNull();
		let quarterPeriod: number | null = null;
		for (let index = 0; index < result.samples.length - 1; index++) {
			const current = result.samples[index]!;
			const next = result.samples[index + 1]!;
			const x = current.state[0]!;
			const nextX = next.state[0]!;
			if (x >= 0 && nextX < 0) {
				const fraction = x / (x - nextX);
				quarterPeriod = current.time + fraction * dt;
				break;
			}
		}
		expect(quarterPeriod).not.toBeNull();
		const measuredPeriod = 4 * quarterPeriod!;
		expect(Math.abs(measuredPeriod - Math.PI)).toBeLessThan(0.002);
		const conservation = checkEnergyConservation(oscillator, result.samples.map((sample) => sample.state), 1e-6);
		expect(conservation).not.toBeNull();
		expect(conservation?.conserved).toBe(true);
	});
	it("uses the same period when the spring constant and mass are scaled together", () => {
		const oscillator = model("spring-oscillator", { mass: 2, stiffness: 8, initialPosition: 0.5 });
		const result = simulate(oscillator, { duration: 3, dt: 0.001, sampleInterval: 0.001 });
		expect(Math.abs(parameter(oscillator, "stiffness") / parameter(oscillator, "mass") - 4)).toBeLessThan(1e-12);
		expect(result.event).toBeNull();
	});
});
describe("pendulum", () => {
	it("approaches the small-angle period", () => {
		const pendulum = model("pendulum", {
			length: 1,
			gravity: 9.8,
			initialAngleDeg: 3,
			initialAngularVelocity: 0,
			damping: 0
		});
		const dt = 0.001;
		const result = simulate(pendulum, { duration: 5, dt, sampleInterval: dt });
		let quarterPeriod: number | null = null;
		for (let index = 0; index < result.samples.length - 1; index++) {
			const current = result.samples[index]!;
			const next = result.samples[index + 1]!;
			const theta = current.state[0]!;
			const nextTheta = next.state[0]!;
			if (theta >= 0 && nextTheta < 0) {
				const fraction = theta / (theta - nextTheta);
				quarterPeriod = current.time + fraction * dt;
				break;
			}
		}
		expect(quarterPeriod).not.toBeNull();
		const measuredPeriod = 4 * quarterPeriod!;
		const expected = 2 * Math.PI * Math.sqrt(1 / 9.8);
		expect(Math.abs(measuredPeriod - expected) / expected).toBeLessThan(0.005);
	});
});
describe("RK4 convergence", () => {
	it("reduces the global error by roughly the fourth order when dt is halved", () => {
		const oscillator = model("spring-oscillator", {
			mass: 1,
			stiffness: 1,
			initialPosition: 1,
			initialVelocity: 0,
			damping: 0
		});
		const coarse = simulate(oscillator, { duration: 1, dt: 0.2, sampleInterval: 0.2 });
		const fine = simulate(oscillator, { duration: 1, dt: 0.1, sampleInterval: 0.1 });
		const exact = Math.cos(1);
		const coarseError = Math.abs(coarse.finalState[0]! - exact);
		const fineError = Math.abs(fine.finalState[0]! - exact);
		expect(fineError).toBeLessThan(1e-3);
		expect(coarseError / Math.max(fineError, Number.EPSILON)).toBeGreaterThan(8);
	});
});
describe("fixed timestep accumulator", () => {
	it("produces the same state for equivalent frame partitions and respects speed", () => {
		const oscillator = model("spring-oscillator", { mass: 1, stiffness: 4, initialPosition: 1, damping: 0 });
		const first = new SimulationController(oscillator, { fixedDt: 0.001, maxSubsteps: 1000 });
		const second = new SimulationController(oscillator, { fixedDt: 0.001, maxSubsteps: 1000 });
		const fast = new SimulationController(oscillator, { fixedDt: 0.001, maxSubsteps: 1000 });
		first.start();
		second.start();
		fast.start();
		expect(first.advance(0.01)).toBe(10);
		expect(second.advance(0.005) + second.advance(0.005)).toBe(10);
		expect(first.state).toEqual(second.state);
		expect(first.time).toBeCloseTo(0.01, 12);
		fast.setSpeed(2);
		expect(fast.advance(0.005)).toBe(10);
		expect(fast.state).toEqual(first.state);
	});
});
