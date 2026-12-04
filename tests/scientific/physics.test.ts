import { describe, expect, it } from "vitest";
import { collision1D, collision2D } from "../../src/physics/momentum";
import { bernoulli, buoyancy, continuity, pressureAtDepth } from "../../src/physics/fluids";
import { inclineWithFriction, atwoodMachine } from "../../src/physics/dynamics";
import { projectileMotion, freeFall, solveKinematics1D, timeForDisplacement } from "../../src/physics/kinematics";
import { massSpringSHM, pendulumSHM } from "../../src/physics/oscillations";
import { angularMomentumConservation, momentOfInertia, rollingMotion } from "../../src/physics/rotation";
import { energyConservation, springPotentialEnergy, workEnergyBalance } from "../../src/physics/energy";
import { vector2 } from "../../src/physics/types";
describe("physics solvers", () => {
	it("enforces the static-friction bound on an incline", () => {
		const critical = (Math.atan(0.4) * 180) / Math.PI;
		const below = inclineWithFriction({ mass: 5, angleDeg: critical - 2, staticFriction: 0.4, kineticFriction: 0.3 });
		expect(below.valid).toBe(true);
		expect(below.result.state).toBe("static");
		expect(below.result.acceleration).toBeCloseTo(0, 12);
		expect(Math.abs(below.result.frictionForce)).toBeLessThanOrEqual(below.result.maxStaticFriction + 1e-9);
		expect(below.result.criticalAngleDeg).toBeCloseTo(critical, 9);
		const above = inclineWithFriction({ mass: 5, angleDeg: critical + 3, staticFriction: 0.4, kineticFriction: 0.3 });
		expect(above.valid).toBe(true);
		expect(above.result.state).toBe("sliding");
		expect(above.result.acceleration).toBeLessThan(0);
		expect(-above.result.acceleration).toBeGreaterThan(0);
	});
	it("rejects an incline angle above 90 degrees", () => {
		const result = inclineWithFriction({ mass: 5, angleDeg: 120, staticFriction: 0.4, kineticFriction: 0.3 });
		expect(result.valid).toBe(false);
		expect(result.findings.some((entry) => entry.code === "ANGLE_OUT_OF_RANGE")).toBe(true);
	});
	it("computes projectile range and maximum height at 45 degrees", () => {
		const result = projectileMotion({ speed: 20, angleDeg: 45, height: 0 });
		expect(result.valid).toBe(true);
		expect(result.result.range).toBeCloseTo(400 / 9.8, 6);
		expect(result.result.maxHeight).toBeCloseTo(100 / 9.8, 6);
		expect(result.result.flightTime).toBeCloseTo((2 * 20 * Math.SQRT1_2) / 9.8, 6);
		expect(result.result.impactSpeed).toBeCloseTo(20, 6);
	});
	it("solves free fall and the reverse time problem", () => {
		const fall = freeFall({ height: 45 });
		expect(fall.valid).toBe(true);
		expect(fall.result.time).toBeCloseTo(Math.sqrt(90 / 9.8), 6);
		const reverse = timeForDisplacement({ initialVelocity: 0, acceleration: 2, displacement: 16 });
		expect(reverse.valid).toBe(true);
		expect(reverse.result.time).toBeCloseTo(4, 6);
		expect(reverse.result.finalVelocity).toBeCloseTo(8, 6);
	});
	it("conserves momentum and kinetic energy in a one-dimensional elastic collision", () => {
		const result = collision1D({ mass1: 2, velocity1: 5, mass2: 2, velocity2: -3, kind: "elastic" });
		expect(result.valid).toBe(true);
		expect(result.result.finalVelocity1).toBeCloseTo(-3, 9);
		expect(result.result.finalVelocity2).toBeCloseTo(5, 9);
		expect(result.result.momentumAfter).toBeCloseTo(result.result.momentumBefore, 9);
		expect(result.result.kineticEnergyAfter).toBeCloseTo(result.result.kineticEnergyBefore, 9);
		expect(result.result.energyLost).toBeCloseTo(0, 9);
	});
	it("conserves two-dimensional momentum in a perfectly inelastic collision", () => {
		const result = collision2D({ mass1: 3, velocity1: vector2(6, 0), mass2: 4, velocity2: vector2(0, 5), kind: "perfectly-inelastic" });
		expect(result.valid).toBe(true);
		expect(result.result.momentumAfter.x).toBeCloseTo(result.result.momentumBefore.x, 9);
		expect(result.result.momentumAfter.y).toBeCloseTo(result.result.momentumBefore.y, 9);
		expect(result.result.energyLost).toBeGreaterThan(0);
		expect(result.result.speed1).toBeCloseTo(Math.hypot(18, 20) / 7, 6);
	});
	it("computes the mass-spring and pendulum periods", () => {
		const spring = massSpringSHM({ mass: 0.5, springConstant: 50, amplitude: 0.2 });
		expect(spring.valid).toBe(true);
		expect(spring.result.period).toBeCloseTo((2 * Math.PI) / 10, 9);
		expect(spring.result.maxSpeed).toBeCloseTo(2, 9);
		const pendulum = pendulumSHM({ length: 2, amplitudeDeg: 5 });
		expect(pendulum.valid).toBe(true);
		expect(pendulum.result.period).toBeCloseTo(2 * Math.PI * Math.sqrt(2 / 9.8), 9);
	});
	it("computes Atwood acceleration and tension", () => {
		const result = atwoodMachine({ mass1: 2, mass2: 4 });
		expect(result.valid).toBe(true);
		expect(result.result.acceleration).toBeCloseTo((2 * 9.8) / 6, 9);
		expect(result.result.tension).toBeCloseTo((2 * 2 * 4 * 9.8) / 6, 9);
	});
	it("applies Bernoulli's equation to a rising, narrowing pipe", () => {
		const result = bernoulli({ fluidDensity: 1000, pressure1: 200000, velocity1: 2, height1: 0, velocity2: 5, height2: 2 });
		expect(result.valid).toBe(true);
		expect(result.result.pressure2).toBeCloseTo(169900, 6);
	});
	it("computes hydrostatic pressure, continuity, and buoyancy", () => {
		const pressure = pressureAtDepth({ fluidDensity: 1000, depth: 10 });
		expect(pressure.result.gaugePressure).toBeCloseTo(98000, 6);
		expect(pressure.result.pressure).toBeCloseTo(199325, 6);
		const flow = continuity({ area1: 0.04, velocity1: 2, area2: 0.01 });
		expect(flow.result.velocity2).toBeCloseTo(8, 9);
		const floating = buoyancy({ objectMass: 700 * 0.05, objectVolume: 0.05, fluidDensity: 1000 });
		expect(floating.result.state).toBe("floating");
		expect(floating.result.fractionSubmerged).toBeCloseTo(0.7, 9);
		expect(floating.result.buoyantForce).toBeCloseTo(floating.result.weight, 9);
	});
	it("accounts for rotational energy and angular momentum", () => {
		const inertia = momentOfInertia({ shape: "disk", mass: 2, radius: 0.5 });
		expect(inertia.result.momentOfInertia).toBeCloseTo(0.25, 9);
		const rolling = rollingMotion({ shape: "disk", mass: 2, radius: 0.5, speed: 4 });
		expect(rolling.result.angularSpeed).toBeCloseTo(8, 9);
		expect(rolling.result.rotationalKineticEnergy).toBeCloseTo(8, 9);
		expect(rolling.result.translationalKineticEnergy).toBeCloseTo(16, 9);
		const spin = angularMomentumConservation({ initialInertia: 6, initialAngularVelocity: 3, finalInertia: 2 });
		expect(spin.result.finalAngularVelocity).toBeCloseTo(9, 9);
		expect(spin.result.angularMomentum).toBeCloseTo(18, 9);
	});
	it("checks energy conservation with friction and a spring", () => {
		const spring = springPotentialEnergy({ springConstant: 200, displacement: 0.3 });
		expect(spring.result.potentialEnergy).toBeCloseTo(9, 9);
		const conserved = energyConservation({ mass: 2, initialHeight: 0, finalHeight: 0, springConstant: 200, initialSpringDisplacement: 0.3, finalSpringDisplacement: 0 });
		expect(conserved.valid).toBe(true);
		expect(conserved.result.finalSpeed).toBeCloseTo(3, 9);
		const balance = workEnergyBalance({ mass: 2, initialSpeed: 3, finalSpeed: 5, initialHeight: 0, finalHeight: 2 });
		expect(balance.result.requiredNonconservativeWork).toBeCloseTo(16 + 2 * 9.8 * 2, 9);
	});
	it("reports a physically impossible reverse-time request", () => {
		const result = timeForDisplacement({ initialVelocity: 0, acceleration: 1, displacement: -5 });
		expect(result.valid).toBe(false);
		expect(result.findings.some((entry) => entry.code === "TIME_NO_REAL_ROOT")).toBe(true);
	});
});
