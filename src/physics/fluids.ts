import { GRAVITY } from "./types";
import { checkFinite, checkPositive, errorFinding, solve, warningFinding, type PhysicsSolution, type ValidationFinding } from "./validation";
export interface DensityInput {
	readonly mass: number;
	readonly volume: number;
}
export interface DensityResult {
	readonly density: number;
}
export function density(input: DensityInput): PhysicsSolution<DensityResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass], ["volume", input.volume]], findings);
	checkPositive([["mass", input.mass], ["volume", input.volume]], findings);
	const value = input.mass / input.volume;
	checkFinite([["density", value]], findings);
	return solve({ density: value }, ["The material is uniform throughout the volume.", "The volume is the full occupied volume."], findings);
}
export interface PressureInput {
	readonly fluidDensity: number;
	readonly depth: number;
	readonly surfacePressure?: number;
	readonly gravity?: number;
}
export interface PressureResult {
	readonly pressure: number;
	readonly gaugePressure: number;
}
export function pressureAtDepth(input: PressureInput): PhysicsSolution<PressureResult> {
	const gravity = input.gravity ?? GRAVITY;
	const surfacePressure = input.surfacePressure ?? 101325;
	const findings: ValidationFinding[] = [];
	checkFinite([["fluid density", input.fluidDensity], ["depth", input.depth], ["surface pressure", surfacePressure], ["gravity", gravity]], findings);
	checkPositive([["fluid density", input.fluidDensity], ["gravity", gravity]], findings);
	checkPositive([["depth", input.depth]], findings, true);
	const gaugePressure = input.fluidDensity * gravity * input.depth;
	const pressure = surfacePressure + gaugePressure;
	checkFinite([["gauge pressure", gaugePressure], ["pressure", pressure]], findings);
	return solve(
		{ pressure, gaugePressure },
		["The fluid is incompressible and static.", "The pressure is measured at a single depth in a connected fluid.", "The surface pressure is specified independently."],
		findings
	);
}
export interface BuoyancyInput {
	readonly objectMass: number;
	readonly objectVolume: number;
	readonly fluidDensity: number;
	readonly gravity?: number;
}
export interface BuoyancyResult {
	readonly objectDensity: number;
	readonly buoyantForce: number;
	readonly weight: number;
	readonly fractionSubmerged: number;
	readonly submergedVolume: number;
	readonly netForce: number;
	readonly state: "floating" | "sinking" | "neutrally-buoyant";
}
export function buoyancy(input: BuoyancyInput): PhysicsSolution<BuoyancyResult> {
	const gravity = input.gravity ?? GRAVITY;
	const findings: ValidationFinding[] = [];
	checkFinite([["object mass", input.objectMass], ["object volume", input.objectVolume], ["fluid density", input.fluidDensity], ["gravity", gravity]], findings);
	checkPositive([["object mass", input.objectMass], ["object volume", input.objectVolume], ["fluid density", input.fluidDensity], ["gravity", gravity]], findings);
	const objectDensity = input.objectMass / input.objectVolume;
	const weight = input.objectMass * gravity;
	const maximumBuoyantForce = input.fluidDensity * input.objectVolume * gravity;
	let buoyantForce: number;
	let fractionSubmerged: number;
	let submergedVolume: number;
	let state: "floating" | "sinking" | "neutrally-buoyant";
	if (Math.abs(objectDensity - input.fluidDensity) <= 1e-12 * Math.max(1, input.fluidDensity)) {
		state = "neutrally-buoyant";
		fractionSubmerged = 1;
		submergedVolume = input.objectVolume;
		buoyantForce = maximumBuoyantForce;
	} else if (objectDensity < input.fluidDensity) {
		state = "floating";
		fractionSubmerged = objectDensity / input.fluidDensity;
		submergedVolume = fractionSubmerged * input.objectVolume;
		buoyantForce = weight;
	} else {
		state = "sinking";
		fractionSubmerged = 1;
		submergedVolume = input.objectVolume;
		buoyantForce = maximumBuoyantForce;
	}
	const netForce = buoyantForce - weight;
	if (state === "sinking" && Math.abs(netForce) < 1e-9 * Math.max(1, weight)) findings.push(warningFinding("NEUTRAL_DENSITY", "The object density equals the fluid density, so it can remain suspended."));
	checkFinite([["buoyant force", buoyantForce], ["fraction submerged", fractionSubmerged]], findings);
	return solve(
		{ objectDensity, buoyantForce, weight, fractionSubmerged, submergedVolume, netForce, state },
		["Archimedes' principle applies to the displaced fluid.", "The fluid is incompressible and static.", "The object is fully submerged when its density exceeds the fluid density.", "A floating object displaces its own weight."],
		findings
	);
}
export interface ContinuityInput {
	readonly area1: number;
	readonly velocity1: number;
	readonly area2: number;
}
export interface ContinuityResult {
	readonly velocity2: number;
	readonly flowRate: number;
}
export function continuity(input: ContinuityInput): PhysicsSolution<ContinuityResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["area 1", input.area1], ["velocity 1", input.velocity1], ["area 2", input.area2]], findings);
	checkPositive([["area 1", input.area1], ["area 2", input.area2]], findings);
	if (input.velocity1 < 0) findings.push(warningFinding("REVERSED_FLOW", "A negative velocity means the flow is opposite the chosen positive direction."));
	const flowRate = input.area1 * input.velocity1;
	const velocity2 = flowRate / input.area2;
	checkFinite([["velocity 2", velocity2], ["flow rate", flowRate]], findings);
	return solve(
		{ velocity2, flowRate },
		["The fluid is incompressible and has constant density.", "The pipe is completely filled and has no leaks.", "The flow is steady.", "The cross-sections are measured perpendicular to the flow."],
		findings
	);
}
export interface BernoulliInput {
	readonly fluidDensity: number;
	readonly pressure1: number;
	readonly velocity1: number;
	readonly height1: number;
	readonly velocity2: number;
	readonly height2: number;
	readonly gravity?: number;
}
export interface BernoulliResult {
	readonly pressure2: number;
	readonly pressureDifference: number;
	readonly kineticTermChange: number;
	readonly potentialTermChange: number;
}
export function bernoulli(input: BernoulliInput): PhysicsSolution<BernoulliResult> {
	const gravity = input.gravity ?? GRAVITY;
	const findings: ValidationFinding[] = [];
	checkFinite(
		[
			["fluid density", input.fluidDensity],
			["pressure 1", input.pressure1],
			["velocity 1", input.velocity1],
			["height 1", input.height1],
			["velocity 2", input.velocity2],
			["height 2", input.height2],
			["gravity", gravity]
		],
		findings
	);
	checkPositive([["fluid density", input.fluidDensity], ["gravity", gravity]], findings);
	checkPositive([["velocity 1", input.velocity1], ["velocity 2", input.velocity2]], findings, true);
	const kineticTermChange = 0.5 * input.fluidDensity * (input.velocity1 * input.velocity1 - input.velocity2 * input.velocity2);
	const potentialTermChange = input.fluidDensity * gravity * (input.height1 - input.height2);
	const pressure2 = input.pressure1 + kineticTermChange + potentialTermChange;
	const pressureDifference = pressure2 - input.pressure1;
	if (pressure2 <= 0) findings.push(errorFinding("NONPOSITIVE_PRESSURE", "The computed pressure is not positive; the incompressible-liquid model breaks down (cavitation)."));
	checkFinite([["pressure 2", pressure2]], findings);
	return solve(
		{ pressure2, pressureDifference, kineticTermChange, potentialTermChange },
		["The flow is steady, incompressible, nonviscous, and laminar.", "The points lie on the same streamline.", "No work is added by a pump and no energy is removed by a turbine between the points.", "Gravity is uniform."],
		findings
	);
}
export interface FlowRateInput {
	readonly area: number;
	readonly velocity: number;
}
export interface FlowRateResult {
	readonly flowRate: number;
}
export function flowRate(input: FlowRateInput): PhysicsSolution<FlowRateResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["area", input.area], ["velocity", input.velocity]], findings);
	checkPositive([["area", input.area]], findings);
	const value = input.area * input.velocity;
	checkFinite([["flow rate", value]], findings);
	return solve({ flowRate: value }, ["The pipe is full and the flow is steady.", "The area is perpendicular to the velocity."], findings);
}
export interface TorricelliInput {
	readonly height: number;
	readonly gravity?: number;
}
export interface TorricelliResult {
	readonly speed: number;
}
export function torricelliEfflux(input: TorricelliInput): PhysicsSolution<TorricelliResult> {
	const gravity = input.gravity ?? GRAVITY;
	const findings: ValidationFinding[] = [];
	checkFinite([["height", input.height], ["gravity", gravity]], findings);
	checkPositive([["height", input.height], ["gravity", gravity]], findings, true);
	const speed = Math.sqrt(2 * gravity * input.height);
	checkFinite([["efflux speed", speed]], findings);
	return solve({ speed }, ["Bernoulli's equation applies along a streamline from the free surface to the opening.", "The free surface area is much larger than the opening, so its speed is negligible.", "The fluid is incompressible and nonviscous.", "Both the surface and the opening are exposed to the same pressure."], findings);
}
