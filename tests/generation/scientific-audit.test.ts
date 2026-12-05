import { describe, expect, it } from "vitest";
import { formatNumber } from "../../src/core/rational";
import { allFamilies, generateQuestion, validateQuestion } from "../../src/generation/api";
import type { FreeResponsePart, GeneratedQuestion, QuestionFamily } from "../../src/generation/types";
import { checkEquivalence } from "../../src/math/equivalence";
import { evaluate } from "../../src/math/evaluate";
import { parseMath } from "../../src/math/parse";
import { parseUnit } from "../../src/units/parse";
const G = 9.8;
const SEEDS = Array.from({ length: 40 }, (_, index) => `scientific-audit-${index}`);
const DIFFICULTIES = [0.2, 0.5, 0.8] as const;
interface Case {
	readonly family: QuestionFamily;
	readonly seed: string;
	readonly difficulty: number;
	readonly question: GeneratedQuestion;
}
const sweep: Case[] = [];
for (const family of allFamilies()) {
	for (const difficulty of DIFFICULTIES) {
		for (const seed of SEEDS) {
			sweep.push({ family, seed, difficulty, question: generateQuestion({ familyId: family.id, seed, difficulty }) });
		}
	}
}
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
function has(question: GeneratedQuestion, key: string): boolean {
	return Object.prototype.hasOwnProperty.call(question.provenance.parameters, key);
}
function param(question: GeneratedQuestion, key: string): number {
	const value = question.provenance.parameters[key];
	if (typeof value !== "number") throw new Error(`${question.id} has no numeric parameter "${key}".`);
	return value;
}
function expectRelative(actual: number, expected: number, label: string, tolerance = 1e-9): void {
	const scale = Math.max(1, Math.abs(actual), Math.abs(expected));
	expect(Math.abs(actual - expected), label).toBeLessThanOrEqual(tolerance * scale);
}
function expectFormula(actual: string, expected: string, scope: Readonly<Record<string, number>>, expectedValue: number, label: string): void {
	const actualParsed = parseMath(actual);
	const expectedParsed = parseMath(expected);
	expect(actualParsed.ok, `${label} actual expression parses`).toBe(true);
	expect(expectedParsed.ok, `${label} expected expression parses`).toBe(true);
	if (!actualParsed.ok || !expectedParsed.ok) return;
	expect(checkEquivalence(actualParsed.value, expectedParsed.value).status, `${label} is equivalent to ${expected}`).toBe("equivalent");
	const actualValue = evaluate(actualParsed.value, scope);
	expect(actualValue.ok, `${label} evaluates`).toBe(true);
	if (actualValue.ok) expectRelative(actualValue.value, expectedValue, `${label} sample value`);
}
function expectedNumeric(question: GeneratedQuestion): { readonly value: number; readonly unit: string } {
	const p = question.provenance.parameters;
	switch (question.familyId) {
		case "ap1.u1.constant-acceleration": {
			if (has(question, "height")) {
				const h = param(question, "height");
				const v0 = param(question, "initialVelocity");
				const t = (-v0 + Math.sqrt(v0 * v0 + 2 * G * h)) / G;
				return question.answer.type === "numeric" && question.answer.unit === "s" ? { value: t, unit: "s" } : { value: Math.abs(v0 + G * t), unit: "m/s" };
			}
			if (question.answer.type === "numeric" && question.answer.unit === "m/s^2") {
				return { value: (param(question, "finalVelocity") - param(question, "initialVelocity")) / param(question, "time"), unit: "m/s^2" };
			}
			if (question.answer.type === "numeric" && question.answer.unit === "m/s") {
				return { value: param(question, "initialVelocity") + param(question, "acceleration") * param(question, "time"), unit: "m/s" };
			}
			return { value: param(question, "initialVelocity") * param(question, "time") + 0.5 * param(question, "acceleration") * param(question, "time") ** 2, unit: "m" };
		}
		case "ap1.u1.projectile-motion": {
			const speed = param(question, "speed");
			const angle = param(question, "angleDeg");
			const height = param(question, "height");
			const radians = (angle * Math.PI) / 180;
			const vx = speed * Math.cos(radians);
			const vy = speed * Math.sin(radians);
			const flightTime = (vy + Math.sqrt(vy * vy + 2 * G * height)) / G;
			const values = [vx * flightTime, flightTime, height + (vy * vy) / (2 * G), Math.hypot(vx, vy - G * flightTime)];
			const units = ["m", "s", "m", "m/s"];
			const index = param(question, "unknown");
			return { value: values[index]!, unit: units[index]! };
		}
		case "ap1.u2.incline-friction": {
			const angle = has(question, "angleDeg") ? (param(question, "angleDeg") * Math.PI) / 180 : 0;
			if (has(question, "criticalAngle")) return { value: (Math.atan(param(question, "staticFriction")) * 180) / Math.PI, unit: "deg" };
			if (has(question, "staticFrictionForce")) return { value: param(question, "mass") * G * Math.sin(angle), unit: "N" };
			return { value: G * (Math.sin(angle) - param(question, "kineticFriction") * Math.cos(angle)), unit: "m/s^2" };
		}
		case "ap1.u2.atwood-connected": {
			if (has(question, "lightMass")) {
				const light = param(question, "lightMass");
				const heavy = param(question, "heavyMass");
				const acceleration = ((heavy - light) * G) / (light + heavy);
				const tension = (2 * light * heavy * G) / (light + heavy);
				return question.answer.type === "numeric" && question.answer.unit === "N" ? { value: tension, unit: "N" } : { value: acceleration, unit: "m/s^2" };
			}
			const acceleration = param(question, "appliedForce") / (param(question, "mass1") + param(question, "mass2"));
			const contact = param(question, "mass2") * acceleration;
			return question.answer.type === "numeric" && question.answer.unit === "N" ? { value: contact, unit: "N" } : { value: acceleration, unit: "m/s^2" };
		}
		case "ap1.u3.work-energy": {
			if (has(question, "friction")) {
				const frictionWork = -param(question, "friction") * param(question, "mass") * G * param(question, "distance");
				return { value: Math.sqrt(param(question, "initialSpeed") ** 2 + (2 * frictionWork) / param(question, "mass")), unit: "m/s" };
			}
			if (has(question, "force")) {
				return { value: param(question, "force") * param(question, "distance") * Math.cos((param(question, "angleDeg") * Math.PI) / 180), unit: "J" };
			}
			return { value: 0.5 * param(question, "mass") * (param(question, "finalSpeed") ** 2 - param(question, "initialSpeed") ** 2) + param(question, "mass") * G * (param(question, "finalHeight") - param(question, "initialHeight")), unit: "J" };
		}
		case "ap1.u3.power": {
			if (has(question, "mass")) return { value: (param(question, "mass") * G * param(question, "height")) / param(question, "time"), unit: "W" };
			if (has(question, "work")) return { value: param(question, "work") / param(question, "time"), unit: "W" };
			return { value: param(question, "force") * param(question, "speed") * Math.cos((param(question, "angleDeg") * Math.PI) / 180), unit: "W" };
		}
		case "ap1.u4.elastic-collision": {
			if (has(question, "mass")) return { value: param(question, "speed"), unit: "m/s" };
			const m1 = param(question, "mass1");
			const m2 = param(question, "mass2");
			if (has(question, "speed")) return { value: (2 * m1 * param(question, "speed")) / (m1 + m2), unit: "m/s" };
			return { value: ((m1 - m2) * param(question, "velocity1") + 2 * m2 * param(question, "velocity2")) / (m1 + m2), unit: "m/s" };
		}
		case "ap1.u4.inelastic-collision-2d": {
			const m1 = param(question, "mass1");
			const m2 = param(question, "mass2");
			const vx = (m1 * param(question, "speed1")) / (m1 + m2);
			const vy = (m2 * param(question, "speed2")) / (m1 + m2);
			const speed = Math.hypot(vx, vy);
			const direction = (Math.atan2(vy, vx) * 180) / Math.PI;
			const energyLost = 0.5 * m1 * param(question, "speed1") ** 2 + 0.5 * m2 * param(question, "speed2") ** 2 - 0.5 * (m1 + m2) * (vx * vx + vy * vy);
			if (question.answer.type === "numeric" && question.answer.unit === "deg") return { value: direction, unit: "deg" };
			if (question.answer.type === "numeric" && question.answer.unit === "J") return { value: energyLost, unit: "J" };
			return { value: speed, unit: "m/s" };
		}
		case "ap1.u4.impulse": {
			if (has(question, "force")) return { value: param(question, "force") * param(question, "time"), unit: "N*s" };
			return { value: param(question, "mass") * (param(question, "finalVelocity") - param(question, "initialVelocity")), unit: "N*s" };
		}
		case "ap1.u5.torque-equilibrium": {
			if (has(question, "force")) return { value: param(question, "force") * param(question, "radius") * Math.sin((param(question, "angleDeg") * Math.PI) / 180), unit: "N*m" };
			if (question.answer.type === "numeric" && question.answer.unit === "m") return { value: (param(question, "mass1") * param(question, "distance1")) / param(question, "mass2"), unit: "m" };
			return { value: (param(question, "mass1") * param(question, "distance1")) / param(question, "distance2"), unit: "kg" };
		}
		case "ap1.u5.rolling-energy": {
			const shape = question.provenance.parameters.shape;
			const ratio = shape === "disk" ? 0.5 : shape === "solid-sphere" ? 0.4 : 1;
			if (question.answer.type === "numeric" && question.answer.unit === "J") return { value: 0.5 * param(question, "mass") * param(question, "speed") ** 2 * (1 + ratio), unit: "J" };
			if (question.answer.type === "numeric" && question.answer.unit === "m/s") return { value: Math.sqrt((2 * G * param(question, "height")) / (1 + ratio)), unit: "m/s" };
			return { value: param(question, "speed") / param(question, "radius"), unit: "rad/s" };
		}
		case "ap1.u6.angular-momentum": {
			const initialInertia = param(question, "initialInertia");
			const initialOmega = param(question, "initialOmega");
			const finalInertia = has(question, "finalInertia") ? param(question, "finalInertia") : initialInertia;
			if (has(question, "energyChange")) return { value: 0.5 * initialInertia * initialOmega ** 2 * (initialInertia / finalInertia - 1), unit: "J" };
			if (question.answer.type === "numeric" && question.answer.unit === "rad/s") return { value: (initialInertia * initialOmega) / finalInertia, unit: "rad/s" };
			return { value: initialInertia * initialOmega, unit: "kg*m^2/s" };
		}
		case "ap1.u7.mass-spring-shm": {
			const omega = Math.sqrt(param(question, "springConstant") / param(question, "mass"));
			if (question.answer.type === "numeric" && question.answer.unit === "s") return { value: (2 * Math.PI) / omega, unit: "s" };
			if (question.answer.type === "numeric" && question.answer.unit === "Hz") return { value: omega / (2 * Math.PI), unit: "Hz" };
			if (question.answer.type === "numeric" && question.answer.unit === "m/s") return { value: param(question, "amplitude") * omega, unit: "m/s" };
			return { value: 0.5 * param(question, "springConstant") * param(question, "amplitude") ** 2, unit: "J" };
		}
		case "ap1.u8.pressure-depth": {
			const gauge = param(question, "fluidDensity") * G * param(question, "depth");
			if (has(question, "force")) return { value: gauge * param(question, "area"), unit: "N" };
			if (has(question, "gaugePressure")) return { value: gauge, unit: "Pa" };
			return { value: 101325 + gauge, unit: "Pa" };
		}
		case "ap1.u8.buoyancy": {
			if (has(question, "fractionSubmerged")) return { value: param(question, "objectVolume") * (param(question, "objectDensity") / param(question, "fluidDensity")), unit: "m^3" };
			const buoyantForce = param(question, "fluidDensity") * param(question, "objectVolume") * G;
			if (has(question, "buoyantForce")) return { value: buoyantForce, unit: "N" };
			return { value: param(question, "objectMass") * G - buoyantForce, unit: "N" };
		}
		case "ap1.u8.bernoulli-continuity": {
			if (has(question, "area1")) return { value: (param(question, "area1") * param(question, "velocity1")) / param(question, "area2"), unit: "m/s" };
			if (has(question, "pressure1")) return { value: param(question, "pressure1") + 0.5 * param(question, "fluidDensity") * (param(question, "velocity1") ** 2 - param(question, "velocity2") ** 2) + param(question, "fluidDensity") * G * (param(question, "height1") - param(question, "height2")), unit: "Pa" };
			if (has(question, "height")) return { value: Math.sqrt(2 * G * param(question, "height")), unit: "m/s" };
			return { value: param(question, "area") * param(question, "velocity"), unit: "m^3/s" };
		}
		case "ap1.u2.center-of-mass": {
			if (has(question, "x1")) return { value: (param(question, "mass1") * param(question, "x1") + param(question, "mass2") * param(question, "x2")) / (param(question, "mass1") + param(question, "mass2")), unit: "m" };
			if (has(question, "velocity1")) return { value: (param(question, "mass1") * param(question, "velocity1") + param(question, "mass2") * param(question, "velocity2")) / (param(question, "mass1") + param(question, "mass2")), unit: "m/s" };
			return { value: (param(question, "middle") * 0.5 + param(question, "right")) / (param(question, "left") + param(question, "middle") + param(question, "right")), unit: "m" };
		}
		case "ap1.u2.gravitational-force": {
			const Gconst = 6.67e-11;
			const earthMass = 5.97e24;
			if (has(question, "satelliteMass")) return { value: (Gconst * earthMass * param(question, "satelliteMass")) / param(question, "radius") ** 2, unit: "N" };
			if (has(question, "field")) return { value: (Gconst * earthMass) / param(question, "radius") ** 2, unit: "m/s^2" };
			return { value: (Gconst * earthMass * 7.35e22) / 3.84e8 ** 2, unit: "N" };
		}
		case "ap1.u2.spring-force": {
			if (question.answer.type === "numeric" && question.answer.unit === "N") return { value: param(question, "springConstant") * param(question, "displacement"), unit: "N" };
			if (question.answer.type === "numeric" && question.answer.unit === "N/m") return { value: param(question, "force") / param(question, "displacement"), unit: "N/m" };
			return { value: (param(question, "mass") * G) / param(question, "springConstant"), unit: "m" };
		}
		case "ap1.u3.kinetic-energy": {
			if (question.answer.type === "numeric" && question.answer.unit === "J" && has(question, "massA")) return { value: param(question, "momentum") ** 2 / (2 * param(question, "massB")), unit: "J" };
			if (question.answer.type === "numeric" && question.answer.unit === "J") return { value: 0.5 * param(question, "mass") * param(question, "speed") ** 2, unit: "J" };
			return { value: Math.sqrt((2 * param(question, "kineticEnergy")) / param(question, "mass")), unit: "m/s" };
		}
		case "ap1.u4.momentum-definition": {
			if (question.answer.type === "numeric" && question.answer.unit === "kg*m/s" && has(question, "mass1")) return { value: param(question, "mass1") * param(question, "velocity1") + param(question, "mass2") * param(question, "velocity2"), unit: "kg*m/s" };
			if (question.answer.type === "numeric" && question.answer.unit === "kg*m/s") return { value: param(question, "mass") * param(question, "velocity"), unit: "kg*m/s" };
			return { value: param(question, "momentum") / param(question, "mass"), unit: "m/s" };
		}
		case "ap1.u5.rotational-kinematics": {
			const initial = param(question, "initialAngularVelocity");
			const alpha = param(question, "angularAcceleration");
			const time = param(question, "time");
			if (has(question, "finalAngularVelocity")) return { value: initial + alpha * time, unit: "rad/s" };
			if (has(question, "angularDisplacement")) return { value: initial * time + 0.5 * alpha * time ** 2, unit: "rad" };
			return { value: initial + 0.5 * alpha * time, unit: "rad/s" };
		}
		case "ap1.u5.rotational-inertia": {
			if (has(question, "length")) return { value: (param(question, "mass") * param(question, "length") ** 2) / 12, unit: "kg*m^2" };
			if (question.prompt.startsWith("Two small objects")) return { value: 2 * param(question, "mass") * param(question, "radius") ** 2, unit: "kg*m^2" };
			return { value: 0.5 * param(question, "mass") * param(question, "radius") ** 2, unit: "kg*m^2" };
		}
		case "ap1.u5.rotational-second-law": {
			if (question.answer.type === "numeric" && question.answer.unit === "N*m") return { value: param(question, "netTorque"), unit: "N*m" };
			if (question.answer.type === "numeric" && question.answer.unit === "N") return { value: (param(question, "inertia") * param(question, "angularAcceleration")) / param(question, "radius"), unit: "N" };
			return { value: param(question, "netTorque") / param(question, "inertia"), unit: "rad/s^2" };
		}
		case "ap1.u6.torque-work": {
			if (question.answer.type === "numeric" && question.answer.unit === "J") return { value: param(question, "netTorque") * param(question, "angularDisplacement"), unit: "J" };
			if (question.answer.type === "numeric" && question.answer.unit === "W") return { value: param(question, "netTorque") * param(question, "angularVelocity"), unit: "W" };
			return { value: Math.sqrt((2 * param(question, "netTorque") * param(question, "angularDisplacement")) / param(question, "inertia")), unit: "rad/s" };
		}
		case "ap1.u6.rotational-kinetic-energy": {
			if (has(question, "mass")) return { value: 0.25 * param(question, "mass") * param(question, "speed") ** 2, unit: "J" };
			if (question.answer.type === "numeric" && question.answer.unit === "J") return { value: 0.5 * param(question, "inertia") * param(question, "angularVelocity") ** 2, unit: "J" };
			return { value: Math.sqrt((2 * param(question, "energy")) / param(question, "inertia")), unit: "rad/s" };
		}
		default:
			throw new Error(`No independent numeric recomputation for ${question.familyId}. ${JSON.stringify(p)}`);
	}
}
function expectedChoiceContents(question: GeneratedQuestion): readonly string[] {
	switch (question.familyId) {
		case "ap1.u1.relative-velocity": {
			if (has(question, "speedA")) return [`${fmt(param(question, "speedA") - param(question, "speedB"))} m/s east`];
			if (has(question, "airspeed")) return [`${fmt(Math.hypot(param(question, "airspeed"), param(question, "wind")))} m/s`];
			if (has(question, "boatSpeed")) return [`${fmt(Math.hypot(param(question, "boatSpeed"), param(question, "currentSpeed")))} m/s`];
			return [`${fmt(param(question, "eastSpeed") + param(question, "westSpeed"))} m/s east`];
		}
		case "ap1.u2.newtons-third-law": {
			const variant = question.provenance.parameters.variant;
			if (variant === "book-table") return ["The book pushes down on the table."];
			if (variant === "rocket") return ["The rocket pushes exhaust gases backward."];
			return ["The force cart B exerts on cart A."];
		}
		case "ap1.u7.pendulum": {
			if (has(question, "length")) return [`${fmt(2 * Math.PI * Math.sqrt(param(question, "length") / G))} s`];
			const variant = question.provenance.parameters.variant;
			if (variant === "quadruple-period") return ["Quadruple the pendulum length."];
			if (variant === "amplitude-independence") return ["The period is unchanged."];
			return ["The period is longer because the gravitational acceleration is smaller."];
		}
		case "ap1.u1.scalar-vector-multi-select": {
			if (has(question, "magnitude")) return [`The x-component is ${fmt(param(question, "magnitude"))} cos ${fmt(param(question, "angle"))}° N.`, "The y-component is positive."];
			if (has(question, "speed")) return ["The x-component of the velocity is positive.", "The y-component of the velocity is negative."];
			return [`The resultant force has magnitude ${fmt(param(question, "eastForce") - param(question, "westForce"))} N.`, "The resultant force points east."];
		}
		case "ap1.u2.equilibrium-multi-select": {
			if (has(question, "appliedForce")) return ["The net force on the crate is zero.", `The kinetic friction force has magnitude ${fmt(param(question, "appliedForce"))} N.`];
			if (has(question, "mass")) return ["The net force on the book is zero.", `The normal force on the book is ${fmt(param(question, "mass") * G)} N upward.`];
			return ["The net horizontal force on the block is zero.", "No horizontal force is needed to maintain the block's constant velocity."];
		}
		case "ap1.u7.shm-graph-multi-select": {
			if (question.prompt.includes("At t = 0")) return ["The velocity is zero at this instant.", "The acceleration points in the negative x direction."];
			if (question.prompt.includes("passes through the equilibrium position")) return ["The acceleration is zero at this instant.", "The speed is maximum at this instant."];
			return ["The acceleration points toward the equilibrium position.", "The speed is increasing as the mass moves toward equilibrium."];
		}
		default:
			throw new Error(`No independent choice recomputation for ${question.familyId}.`);
	}
}
function expectedSymbolic(question: GeneratedQuestion): { readonly expression: string; readonly variables: readonly string[]; readonly scope: Readonly<Record<string, number>>; readonly value: number } {
	const variant = param(question, "variant");
	switch (question.familyId) {
		case "ap1.u2.circular-motion-symbolic":
			if (variant === 0) return { expression: "v^2/r", variables: ["v", "r"], scope: { v: 10, r: 2 }, value: 50 };
			if (variant === 1) return { expression: "m*v^2/r", variables: ["m", "v", "r"], scope: { m: 3, v: 10, r: 2 }, value: 150 };
			if (variant === 2) return { expression: "2*pi*r/T", variables: ["r", "T"], scope: { r: 2, T: 4 }, value: Math.PI };
			return { expression: "4*pi^2*r/T^2", variables: ["r", "T"], scope: { r: 2, T: 4 }, value: Math.PI ** 2 / 2 };
		case "ap1.u3.spring-energy-symbolic":
			if (variant === 0) return { expression: "(1/2)*k*x^2", variables: ["k", "x"], scope: { k: 200, x: 0.3 }, value: 9 };
			if (variant === 1) return { expression: "sqrt(k*x^2/m)", variables: ["k", "x", "m"], scope: { k: 200, x: 0.3, m: 2 }, value: 3 };
			if (variant === 2) return { expression: "(1/2)*k*A^2", variables: ["k", "A"], scope: { k: 200, A: 0.3 }, value: 9 };
			return { expression: "A*sqrt(k/m)", variables: ["A", "k", "m"], scope: { A: 0.3, k: 200, m: 2 }, value: 3 };
		default:
			throw new Error(`No independent symbolic recomputation for ${question.familyId}.`);
	}
}
function expectedFreeResponsePart(question: GeneratedQuestion, part: FreeResponsePart): { readonly kind: "numeric"; readonly value: number; readonly unit: string } | { readonly kind: "symbolic"; readonly expression: string; readonly variables: readonly string[]; readonly scope: Readonly<Record<string, number>>; readonly value: number } {
	switch (question.familyId) {
		case "ap1.u1.kinematics-free-response": {
			const initial = param(question, "initialVelocity");
			const acceleration = param(question, "acceleration");
			const firstTime = param(question, "accelerationTime");
			const cruiseTime = param(question, "cruiseTime");
			const braking = param(question, "brakingMagnitude");
			const cruiseSpeed = initial + acceleration * firstTime;
			const firstDisplacement = initial * firstTime + 0.5 * acceleration * firstTime ** 2;
			const stoppingTime = cruiseSpeed / braking;
			if (part.id === "a") return { kind: "numeric", value: acceleration, unit: "m/s^2" };
			if (part.id === "b") return { kind: "symbolic", expression: "v0*t+(1/2)*a*t^2", variables: ["v0", "a", "t"], scope: { v0: 2, a: 1.5, t: 2 }, value: 7 };
			if (part.id === "c") return { kind: "numeric", value: firstDisplacement + cruiseSpeed * cruiseTime, unit: "m" };
			return { kind: "numeric", value: stoppingTime, unit: "s" };
		}
		case "ap1.u2.spring-experiment-free-response": {
			const hangingMass = param(question, "hangingMass");
			const extension = param(question, "extension");
			const springConstant = (hangingMass * G) / extension;
			if (part.id === "a") return { kind: "numeric", value: springConstant, unit: "N/m" };
			if (part.id === "b") return { kind: "symbolic", expression: "m*g/k", variables: ["m", "g", "k"], scope: { m: 2, g: G, k: 196 }, value: (2 * G) / 196 };
			if (part.id === "c") return { kind: "numeric", value: (param(question, "secondMass") * G) / springConstant, unit: "m" };
			return { kind: "numeric", value: springConstant * param(question, "compression"), unit: "N" };
		}
		case "ap1.u4.collision-free-response": {
			const m1 = param(question, "massA");
			const m2 = param(question, "massB");
			const initial = param(question, "initialSpeed");
			const common = (m1 * initial) / (m1 + m2);
			const initialEnergy = 0.5 * m1 * initial ** 2;
			const finalEnergy = 0.5 * (m1 + m2) * common ** 2;
			if (part.id === "a") return { kind: "symbolic", expression: "m1*v1/(m1+m2)", variables: ["m1", "m2", "v1"], scope: { m1: 2, m2: 5, v1: 6 }, value: 12 / 7 };
			if (part.id === "b") return { kind: "numeric", value: common, unit: "m/s" };
			if (part.id === "c") return { kind: "numeric", value: initialEnergy - finalEnergy, unit: "J" };
			return { kind: "numeric", value: (2 * m1 * initial) / (m1 + m2), unit: "m/s" };
		}
		case "ap1.u7.shm-energy-free-response": {
			const omega = Math.sqrt(param(question, "springConstant") / param(question, "mass"));
			const maxSpeed = param(question, "amplitude") * omega;
			if (part.id === "a") return { kind: "numeric", value: (2 * Math.PI) / omega, unit: "s" };
			if (part.id === "b") return { kind: "symbolic", expression: "A*sqrt(k/m)", variables: ["A", "k", "m"], scope: { A: 0.2, k: 200, m: 2 }, value: 2 };
			if (part.id === "c") return { kind: "numeric", value: maxSpeed, unit: "m/s" };
			return { kind: "numeric", value: (maxSpeed * Math.sqrt(3)) / 2, unit: "m/s" };
		}
		default:
			throw new Error(`No independent free-response recomputation for ${question.familyId}.`);
	}
}
describe("scientific audit of generated questions", () => {
	it("sweeps every family over 40 seeds and three difficulties with valid structure", () => {
		expect(sweep).toHaveLength(allFamilies().length * SEEDS.length * DIFFICULTIES.length);
		for (const { family, seed, difficulty, question } of sweep) {
			expect(question.familyId, question.id).toBe(family.id);
			expect(question.provenance.seed, question.id).toBe(seed);
			expect(family.formats.includes(question.format), question.id).toBe(true);
			expect(question.difficulty, question.id).toBeGreaterThanOrEqual(family.difficultyRange[0]);
			expect(question.difficulty, question.id).toBeLessThanOrEqual(family.difficultyRange[1]);
			expect(difficulty).toBeGreaterThanOrEqual(0.2);
			const audit = validateQuestion(question);
			expect(audit.passed, `${question.id}: ${audit.issues.filter((entry) => entry.severity === "error").map((entry) => `${entry.code}: ${entry.message}`).join("; ")}`).toBe(true);
			expect(audit.issues.filter((entry) => entry.severity === "error"), question.id).toHaveLength(0);
			expect(question.hints.length, question.id).toBeGreaterThanOrEqual(2);
			expect(question.solution.steps.length, question.id).toBeGreaterThanOrEqual(2);
			expect(question.solution.verification.length, question.id).toBeGreaterThan(10);
			expect(question.unitIds.length, question.id).toBeGreaterThan(0);
			expect(question.topicIds.length, question.id).toBeGreaterThan(0);
			expect(question.objectiveIds.length, question.id).toBeGreaterThan(0);
			if (question.answer.type === "numeric") {
				expect(Number.isFinite(question.answer.value), question.id).toBe(true);
				expect(question.answer.unit.length, question.id).toBeGreaterThan(0);
				expect(parseUnit(question.answer.unit).ok, `${question.id} unit ${question.answer.unit}`).toBe(true);
				expect(question.answer.sigFigs, question.id).toBeGreaterThanOrEqual(1);
				expect(question.answer.sigFigs, question.id).toBeLessThanOrEqual(6);
				expect(question.answer.toleranceRelative, question.id).toBeGreaterThan(0);
				expect(question.solution.finalAnswer, question.id).toContain(fmt(question.answer.value, question.answer.sigFigs));
			} else if (question.answer.type === "symbolic") {
				expect(question.answer.expression.length, question.id).toBeGreaterThan(0);
				expect(question.answer.variables.length, question.id).toBeGreaterThan(0);
				expect(question.answer.latex.length, question.id).toBeGreaterThan(0);
				expect(parseMath(question.answer.expression).ok, question.id).toBe(true);
				expect(question.solution.finalAnswer, question.id).toContain(question.answer.expression);
			} else if (question.answer.type === "choice") {
				expect(question.choices?.length, question.id).toBe(4);
				if (!question.choices) continue;
				const ids = question.choices.map((entry) => entry.id);
				const contents = question.choices.map((entry) => entry.content);
				expect(new Set(ids).size, `${question.id} duplicate ids`).toBe(ids.length);
				expect(new Set(contents).size, `${question.id} duplicate option contents`).toBe(contents.length);
				expect(question.choices.every((entry) => entry.content.trim().length > 0), question.id).toBe(true);
				expect(question.choices.every((entry) => (entry.rationale ?? "").trim().length > 0), question.id).toBe(true);
				expect(question.answer.correctIds.length, question.id).toBeGreaterThan(0);
				for (const id of question.answer.correctIds) expect(ids, `${question.id} missing correct id ${id}`).toContain(id);
				if (question.format === "multiple-choice") expect(question.answer.correctIds.length, question.id).toBe(1);
				else expect(question.answer.correctIds.length, question.id).toBeGreaterThanOrEqual(2);
			} else if (question.answer.type === "free-response") {
				expect(question.answer.parts.length, question.id).toBeGreaterThanOrEqual(2);
				const totalPoints = question.answer.parts.reduce((sum, part) => sum + part.points, 0);
				expect(question.rubric.reduce((sum, entry) => sum + entry.points, 0), question.id).toBe(totalPoints);
				expect(question.rubric.length, question.id).toBe(question.answer.parts.length);
				for (const part of question.answer.parts) {
					expect(part.prompt.trim().length, `${question.id} part ${part.id}`).toBeGreaterThan(0);
					expect(part.points, `${question.id} part ${part.id}`).toBeGreaterThan(0);
					expect(part.rubric.reduce((sum, entry) => sum + entry.points, 0), `${question.id} part ${part.id} rubric`).toBe(part.points);
					expect(question.solution.steps.some((step) => step.id === `part-${part.id}`), `${question.id} missing solution step for part ${part.id}`).toBe(true);
					const rubricEntry = question.rubric.find((entry) => entry.id === `part-${part.id}`);
					expect(rubricEntry?.points, `${question.id} rubric part ${part.id}`).toBe(part.points);
					if (part.answer.type === "numeric") {
						expect(parseUnit(part.answer.unit).ok, `${question.id} part ${part.id} unit`).toBe(true);
						expect(question.solution.finalAnswer, `${question.id} part ${part.id}`).toContain(fmt(part.answer.value, part.answer.sigFigs));
					} else if (part.answer.type === "symbolic") {
						expect(parseMath(part.answer.expression).ok, `${question.id} part ${part.id} expression`).toBe(true);
					}
				}
			}
		}
	});
	it("recomputes every numeric answer from the prompt parameters", () => {
		let checked = 0;
		for (const { question } of sweep) {
			if (question.answer.type !== "numeric") continue;
			const expected = expectedNumeric(question);
			expectRelative(question.answer.value, expected.value, question.id);
			expect(question.answer.unit, question.id).toBe(expected.unit);
			checked++;
		}
		expect(checked).toBeGreaterThan(0);
	});
	it("checks every choice and multi-select answer against the derived result", () => {
		let checked = 0;
		for (const { question } of sweep) {
			if (question.answer.type !== "choice") continue;
			const expected = expectedChoiceContents(question);
			const correctChoices = question.choices?.filter((entry) => question.answer.type === "choice" && question.answer.correctIds.includes(entry.id)) ?? [];
			expect(new Set(correctChoices.map((entry) => entry.content)), question.id).toEqual(new Set(expected));
			checked++;
		}
		expect(checked).toBeGreaterThan(0);
	});
	it("checks symbolic answers for equivalence and sample-value consistency", () => {
		let checked = 0;
		for (const { question } of sweep) {
			if (question.answer.type !== "symbolic") continue;
			const expected = expectedSymbolic(question);
			expectFormula(question.answer.expression, expected.expression, expected.scope, expected.value, question.id);
			expect(new Set(question.answer.variables), question.id).toEqual(new Set(expected.variables));
			expect(question.answer.conditions?.length ?? 0, question.id).toBeGreaterThan(0);
			checked++;
		}
		expect(checked).toBeGreaterThan(0);
	});
	it("checks every free-response part, rubric, and solution against the derived values", () => {
		let checked = 0;
		for (const { question } of sweep) {
			if (question.answer.type !== "free-response") continue;
			for (const part of question.answer.parts) {
				if (part.answer.type === "qualitative") {
					expect(part.answer.rubricOnly, `${question.id} part ${part.id}`).toBe(true);
					expect(part.answer.exemplar.trim().length, `${question.id} part ${part.id}`).toBeGreaterThan(20);
					continue;
				}
				const expected = expectedFreeResponsePart(question, part);
				if (expected.kind === "numeric") {
					if (part.answer.type !== "numeric") throw new Error(`${question.id} part ${part.id} should be numeric.`);
					expectRelative(part.answer.value, expected.value, `${question.id} part ${part.id}`);
					expect(part.answer.unit, `${question.id} part ${part.id}`).toBe(expected.unit);
					expect(question.solution.finalAnswer, `${question.id} part ${part.id}`).toContain(fmt(part.answer.value, part.answer.sigFigs));
				} else {
					if (part.answer.type !== "symbolic") throw new Error(`${question.id} part ${part.id} should be symbolic.`);
					expectFormula(part.answer.expression, expected.expression, expected.scope, expected.value, `${question.id} part ${part.id}`);
					expect(new Set(part.answer.variables), `${question.id} part ${part.id}`).toEqual(new Set(expected.variables));
				}
			}
			checked++;
		}
		expect(checked).toBeGreaterThan(0);
	});
	it("regresses the damaged angular-momentum answer", () => {
		const question = generateQuestion({ familyId: "ap1.u6.angular-momentum", seed: "audit-8", difficulty: 0.2 });
		expect(question.answer.type).toBe("numeric");
		if (question.answer.type !== "numeric") return;
		const inertia = param(question, "initialInertia");
		const omega = param(question, "initialOmega");
		expect(inertia, question.id).toBe(3);
		expect(omega, question.id).toBe(2);
		expectRelative(question.answer.value, inertia * omega, question.id);
		expect(question.answer.value, question.id).toBe(6);
		expect(question.provenance.parameters.angularMomentum, question.id).toBe(6);
		expect(has(question, "initialSpeed"), question.id).toBe(false);
		expect(question.prompt, question.id).toContain(`${fmt(omega)} rad/s`);
	});
	it("regresses prompt display and assumption defects", () => {
		const maxHeight = generateQuestion({ familyId: "ap1.u1.projectile-motion", seed: "audit-1", difficulty: 0.2 });
		expect(maxHeight.prompt).toContain("above the ground");
		expect(maxHeight.diagram?.caption, maxHeight.id).toContain("elevated platform");
		const seesaw = generateQuestion({ familyId: "ap1.u5.torque-equilibrium", seed: "audit-2", difficulty: 0.2 });
		expect(seesaw.prompt).toContain("pivot at its center");
		expect(seesaw.solution.steps.map((step) => step.explanation).join(" ")).toContain("counterclockwise torque");
		expect(seesaw.solution.steps.map((step) => step.explanation).join(" ")).toContain("clockwise torque");
		const collision = generateQuestion({ familyId: "ap1.u4.inelastic-collision-2d", seed: "audit-2", difficulty: 0.2 });
		expect(collision.prompt).toContain("counterclockwise from east");
		expect(collision.answer.type).toBe("numeric");
		if (collision.answer.type === "numeric") expect(collision.answer.unit).toBe("deg");
		const rebound = generateQuestion({ familyId: "ap1.u4.elastic-collision", seed: "audit-0", difficulty: 0.2 });
		expect(rebound.solution.misconceptions.some((entry) => entry.statement.includes("rebounds whenever the target is heavier"))).toBe(false);
		expect(rebound.solution.misconceptions.some((entry) => entry.correction.includes("lighter"))).toBe(true);
		const impulse = generateQuestion({ familyId: "ap1.u4.impulse", seed: "audit-0", difficulty: 0.2 });
		expect(impulse.prompt).toContain("x-component of the impulse");
		const center = generateQuestion({ familyId: "ap1.u2.center-of-mass", seed: "audit-26", difficulty: 0.5 });
		expect(center.solution.steps.map((step) => step.explanation).join(" ")).toContain("mass-weighted balance point");
		expect(center.solution.steps.map((step) => step.explanation).join(" ")).not.toContain("closer to the more massive object");
	});
	it("regresses the floating-object buoyant-force inversion and density display", () => {
		const floating = generateQuestion({ familyId: "ap1.u8.buoyancy", seed: "float-188", difficulty: 0.5 });
		expect(floating.answer.type).toBe("numeric");
		if (floating.answer.type !== "numeric") return;
		expect(param(floating, "objectMass")).toBe(5);
		expect(param(floating, "objectVolume")).toBe(0.005);
		expect(param(floating, "fluidDensity")).toBe(1025);
		expectRelative(floating.answer.value, 1025 * 0.005 * G, floating.id);
		expect(floating.prompt).toContain("held fully submerged");
		expect(floating.prompt).toContain("1025");
		expect(floating.prompt).not.toContain("1030");
		expect(floating.solution.steps.map((step) => step.explanation).join(" ")).toContain("rise to the surface");
		const neutral = generateQuestion({ familyId: "ap1.u8.buoyancy", seed: "audit-2", difficulty: 0.8 });
		expect(neutral.answer.type).toBe("numeric");
		if (neutral.answer.type === "numeric") expectRelative(neutral.answer.value, 5 * G, neutral.id);
		expect(neutral.solution.steps.map((step) => step.explanation).join(" ")).toContain("remain suspended");
	});
	it("regresses fluid density display and Bernoulli wording", () => {
		const pressure = generateQuestion({ familyId: "ap1.u8.pressure-depth", seed: "audit-5", difficulty: 0.2 });
		expect(param(pressure, "fluidDensity")).toBe(1025);
		expect(pressure.prompt).toContain("1025");
		expect(pressure.prompt).not.toContain("1030");
		expect(pressure.answer.type).toBe("numeric");
		if (pressure.answer.type === "numeric") expectRelative(pressure.answer.value, 101325 + 1025 * G * 15, pressure.id);
		expect(pressure.solution.steps.map((step) => step.explanation).join(" ")).toContain("(1025)");
		const bernoulli = generateQuestion({ familyId: "ap1.u8.bernoulli-continuity", seed: "audit-5", difficulty: 0.2 });
		const steps = bernoulli.solution.steps.map((step) => step.explanation).join(" ");
		expect(steps).toContain("speeds up");
		expect(steps).not.toContain("slows");
		expect(bernoulli.answer.type).toBe("numeric");
		if (bernoulli.answer.type === "numeric") expectRelative(bernoulli.answer.value, 240000 + 0.5 * 1000 * (1.5 ** 2 - 4 ** 2) + 1000 * G * (0 - 4), bernoulli.id);
	});
	it("keeps static friction at least as large as kinetic friction", () => {
		for (const { question } of sweep) {
			if (question.familyId !== "ap1.u2.incline-friction") continue;
			expect(param(question, "kineticFriction"), question.id).toBeLessThan(param(question, "staticFriction"));
		}
	});
	it("checks display and assumption regressions across the whole sweep", () => {
		for (const { question } of sweep) {
			if ((question.familyId === "ap1.u8.pressure-depth" || question.familyId === "ap1.u8.buoyancy") && param(question, "fluidDensity") === 1025) {
				expect(question.prompt, question.id).toContain("1025");
				expect(question.prompt, question.id).not.toContain("1030");
			}
			if (question.familyId === "ap1.u1.projectile-motion" && param(question, "unknown") === 2) expect(question.prompt, question.id).toContain("above the ground");
			if (question.familyId === "ap1.u5.torque-equilibrium" && has(question, "distance1")) expect(question.prompt, question.id).toContain("pivot at its center");
			if (question.familyId === "ap1.u4.inelastic-collision-2d" && question.answer.type === "numeric" && question.answer.unit === "deg") expect(question.prompt, question.id).toContain("counterclockwise from east");
			if (question.familyId === "ap1.u8.bernoulli-continuity" && has(question, "pressure1")) {
				const steps = question.solution.steps.map((step) => step.explanation).join(" ");
				expect(steps, question.id).toContain("speeds up");
				expect(steps, question.id).not.toContain("slows");
			}
			if (question.familyId === "ap1.u4.elastic-collision" && has(question, "speed") && has(question, "mass1")) expect(question.solution.misconceptions.some((entry) => entry.statement.includes("rebounds whenever the target is heavier")), question.id).toBe(false);
			if (question.familyId === "ap1.u4.impulse" && has(question, "mass")) expect(question.prompt, question.id).toContain("x-component of the impulse");
			if (question.familyId === "ap1.u2.spring-force" && question.answer.type === "numeric" && question.answer.unit === "N/m") expect(question.prompt, question.id).toContain("at rest");
			if (question.familyId === "ap1.u2.center-of-mass" && has(question, "x1")) {
				const steps = question.solution.steps.map((step) => step.explanation).join(" ");
				expect(steps, question.id).toContain("mass-weighted balance point");
				expect(steps, question.id).not.toContain("closer to the more massive object");
			}
		}
	});
});
