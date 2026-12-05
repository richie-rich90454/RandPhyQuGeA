import { GRAVITY } from "./types";
import { checkAngle, checkFinite, checkPositive, errorFinding, solve, warningFinding, type PhysicsSolution, type ValidationFinding } from "./validation";
export interface RotationalKinematicsInput {
	readonly initialAngularVelocity: number;
	readonly angularAcceleration: number;
	readonly time: number;
}
export interface RotationalKinematicsResult {
	readonly finalAngularVelocity: number;
	readonly angularDisplacement: number;
	readonly averageAngularVelocity: number;
}
export function rotationalKinematics(input: RotationalKinematicsInput): PhysicsSolution<RotationalKinematicsResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["initial angular velocity", input.initialAngularVelocity], ["angular acceleration", input.angularAcceleration], ["time", input.time]], findings);
	checkPositive([["time", input.time]], findings, true);
	const finalAngularVelocity = input.initialAngularVelocity + input.angularAcceleration * input.time;
	const angularDisplacement = input.initialAngularVelocity * input.time + 0.5 * input.angularAcceleration * input.time * input.time;
	const averageAngularVelocity = 0.5 * (input.initialAngularVelocity + finalAngularVelocity);
	checkFinite([["final angular velocity", finalAngularVelocity], ["angular displacement", angularDisplacement]], findings);
	return solve(
		{ finalAngularVelocity, angularDisplacement, averageAngularVelocity },
		["Angular acceleration is constant.", "The body rotates about a fixed axis.", "Angles are measured in radians."],
		findings
	);
}
export interface TorqueInput {
	readonly force: number;
	readonly radius: number;
	readonly angleDeg: number;
}
export interface TorqueResult {
	readonly torque: number;
	readonly leverArm: number;
}
export function torque(input: TorqueInput): PhysicsSolution<TorqueResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["force", input.force], ["radius", input.radius], ["angle", input.angleDeg]], findings);
	checkPositive([["radius", input.radius]], findings, true);
	checkAngle(input.angleDeg, findings, "angle between radius and force", 0, 180, true);
	const radians = (input.angleDeg * Math.PI) / 180;
	const leverArm = input.radius * Math.sin(radians);
	const value = input.force * leverArm;
	checkFinite([["torque", value]], findings);
	return solve({ torque: value, leverArm }, ["Torque is positive counterclockwise by convention.", "The force lies in the plane of rotation.", "The pivot is fixed."], findings);
}
export type InertiaShape = "point" | "hoop" | "disk" | "solid-sphere" | "hollow-sphere" | "rod-center" | "rod-end";
export interface MomentOfInertiaInput {
	readonly shape: InertiaShape;
	readonly mass: number;
	readonly radius?: number;
	readonly length?: number;
}
export interface MomentOfInertiaResult {
	readonly momentOfInertia: number;
	readonly formula: string;
	readonly shape: InertiaShape;
}
export function momentOfInertia(input: MomentOfInertiaInput): PhysicsSolution<MomentOfInertiaResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass]], findings);
	checkPositive([["mass", input.mass]], findings);
	let value: number;
	let formula: string;
	switch (input.shape) {
		case "point": {
			const radius = input.radius ?? Number.NaN;
			checkFinite([["radius", radius]], findings);
			checkPositive([["radius", radius]], findings);
			value = input.mass * radius * radius;
			formula = "m*r^2";
			break;
		}
		case "hoop": {
			const radius = input.radius ?? Number.NaN;
			checkFinite([["radius", radius]], findings);
			checkPositive([["radius", radius]], findings);
			value = input.mass * radius * radius;
			formula = "m*r^2";
			break;
		}
		case "disk": {
			const radius = input.radius ?? Number.NaN;
			checkFinite([["radius", radius]], findings);
			checkPositive([["radius", radius]], findings);
			value = 0.5 * input.mass * radius * radius;
			formula = "(1/2)*m*r^2";
			break;
		}
		case "solid-sphere": {
			const radius = input.radius ?? Number.NaN;
			checkFinite([["radius", radius]], findings);
			checkPositive([["radius", radius]], findings);
			value = (2 / 5) * input.mass * radius * radius;
			formula = "(2/5)*m*r^2";
			break;
		}
		case "hollow-sphere": {
			const radius = input.radius ?? Number.NaN;
			checkFinite([["radius", radius]], findings);
			checkPositive([["radius", radius]], findings);
			value = (2 / 3) * input.mass * radius * radius;
			formula = "(2/3)*m*r^2";
			break;
		}
		case "rod-center": {
			const length = input.length ?? Number.NaN;
			checkFinite([["length", length]], findings);
			checkPositive([["length", length]], findings);
			value = (1 / 12) * input.mass * length * length;
			formula = "(1/12)*m*L^2";
			break;
		}
		case "rod-end": {
			const length = input.length ?? Number.NaN;
			checkFinite([["length", length]], findings);
			checkPositive([["length", length]], findings);
			value = (1 / 3) * input.mass * length * length;
			formula = "(1/3)*m*L^2";
			break;
		}
		default:
			findings.push(errorFinding("INERTIA_SHAPE", "The requested shape is not supported."));
			value = Number.NaN;
			formula = "unknown";
	}
	checkFinite([["moment of inertia", value]], findings);
	return solve(
		{ momentOfInertia: value, formula, shape: input.shape },
		["The body is rigid and has uniform density.", "The axis is fixed and passes through the stated point.", "The standard shape formulas apply without deformation."],
		findings
	);
}
export interface RotationalEquilibriumInput {
	readonly torques: readonly number[];
}
export interface RotationalEquilibriumResult {
	readonly netTorque: number;
	readonly totalAbsoluteTorque: number;
	readonly balanced: boolean;
}
export function rotationalEquilibrium(input: RotationalEquilibriumInput): PhysicsSolution<RotationalEquilibriumResult> {
	const findings: ValidationFinding[] = [];
	if (input.torques.length === 0) findings.push(warningFinding("NO_TORQUES", "No torques are listed, so the net torque is zero."));
	let net = 0;
	let totalAbsolute = 0;
	for (const entry of input.torques) {
		checkFinite([["torque", entry]], findings);
		net += entry;
		totalAbsolute += Math.abs(entry);
	}
	const balanced = Math.abs(net) <= 1e-9 * Math.max(1, totalAbsolute);
	if (!balanced) findings.push(warningFinding("NOT_BALANCED", "The net torque is not zero, so the body is not in rotational equilibrium."));
	checkFinite([["net torque", net]], findings);
	return solve({ netTorque: net, totalAbsoluteTorque: totalAbsolute, balanced }, ["Counterclockwise torques are positive.", "The body is rigid and the axis is fixed.", "All forces lie in the plane perpendicular to the axis."], findings);
}
export interface RotationalSecondLawInput {
	readonly netTorque: number;
	readonly momentOfInertia: number;
}
export interface RotationalSecondLawResult {
	readonly angularAcceleration: number;
}
export function newtonsSecondLawForRotation(input: RotationalSecondLawInput): PhysicsSolution<RotationalSecondLawResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["net torque", input.netTorque], ["moment of inertia", input.momentOfInertia]], findings);
	checkPositive([["moment of inertia", input.momentOfInertia]], findings);
	const value = input.netTorque / input.momentOfInertia;
	checkFinite([["angular acceleration", value]], findings);
	return solve({ angularAcceleration: value }, ["The body rotates about a fixed axis.", "The moment of inertia is constant.", "Net torque and angular acceleration have the same sign convention."], findings);
}
export interface RollingMotionInput {
	readonly radius: number;
	readonly mass: number;
	readonly shape: InertiaShape;
	readonly speed: number;
}
export interface RollingMotionResult {
	readonly angularSpeed: number;
	readonly momentOfInertia: number;
	readonly translationalKineticEnergy: number;
	readonly rotationalKineticEnergy: number;
	readonly totalKineticEnergy: number;
	readonly inertiaRatio: number;
}
export function rollingMotion(input: RollingMotionInput): PhysicsSolution<RollingMotionResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["radius", input.radius], ["mass", input.mass], ["speed", input.speed]], findings);
	checkPositive([["radius", input.radius], ["mass", input.mass]], findings);
	checkPositive([["speed", input.speed]], findings, true);
	const inertia = momentOfInertia({ shape: input.shape, mass: input.mass, radius: input.radius });
	findings.push(...inertia.findings);
	const moment = inertia.result.momentOfInertia;
	const angularSpeed = input.speed / input.radius;
	const translational = 0.5 * input.mass * input.speed * input.speed;
	const rotational = 0.5 * moment * angularSpeed * angularSpeed;
	const total = translational + rotational;
	const ratio = moment / (input.mass * input.radius * input.radius);
	checkFinite([["angular speed", angularSpeed], ["total kinetic energy", total]], findings);
	return solve(
		{ angularSpeed, momentOfInertia: moment, translationalKineticEnergy: translational, rotationalKineticEnergy: rotational, totalKineticEnergy: total, inertiaRatio: ratio },
		["Rolling without slipping means v = ωr.", "The surface is horizontal and stationary.", "The body is rigid and rolls about its center of mass.", "Static friction does no work in ideal rolling."],
		findings
	);
}
export interface RollingFromHeightInput {
	readonly shape: InertiaShape;
	readonly height: number;
	readonly radius: number;
	readonly mass: number;
	readonly gravity?: number;
}
export interface RollingFromHeightResult {
	readonly speed: number;
	readonly angularSpeed: number;
	readonly totalKineticEnergy: number;
	readonly inertiaRatio: number;
}
export function rollingFromHeight(input: RollingFromHeightInput): PhysicsSolution<RollingFromHeightResult> {
	const gravity = input.gravity ?? GRAVITY;
	const findings: ValidationFinding[] = [];
	checkFinite([["height", input.height], ["radius", input.radius], ["mass", input.mass], ["gravity", gravity]], findings);
	checkPositive([["radius", input.radius], ["mass", input.mass], ["gravity", gravity]], findings);
	checkPositive([["height", input.height]], findings, true);
	const inertia = momentOfInertia({ shape: input.shape, mass: input.mass, radius: input.radius });
	findings.push(...inertia.findings);
	const ratio = inertia.result.momentOfInertia / (input.mass * input.radius * input.radius);
	const speed = Math.sqrt((2 * gravity * input.height) / (1 + ratio));
	const angularSpeed = speed / input.radius;
	const total = input.mass * gravity * input.height;
	checkFinite([["speed", speed], ["angular speed", angularSpeed]], findings);
	return solve(
		{ speed, angularSpeed, totalKineticEnergy: total, inertiaRatio: ratio },
		["The body starts from rest and rolls without slipping.", "Mechanical energy is conserved.", "The incline is straight and static friction does no work.", "The body is rigid and uniform."],
		findings
	);
}
export interface AngularMomentumInput {
	readonly momentOfInertia: number;
	readonly angularVelocity: number;
}
export interface AngularMomentumResult {
	readonly angularMomentum: number;
	readonly rotationalKineticEnergy: number;
}
export function angularMomentum(input: AngularMomentumInput): PhysicsSolution<AngularMomentumResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["moment of inertia", input.momentOfInertia], ["angular velocity", input.angularVelocity]], findings);
	checkPositive([["moment of inertia", input.momentOfInertia]], findings);
	const momentum = input.momentOfInertia * input.angularVelocity;
	const energy = 0.5 * input.momentOfInertia * input.angularVelocity * input.angularVelocity;
	checkFinite([["angular momentum", momentum], ["rotational kinetic energy", energy]], findings);
	return solve({ angularMomentum: momentum, rotationalKineticEnergy: energy }, ["The body rotates about a fixed axis.", "The moment of inertia is constant.", "The axis direction is fixed."], findings);
}
export interface AngularMomentumConservationInput {
	readonly initialInertia: number;
	readonly initialAngularVelocity: number;
	readonly finalInertia: number;
}
export interface AngularMomentumConservationResult {
	readonly angularMomentum: number;
	readonly finalAngularVelocity: number;
	readonly initialKineticEnergy: number;
	readonly finalKineticEnergy: number;
	readonly energyChange: number;
}
export function angularMomentumConservation(input: AngularMomentumConservationInput): PhysicsSolution<AngularMomentumConservationResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["initial inertia", input.initialInertia], ["initial angular velocity", input.initialAngularVelocity], ["final inertia", input.finalInertia]], findings);
	checkPositive([["initial inertia", input.initialInertia], ["final inertia", input.finalInertia]], findings);
	const momentum = input.initialInertia * input.initialAngularVelocity;
	const finalAngularVelocity = momentum / input.finalInertia;
	const initialEnergy = 0.5 * input.initialInertia * input.initialAngularVelocity * input.initialAngularVelocity;
	const finalEnergy = 0.5 * input.finalInertia * finalAngularVelocity * finalAngularVelocity;
	const energyChange = finalEnergy - initialEnergy;
	if (!Number.isFinite(finalEnergy) || finalEnergy < 0) findings.push(errorFinding("ENERGY_INVALID", "The final rotational kinetic energy must be finite and nonnegative."));
	checkFinite([["angular momentum", momentum], ["final angular velocity", finalAngularVelocity]], findings);
	return solve(
		{ angularMomentum: momentum, finalAngularVelocity, initialKineticEnergy: initialEnergy, finalKineticEnergy: finalEnergy, energyChange },
		["The net external torque about the axis is zero.", "The body is rigid within each configuration.", "Internal forces change the moment of inertia but not the angular momentum.", "The axis is fixed."],
		findings
	);
}
