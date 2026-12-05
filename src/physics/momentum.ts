import { addVectors, magnitude, scaleVector, vector2, type Vector2 } from "./types";
import { checkFinite, checkPositive, errorFinding, solve, warningFinding, type PhysicsSolution, type ValidationFinding } from "./validation";
export interface ImpulseInput {
	readonly force: number;
	readonly time: number;
}
export interface ImpulseResult {
	readonly impulse: number;
}
export function impulse(input: ImpulseInput): PhysicsSolution<ImpulseResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["force", input.force], ["time", input.time]], findings);
	checkPositive([["time", input.time]], findings, true);
	const value = input.force * input.time;
	checkFinite([["impulse", value]], findings);
	return solve({ impulse: value }, ["The force is constant during the interval.", "Impulse is a vector along the force; the sign encodes direction."], findings);
}
export interface ImpulseMomentumInput {
	readonly mass: number;
	readonly initialVelocity: number;
	readonly finalVelocity: number;
}
export interface ImpulseMomentumResult {
	readonly initialMomentum: number;
	readonly finalMomentum: number;
	readonly changeInMomentum: number;
	readonly impulse: number;
}
export function impulseMomentumTheorem(input: ImpulseMomentumInput): PhysicsSolution<ImpulseMomentumResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass], ["initial velocity", input.initialVelocity], ["final velocity", input.finalVelocity]], findings);
	checkPositive([["mass", input.mass]], findings);
	const initialMomentum = input.mass * input.initialVelocity;
	const finalMomentum = input.mass * input.finalVelocity;
	const changeInMomentum = finalMomentum - initialMomentum;
	checkFinite([["change in momentum", changeInMomentum]], findings);
	return solve(
		{ initialMomentum, finalMomentum, changeInMomentum, impulse: changeInMomentum },
		["The net impulse equals the change in momentum.", "Motion is along one axis.", "The mass is constant."],
		findings
	);
}
export type CollisionKind = "elastic" | "perfectly-inelastic";
export interface Collision1DInput {
	readonly mass1: number;
	readonly velocity1: number;
	readonly mass2: number;
	readonly velocity2: number;
	readonly kind: CollisionKind;
}
export interface Collision1DResult {
	readonly finalVelocity1: number;
	readonly finalVelocity2: number;
	readonly momentumBefore: number;
	readonly momentumAfter: number;
	readonly kineticEnergyBefore: number;
	readonly kineticEnergyAfter: number;
	readonly energyLost: number;
}
export function collision1D(input: Collision1DInput): PhysicsSolution<Collision1DResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass 1", input.mass1], ["velocity 1", input.velocity1], ["mass 2", input.mass2], ["velocity 2", input.velocity2]], findings);
	checkPositive([["mass 1", input.mass1], ["mass 2", input.mass2]], findings);
	const totalMass = input.mass1 + input.mass2;
	const momentumBefore = input.mass1 * input.velocity1 + input.mass2 * input.velocity2;
	const kineticEnergyBefore = 0.5 * input.mass1 * input.velocity1 * input.velocity1 + 0.5 * input.mass2 * input.velocity2 * input.velocity2;
	let finalVelocity1: number;
	let finalVelocity2: number;
	if (input.kind === "perfectly-inelastic") {
		finalVelocity1 = momentumBefore / totalMass;
		finalVelocity2 = finalVelocity1;
	} else if (input.kind === "elastic") {
		finalVelocity1 = ((input.mass1 - input.mass2) * input.velocity1 + 2 * input.mass2 * input.velocity2) / totalMass;
		finalVelocity2 = ((input.mass2 - input.mass1) * input.velocity2 + 2 * input.mass1 * input.velocity1) / totalMass;
	} else {
		findings.push(errorFinding("COLLISION_KIND", "The collision kind must be elastic or perfectly inelastic."));
		finalVelocity1 = Number.NaN;
		finalVelocity2 = Number.NaN;
	}
	const momentumAfter = input.mass1 * finalVelocity1 + input.mass2 * finalVelocity2;
	const kineticEnergyAfter = 0.5 * input.mass1 * finalVelocity1 * finalVelocity1 + 0.5 * input.mass2 * finalVelocity2 * finalVelocity2;
	const energyLost = kineticEnergyBefore - kineticEnergyAfter;
	if (Number.isFinite(momentumAfter)) {
		const momentumScale = Math.max(1, Math.abs(momentumBefore), Math.abs(momentumAfter));
		if (Math.abs(momentumAfter - momentumBefore) > 1e-9 * momentumScale) findings.push(errorFinding("MOMENTUM_CHECK_FAILED", "The computed final velocities do not conserve momentum."));
	}
	if (input.kind === "elastic" && Number.isFinite(kineticEnergyAfter)) {
		const energyScale = Math.max(1, Math.abs(kineticEnergyBefore), Math.abs(kineticEnergyAfter));
		if (Math.abs(kineticEnergyAfter - kineticEnergyBefore) > 1e-8 * energyScale) findings.push(errorFinding("ENERGY_CHECK_FAILED", "The elastic collision does not conserve kinetic energy."));
	}
	if (input.kind === "perfectly-inelastic" && Number.isFinite(energyLost) && energyLost < -1e-9 * Math.max(1, kineticEnergyBefore)) findings.push(errorFinding("ENERGY_GAIN", "A perfectly inelastic collision cannot gain kinetic energy."));
	if (input.kind === "perfectly-inelastic" && Math.abs(input.velocity1 - input.velocity2) < 1e-12) findings.push(warningFinding("NO_CLOSING_SPEED", "The objects already move together, so the collision changes nothing."));
	checkFinite([["final velocity 1", finalVelocity1], ["final velocity 2", finalVelocity2], ["kinetic energy after", kineticEnergyAfter]], findings);
	return solve(
		{ finalVelocity1, finalVelocity2, momentumBefore, momentumAfter, kineticEnergyBefore, kineticEnergyAfter, energyLost },
		["The collision is one-dimensional and isolated from external horizontal forces.", "The objects are point particles.", "In an elastic collision both momentum and kinetic energy are conserved.", "A perfectly inelastic collision conserves momentum but loses the maximum kinetic energy compatible with that momentum."],
		findings
	);
}
export interface Collision2DInput {
	readonly mass1: number;
	readonly velocity1: Vector2;
	readonly mass2: number;
	readonly velocity2: Vector2;
	readonly kind: CollisionKind;
}
export interface Collision2DResult {
	readonly finalVelocity1: Vector2;
	readonly finalVelocity2: Vector2;
	readonly speed1: number;
	readonly speed2: number;
	readonly direction1Deg: number;
	readonly direction2Deg: number;
	readonly momentumBefore: Vector2;
	readonly momentumAfter: Vector2;
	readonly kineticEnergyBefore: number;
	readonly kineticEnergyAfter: number;
	readonly energyLost: number;
	readonly momentumConserved: boolean;
}
function dot(a: Vector2, b: Vector2): number {
	return a.x * b.x + a.y * b.y;
}
function subtract(a: Vector2, b: Vector2): Vector2 {
	return vector2(a.x - b.x, a.y - b.y);
}
export function collision2D(input: Collision2DInput): PhysicsSolution<Collision2DResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass 1", input.mass1], ["velocity 1 x", input.velocity1.x], ["velocity 1 y", input.velocity1.y], ["mass 2", input.mass2], ["velocity 2 x", input.velocity2.x], ["velocity 2 y", input.velocity2.y]], findings);
	checkPositive([["mass 1", input.mass1], ["mass 2", input.mass2]], findings);
	const totalMass = input.mass1 + input.mass2;
	const momentumBefore = addVectors(scaleVector(input.velocity1, input.mass1), scaleVector(input.velocity2, input.mass2));
	const kineticEnergyBefore = 0.5 * input.mass1 * dot(input.velocity1, input.velocity1) + 0.5 * input.mass2 * dot(input.velocity2, input.velocity2);
	let finalVelocity1: Vector2;
	let finalVelocity2: Vector2;
	if (input.kind === "perfectly-inelastic") {
		const common = scaleVector(momentumBefore, 1 / totalMass);
		finalVelocity1 = common;
		finalVelocity2 = common;
	} else if (input.kind === "elastic") {
		const relative = subtract(input.velocity1, input.velocity2);
		const relativeSpeed = magnitude(relative);
		if (relativeSpeed < 1e-12) {
			findings.push(warningFinding("NO_CLOSING_SPEED", "The objects already move together, so the elastic collision changes nothing."));
			finalVelocity1 = input.velocity1;
			finalVelocity2 = input.velocity2;
		} else {
			const normal = scaleVector(relative, 1 / relativeSpeed);
			const u1n = dot(input.velocity1, normal);
			const u2n = dot(input.velocity2, normal);
			const v1n = ((input.mass1 - input.mass2) * u1n + 2 * input.mass2 * u2n) / totalMass;
			const v2n = ((input.mass2 - input.mass1) * u2n + 2 * input.mass1 * u1n) / totalMass;
			finalVelocity1 = addVectors(scaleVector(normal, v1n), subtract(input.velocity1, scaleVector(normal, u1n)));
			finalVelocity2 = addVectors(scaleVector(normal, v2n), subtract(input.velocity2, scaleVector(normal, u2n)));
		}
	} else {
		findings.push(errorFinding("COLLISION_KIND", "The collision kind must be elastic or perfectly inelastic."));
		finalVelocity1 = vector2(Number.NaN, Number.NaN);
		finalVelocity2 = vector2(Number.NaN, Number.NaN);
	}
	const momentumAfter = addVectors(scaleVector(finalVelocity1, input.mass1), scaleVector(finalVelocity2, input.mass2));
	const kineticEnergyAfter = 0.5 * input.mass1 * dot(finalVelocity1, finalVelocity1) + 0.5 * input.mass2 * dot(finalVelocity2, finalVelocity2);
	const energyLost = kineticEnergyBefore - kineticEnergyAfter;
	const momentumScale = Math.max(1, magnitude(momentumBefore), magnitude(momentumAfter));
	const momentumConserved = magnitude(subtract(momentumAfter, momentumBefore)) <= 1e-9 * momentumScale;
	if (!momentumConserved) findings.push(errorFinding("MOMENTUM_CHECK_FAILED", "The computed final velocities do not conserve momentum."));
	if (input.kind === "elastic" && Number.isFinite(kineticEnergyAfter)) {
		const energyScale = Math.max(1, Math.abs(kineticEnergyBefore), Math.abs(kineticEnergyAfter));
		if (Math.abs(kineticEnergyAfter - kineticEnergyBefore) > 1e-8 * energyScale) findings.push(errorFinding("ENERGY_CHECK_FAILED", "The elastic collision does not conserve kinetic energy."));
	}
	if (input.kind === "perfectly-inelastic" && Number.isFinite(energyLost) && energyLost < -1e-9 * Math.max(1, kineticEnergyBefore)) findings.push(errorFinding("ENERGY_GAIN", "A perfectly inelastic collision cannot gain kinetic energy."));
	checkFinite([["final speed 1", magnitude(finalVelocity1)], ["final speed 2", magnitude(finalVelocity2)], ["kinetic energy after", kineticEnergyAfter]], findings);
	const speed1 = magnitude(finalVelocity1);
	const speed2 = magnitude(finalVelocity2);
	return solve(
		{
			finalVelocity1,
			finalVelocity2,
			speed1,
			speed2,
			direction1Deg: Math.atan2(finalVelocity1.y, finalVelocity1.x) * (180 / Math.PI),
			direction2Deg: Math.atan2(finalVelocity2.y, finalVelocity2.x) * (180 / Math.PI),
			momentumBefore,
			momentumAfter,
			kineticEnergyBefore,
			kineticEnergyAfter,
			energyLost,
			momentumConserved
		},
		[
			"The collision is isolated from external impulses.",
			"Momentum is conserved in both coordinate directions.",
			"The elastic model treats the interaction along the line of centers and leaves tangential velocity components unchanged.",
			"The objects are smooth spheres or point particles."
		],
		findings
	);
}
export interface RecoilInput {
	readonly mass1: number;
	readonly mass2: number;
	readonly velocity1: number;
}
export interface RecoilResult {
	readonly velocity2: number;
	readonly kineticEnergy: number;
}
export function recoil(input: RecoilInput): PhysicsSolution<RecoilResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass 1", input.mass1], ["mass 2", input.mass2], ["velocity 1", input.velocity1]], findings);
	checkPositive([["mass 1", input.mass1], ["mass 2", input.mass2]], findings);
	const velocity2 = -(input.mass1 * input.velocity1) / input.mass2;
	const energy = 0.5 * input.mass1 * input.velocity1 * input.velocity1 + 0.5 * input.mass2 * velocity2 * velocity2;
	checkFinite([["velocity 2", velocity2], ["kinetic energy", energy]], findings);
	return solve({ velocity2, kineticEnergy: energy }, ["The system is initially at rest and isolated.", "Momentum is conserved in one dimension.", "The explosion supplies internal kinetic energy."], findings);
}
