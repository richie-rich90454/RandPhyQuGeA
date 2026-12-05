import { GRAVITY, magnitude, vector2, type Vector2 } from "./types";
import { checkFinite, checkPositive, errorFinding, solve, warningFinding, type PhysicsSolution, type ValidationFinding } from "./validation";
export interface Kinematics1DInput {
	readonly initialVelocity: number;
	readonly acceleration: number;
	readonly time: number;
}
export interface Kinematics1DResult {
	readonly finalVelocity: number;
	readonly displacement: number;
	readonly averageVelocity: number;
}
export function solveKinematics1D(input: Kinematics1DInput): PhysicsSolution<Kinematics1DResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["initial velocity", input.initialVelocity], ["acceleration", input.acceleration], ["time", input.time]], findings);
	checkPositive([["time", input.time]], findings, true);
	if (input.time === 0) findings.push(warningFinding("TIME_ZERO", "A zero time interval produces no displacement or velocity change."));
	const finalVelocity = input.initialVelocity + input.acceleration * input.time;
	const displacement = input.initialVelocity * input.time + 0.5 * input.acceleration * input.time * input.time;
	const averageVelocity = 0.5 * (input.initialVelocity + finalVelocity);
	const result = { finalVelocity, displacement, averageVelocity };
	checkFinite([["final velocity", finalVelocity], ["displacement", displacement], ["average velocity", averageVelocity]], findings);
	return solve(result, ["Constant acceleration along a fixed straight-line axis.", "The object is treated as a point particle.", "Signs encode direction on the chosen axis."], findings);
}
export interface TimeForDisplacementInput {
	readonly initialVelocity: number;
	readonly acceleration: number;
	readonly displacement: number;
}
export interface TimeForDisplacementResult {
	readonly time: number;
	readonly finalVelocity: number;
}
export function timeForDisplacement(input: TimeForDisplacementInput): PhysicsSolution<TimeForDisplacementResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["initial velocity", input.initialVelocity], ["acceleration", input.acceleration], ["displacement", input.displacement]], findings);
	let time: number;
	if (Math.abs(input.acceleration) < 1e-12) {
		if (Math.abs(input.initialVelocity) < 1e-12) {
			findings.push(errorFinding("TIME_UNDETERMINED", "With zero acceleration and zero initial velocity, the displacement cannot determine a time."));
			time = Number.NaN;
		} else {
			time = input.displacement / input.initialVelocity;
		}
	} else {
		const discriminant = input.initialVelocity * input.initialVelocity + 2 * input.acceleration * input.displacement;
		if (discriminant < 0) {
			findings.push(errorFinding("TIME_NO_REAL_ROOT", "The requested displacement is not reached for these initial conditions; the quadratic has no real time."));
			time = Number.NaN;
		} else {
			const root = Math.sqrt(discriminant);
			const first = (-input.initialVelocity + root) / input.acceleration;
			const second = (-input.initialVelocity - root) / input.acceleration;
			const candidates = [first, second].filter((entry) => Number.isFinite(entry) && entry >= -1e-12).sort((a, b) => a - b);
			if (candidates.length === 0) {
				findings.push(errorFinding("TIME_NEGATIVE", "Both mathematical roots are negative, so the displacement occurs only in the past."));
				time = Number.NaN;
			} else {
				time = Math.max(0, candidates[0]!);
			}
		}
	}
	if (Number.isFinite(time) && time < 0) findings.push(errorFinding("TIME_NEGATIVE", "The elapsed time cannot be negative."));
	const finalVelocity = Number.isFinite(time) ? input.initialVelocity + input.acceleration * time : Number.NaN;
	checkFinite([["time", time], ["final velocity", finalVelocity]], findings);
	return solve({ time, finalVelocity }, ["Constant acceleration along a fixed straight-line axis.", "The earliest nonnegative time is selected.", "The object is treated as a point particle."], findings);
}
export interface FreeFallInput {
	readonly height: number;
	readonly initialVelocity?: number;
	readonly gravity?: number;
}
export interface FreeFallResult {
	readonly time: number;
	readonly finalVelocity: number;
	readonly finalSpeed: number;
}
export function freeFall(input: FreeFallInput): PhysicsSolution<FreeFallResult> {
	const gravity = input.gravity ?? GRAVITY;
	const initialVelocity = input.initialVelocity ?? 0;
	const findings: ValidationFinding[] = [];
	checkFinite([["height", input.height], ["initial velocity", initialVelocity], ["gravity", gravity]], findings);
	checkPositive([["gravity", gravity]], findings);
	checkPositive([["height", input.height]], findings, true);
	const time = (-initialVelocity + Math.sqrt(initialVelocity * initialVelocity + 2 * gravity * input.height)) / gravity;
	const finalVelocity = initialVelocity + gravity * time;
	const finalSpeed = Math.abs(finalVelocity);
	if (input.height === 0 && initialVelocity === 0) findings.push(warningFinding("NO_FALL", "The object starts at the reference level with no vertical velocity, so no fall occurs."));
	checkFinite([["time", time], ["final velocity", finalVelocity]], findings);
	return solve({ time, finalVelocity, finalSpeed }, ["Downward is positive.", "Air resistance is neglected.", "Gravity is uniform over the fall.", "The object is treated as a point particle."], findings);
}
export interface ProjectileInput {
	readonly speed: number;
	readonly angleDeg: number;
	readonly height?: number;
	readonly gravity?: number;
}
export interface ProjectileResult {
	readonly flightTime: number;
	readonly range: number;
	readonly maxHeight: number;
	readonly impactSpeed: number;
	readonly impactAngleDeg: number;
	readonly horizontalVelocity: number;
	readonly initialVerticalVelocity: number;
}
export function projectileMotion(input: ProjectileInput): PhysicsSolution<ProjectileResult> {
	const gravity = input.gravity ?? GRAVITY;
	const height = input.height ?? 0;
	const findings: ValidationFinding[] = [];
	checkFinite([["speed", input.speed], ["angle", input.angleDeg], ["height", height], ["gravity", gravity]], findings);
	checkPositive([["speed", input.speed], ["gravity", gravity]], findings);
	checkPositive([["height", height]], findings, true);
	if (input.angleDeg < 0 || input.angleDeg > 90) findings.push(errorFinding("ANGLE_OUT_OF_RANGE", "The launch angle must lie between 0° and 90° for this projectile model."));
	const radians = (input.angleDeg * Math.PI) / 180;
	const horizontalVelocity = input.speed * Math.cos(radians);
	const initialVerticalVelocity = input.speed * Math.sin(radians);
	const flightTime = (initialVerticalVelocity + Math.sqrt(initialVerticalVelocity * initialVerticalVelocity + 2 * gravity * height)) / gravity;
	const range = horizontalVelocity * flightTime;
	const maxHeight = height + (initialVerticalVelocity > 0 ? (initialVerticalVelocity * initialVerticalVelocity) / (2 * gravity) : 0);
	const impactVerticalVelocity = initialVerticalVelocity - gravity * flightTime;
	const impactSpeed = Math.hypot(horizontalVelocity, impactVerticalVelocity);
	const impactAngleDeg = Math.atan2(Math.abs(impactVerticalVelocity), Math.abs(horizontalVelocity)) * (180 / Math.PI);
	if (input.speed === 0) findings.push(warningFinding("ZERO_LAUNCH_SPEED", "A zero launch speed leaves the projectile in free fall at the launch point."));
	if (height === 0 && Math.abs(input.angleDeg) < 1e-9) findings.push(warningFinding("ZERO_FLIGHT", "A horizontal launch from ground level lands immediately."));
	checkFinite([["flight time", flightTime], ["range", range], ["maximum height", maxHeight], ["impact speed", impactSpeed]], findings);
	return solve(
		{ flightTime, range, maxHeight, impactSpeed, impactAngleDeg, horizontalVelocity, initialVerticalVelocity },
		["Air resistance and wind are neglected.", "Gravity is uniform and points downward.", "The projectile is a point particle.", "The launch point is the origin and the landing surface is at height zero."],
		findings
	);
}
export interface RelativeVelocityInput {
	readonly objectVelocity: Vector2;
	readonly frameVelocity: Vector2;
}
export interface RelativeVelocityResult {
	readonly relativeVelocity: Vector2;
	readonly speed: number;
	readonly directionDeg: number;
}
export function relativeVelocity(input: RelativeVelocityInput): PhysicsSolution<RelativeVelocityResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["object velocity x", input.objectVelocity.x], ["object velocity y", input.objectVelocity.y], ["frame velocity x", input.frameVelocity.x], ["frame velocity y", input.frameVelocity.y]], findings);
	const relative = vector2(input.objectVelocity.x - input.frameVelocity.x, input.objectVelocity.y - input.frameVelocity.y);
	const speed = magnitude(relative);
	const directionDeg = Math.atan2(relative.y, relative.x) * (180 / Math.PI);
	checkFinite([["relative speed", speed], ["relative direction", directionDeg]], findings);
	return solve({ relativeVelocity: relative, speed, directionDeg }, ["The observer frame moves at constant velocity relative to the ground frame.", "Velocities add as vectors; no relativistic correction is needed.", "Both frames are inertial."], findings);
}
export interface RelativeVelocity1DInput {
	readonly objectVelocity: number;
	readonly frameVelocity: number;
}
export interface RelativeVelocity1DResult {
	readonly relativeVelocity: number;
	readonly relativeSpeed: number;
}
export function relativeVelocity1D(input: RelativeVelocity1DInput): PhysicsSolution<RelativeVelocity1DResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["object velocity", input.objectVelocity], ["frame velocity", input.frameVelocity]], findings);
	const relative = input.objectVelocity - input.frameVelocity;
	checkFinite([["relative velocity", relative]], findings);
	return solve({ relativeVelocity: relative, relativeSpeed: Math.abs(relative) }, ["Motion is along one axis.", "The observer frame is inertial and moves at constant velocity.", "Signs encode direction."], findings);
}
