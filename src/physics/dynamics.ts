import { GRAVITY, addVectors, magnitude, scaleVector, vector2, type Vector2 } from "./types";
import { checkAngle, checkFinite, checkPositive, errorFinding, solve, warningFinding, type PhysicsSolution, type ValidationFinding } from "./validation";
export interface NetForceInput {
	readonly forces: readonly Vector2[];
}
export interface NetForceResult {
	readonly netForce: Vector2;
	readonly magnitude: number;
	readonly directionDeg: number;
}
export function netForce(input: NetForceInput): PhysicsSolution<NetForceResult> {
	const findings: ValidationFinding[] = [];
	if (input.forces.length === 0) findings.push(warningFinding("NO_FORCES", "No forces are listed, so the net force is zero."));
	let total = vector2(0, 0);
	for (const force of input.forces) {
		checkFinite([["force x", force.x], ["force y", force.y]], findings);
		total = addVectors(total, force);
	}
	const size = magnitude(total);
	const directionDeg = Math.atan2(total.y, total.x) * (180 / Math.PI);
	checkFinite([["net force", size], ["net force direction", directionDeg]], findings);
	return solve({ netForce: total, magnitude: size, directionDeg }, ["Forces add as vectors.", "The object is treated as a point particle.", "The coordinate axes are fixed."], findings);
}
export interface NewtonsSecondLawInput {
	readonly mass: number;
	readonly forces: readonly Vector2[];
}
export interface NewtonsSecondLawResult {
	readonly acceleration: Vector2;
	readonly accelerationMagnitude: number;
	readonly accelerationDirectionDeg: number;
	readonly netForce: Vector2;
}
export function newtonsSecondLaw(input: NewtonsSecondLawInput): PhysicsSolution<NewtonsSecondLawResult> {
	const forceSolution = netForce({ forces: input.forces });
	const findings = [...forceSolution.findings];
	checkPositive([["mass", input.mass]], findings);
	const net = forceSolution.result.netForce;
	const acceleration = vector2(net.x / input.mass, net.y / input.mass);
	const accelerationMagnitude = magnitude(acceleration);
	const accelerationDirectionDeg = Math.atan2(acceleration.y, acceleration.x) * (180 / Math.PI);
	checkFinite([["acceleration", accelerationMagnitude]], findings);
	return solve(
		{ acceleration, accelerationMagnitude, accelerationDirectionDeg, netForce: net },
		["Newton's second law applies in an inertial frame.", "The mass is constant and positive.", "The object is treated as a point particle.", "Forces add as vectors."],
		findings
	);
}
export interface InclineFrictionInput {
	readonly mass: number;
	readonly angleDeg: number;
	readonly staticFriction: number;
	readonly kineticFriction: number;
	readonly appliedForce?: number;
	readonly gravity?: number;
}
export interface InclineFrictionResult {
	readonly normalForce: number;
	readonly gravityParallel: number;
	readonly maxStaticFriction: number;
	readonly frictionForce: number;
	readonly netForce: number;
	readonly acceleration: number;
	readonly state: "static" | "threshold" | "sliding";
	readonly criticalAngleDeg: number;
	readonly appliedForce: number;
}
export function inclineWithFriction(input: InclineFrictionInput): PhysicsSolution<InclineFrictionResult> {
	const gravity = input.gravity ?? GRAVITY;
	const appliedForce = input.appliedForce ?? 0;
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass], ["angle", input.angleDeg], ["static friction coefficient", input.staticFriction], ["kinetic friction coefficient", input.kineticFriction], ["applied force", appliedForce], ["gravity", gravity]], findings);
	checkPositive([["mass", input.mass], ["gravity", gravity]], findings);
	checkPositive([["static friction coefficient", input.staticFriction], ["kinetic friction coefficient", input.kineticFriction]], findings, true);
	checkAngle(input.angleDeg, findings, "incline angle", 0, 90, true);
	if (input.angleDeg === 0) findings.push(warningFinding("FLAT_SURFACE", "A zero incline angle reduces the model to a horizontal surface."));
	if (input.staticFriction < input.kineticFriction) findings.push(warningFinding("FRICTION_ORDER", "The static coefficient is usually at least the kinetic coefficient; these values are unusual."));
	const radians = (input.angleDeg * Math.PI) / 180;
	const normalForce = input.mass * gravity * Math.cos(radians);
	const gravityParallel = input.mass * gravity * Math.sin(radians);
	const maxStaticFriction = input.staticFriction * normalForce;
	const drivingForce = appliedForce - gravityParallel;
	if (normalForce <= 1e-12) findings.push(warningFinding("CONTACT_LOST", "At a 90° incline the normal force vanishes, so the object is no longer in contact with the surface."));
	const tolerance = 1e-9 * Math.max(1, Math.abs(maxStaticFriction));
	let state: "static" | "threshold" | "sliding";
	let frictionForce: number;
	if (Math.abs(drivingForce) <= maxStaticFriction + tolerance) {
		frictionForce = -drivingForce;
		if (Math.abs(Math.abs(drivingForce) - maxStaticFriction) <= tolerance && maxStaticFriction > 0) {
			state = "threshold";
		} else {
			state = "static";
		}
	} else {
		state = "sliding";
		const frictionMagnitude = input.kineticFriction * normalForce;
		frictionForce = drivingForce > 0 ? -frictionMagnitude : frictionMagnitude;
	}
	const net = state === "static" || state === "threshold" ? 0 : drivingForce + frictionForce;
	const acceleration = net / input.mass;
	const criticalAngleDeg = Math.atan(input.staticFriction) * (180 / Math.PI);
	if (!Number.isFinite(criticalAngleDeg)) findings.push(errorFinding("FRICTION_INVALID", "The critical angle is not defined for these coefficients."));
	checkFinite([["normal force", normalForce], ["friction force", frictionForce], ["acceleration", acceleration]], findings);
	return solve(
		{ normalForce, gravityParallel, maxStaticFriction, frictionForce, netForce: net, acceleration, state, criticalAngleDeg, appliedForce },
		[
			"Static friction adjusts up to μsN and opposes the tendency to slide.",
			"Kinetic friction has magnitude μkN and opposes the sliding direction.",
			"The incline is straight and fixed; the object is a point particle.",
			"The applied force, if any, is parallel to the incline and positive up the slope.",
			"Air resistance and rolling effects are neglected."
		],
		findings
	);
}
export interface AtwoodInput {
	readonly mass1: number;
	readonly mass2: number;
	readonly gravity?: number;
}
export interface AtwoodResult {
	readonly acceleration: number;
	readonly tension: number;
	readonly heavierMass: number;
	readonly massDifference: number;
}
export function atwoodMachine(input: AtwoodInput): PhysicsSolution<AtwoodResult> {
	const gravity = input.gravity ?? GRAVITY;
	const findings: ValidationFinding[] = [];
	checkFinite([["mass 1", input.mass1], ["mass 2", input.mass2], ["gravity", gravity]], findings);
	checkPositive([["mass 1", input.mass1], ["mass 2", input.mass2], ["gravity", gravity]], findings);
	const totalMass = input.mass1 + input.mass2;
	const acceleration = ((input.mass2 - input.mass1) * gravity) / totalMass;
	const tension = (2 * input.mass1 * input.mass2 * gravity) / totalMass;
	if (input.mass1 === input.mass2) findings.push(warningFinding("BALANCED_ATWOOD", "Equal masses produce zero acceleration; the system remains at rest or moves uniformly."));
	checkFinite([["acceleration", acceleration], ["tension", tension]], findings);
	return solve(
		{ acceleration, tension, heavierMass: Math.max(input.mass1, input.mass2), massDifference: Math.abs(input.mass2 - input.mass1) },
		["The pulley is ideal: massless and frictionless.", "The string is massless and inextensible.", "The system starts from rest unless stated otherwise.", "Positive acceleration means mass 2 descends.", "Air resistance is neglected."],
		findings
	);
}
export interface ConnectedBlocksInput {
	readonly mass1: number;
	readonly mass2: number;
	readonly appliedForce: number;
	readonly frictionCoefficient?: number;
	readonly gravity?: number;
}
export interface ConnectedBlocksResult {
	readonly acceleration: number;
	readonly contactForce: number;
	readonly frictionForce: number;
	readonly moving: boolean;
}
export function connectedBlocks(input: ConnectedBlocksInput): PhysicsSolution<ConnectedBlocksResult> {
	const gravity = input.gravity ?? GRAVITY;
	const frictionCoefficient = input.frictionCoefficient ?? 0;
	const findings: ValidationFinding[] = [];
	checkFinite([["mass 1", input.mass1], ["mass 2", input.mass2], ["applied force", input.appliedForce], ["friction coefficient", frictionCoefficient], ["gravity", gravity]], findings);
	checkPositive([["mass 1", input.mass1], ["mass 2", input.mass2], ["gravity", gravity]], findings);
	checkPositive([["friction coefficient", frictionCoefficient]], findings, true);
	if (input.appliedForce < 0) findings.push(warningFinding("PUSH_DIRECTION", "A negative applied force pushes in the negative direction; the reported acceleration follows that sign."));
	const totalMass = input.mass1 + input.mass2;
	const maxFriction = frictionCoefficient * totalMass * gravity;
	const moving = Math.abs(input.appliedForce) > maxFriction;
	let acceleration = 0;
	let contactForce = 0;
	let frictionForce = 0;
	if (moving) {
		frictionForce = -Math.sign(input.appliedForce) * maxFriction;
		acceleration = (input.appliedForce + frictionForce) / totalMass;
		contactForce = input.mass2 * acceleration + Math.sign(input.appliedForce) * frictionCoefficient * input.mass2 * gravity;
	} else if (Math.abs(input.appliedForce) > 0) {
		findings.push(warningFinding("BLOCKS_AT_REST", "The applied force does not exceed the maximum static friction; the blocks remain at rest."));
	}
	checkFinite([["acceleration", acceleration], ["contact force", contactForce]], findings);
	return solve(
		{ acceleration, contactForce, frictionForce, moving },
		["The blocks move together along a horizontal surface.", "The connecting contact is rigid and massless.", "Friction is kinetic once the blocks move.", "Static friction is assumed sufficient to keep the blocks at rest below the threshold.", "Air resistance is neglected."],
		findings
	);
}
export interface UniformCircularInput {
	readonly radius: number;
	readonly speed: number;
	readonly mass?: number;
}
export interface UniformCircularResult {
	readonly centripetalAcceleration: number;
	readonly centripetalForce: number;
	readonly period: number;
	readonly angularSpeed: number;
}
export function uniformCircularMotion(input: UniformCircularInput): PhysicsSolution<UniformCircularResult> {
	const mass = input.mass ?? 1;
	const findings: ValidationFinding[] = [];
	checkFinite([["radius", input.radius], ["speed", input.speed], ["mass", mass]], findings);
	checkPositive([["radius", input.radius], ["mass", mass]], findings);
	checkPositive([["speed", input.speed]], findings);
	const centripetalAcceleration = (input.speed * input.speed) / input.radius;
	const centripetalForce = mass * centripetalAcceleration;
	const period = (2 * Math.PI * input.radius) / input.speed;
	const angularSpeed = input.speed / input.radius;
	if (input.speed === 0) findings.push(warningFinding("NO_ORBIT", "A zero speed cannot maintain circular motion; the period is undefined."));
	checkFinite([["centripetal acceleration", centripetalAcceleration], ["centripetal force", centripetalForce], ["period", period]], findings);
	return solve(
		{ centripetalAcceleration, centripetalForce, period, angularSpeed },
		["The path is a circle of constant radius.", "The speed is constant, so only the direction of velocity changes.", "The centripetal force is the net inward force.", "The object is treated as a point particle."],
		findings
	);
}
export interface UniformCircularPeriodInput {
	readonly radius: number;
	readonly period: number;
	readonly mass?: number;
}
export function uniformCircularMotionFromPeriod(input: UniformCircularPeriodInput): PhysicsSolution<UniformCircularResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["radius", input.radius], ["period", input.period]], findings);
	checkPositive([["radius", input.radius], ["period", input.period]], findings);
	const speed = (2 * Math.PI * input.radius) / input.period;
	const mass = input.mass ?? 1;
	const centripetalAcceleration = (speed * speed) / input.radius;
	const centripetalForce = mass * centripetalAcceleration;
	const angularSpeed = (2 * Math.PI) / input.period;
	checkFinite([["speed", speed], ["centripetal acceleration", centripetalAcceleration]], findings);
	return solve(
		{ centripetalAcceleration, centripetalForce, period: input.period, angularSpeed },
		["The path is a circle of constant radius.", "The motion is uniform, so the period is constant.", "The centripetal force is the net inward force.", "The object is treated as a point particle."],
		findings
	);
}
export interface SpringForceInput {
	readonly springConstant: number;
	readonly displacement: number;
}
export interface SpringForceResult {
	readonly force: number;
	readonly magnitude: number;
}
export function springForce(input: SpringForceInput): PhysicsSolution<SpringForceResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["spring constant", input.springConstant], ["displacement", input.displacement]], findings);
	checkPositive([["spring constant", input.springConstant]], findings);
	const force = -input.springConstant * input.displacement;
	const size = Math.abs(force);
	checkFinite([["spring force", force]], findings);
	return solve({ force, magnitude: size }, ["The spring obeys Hooke's law within its elastic limit.", "The displacement is measured from the relaxed length.", "The spring is massless."], findings);
}
export interface ThirdLawPairResult {
	readonly forceOnA: Vector2;
	readonly forceOnB: Vector2;
}
export function thirdLawPair(forceOnA: Vector2): PhysicsSolution<ThirdLawPairResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["force x", forceOnA.x], ["force y", forceOnA.y]], findings);
	const forceOnB = scaleVector(forceOnA, -1);
	return solve({ forceOnA, forceOnB }, ["The forces act on different objects.", "The forces are equal in magnitude and opposite in direction.", "The forces are simultaneous and of the same type."], findings);
}
