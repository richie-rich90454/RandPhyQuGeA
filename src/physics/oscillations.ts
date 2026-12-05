import { GRAVITY } from "./types";
import { checkFinite, checkPositive, errorFinding, solve, warningFinding, type PhysicsSolution, type ValidationFinding } from "./validation";
export interface MassSpringInput {
	readonly mass: number;
	readonly springConstant: number;
	readonly amplitude: number;
}
export interface MassSpringResult {
	readonly angularFrequency: number;
	readonly period: number;
	readonly frequency: number;
	readonly maxSpeed: number;
	readonly maxAcceleration: number;
	readonly totalEnergy: number;
}
export function massSpringSHM(input: MassSpringInput): PhysicsSolution<MassSpringResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass], ["spring constant", input.springConstant], ["amplitude", input.amplitude]], findings);
	checkPositive([["mass", input.mass], ["spring constant", input.springConstant]], findings);
	checkPositive([["amplitude", input.amplitude]], findings, true);
	const angularFrequency = Math.sqrt(input.springConstant / input.mass);
	const period = (2 * Math.PI) / angularFrequency;
	const frequency = 1 / period;
	const maxSpeed = input.amplitude * angularFrequency;
	const maxAcceleration = input.amplitude * angularFrequency * angularFrequency;
	const totalEnergy = 0.5 * input.springConstant * input.amplitude * input.amplitude;
	if (input.amplitude === 0) findings.push(warningFinding("ZERO_AMPLITUDE", "A zero amplitude leaves the oscillator at equilibrium."));
	checkFinite([["period", period], ["maximum speed", maxSpeed], ["total energy", totalEnergy]], findings);
	return solve(
		{ angularFrequency, period, frequency, maxSpeed, maxAcceleration, totalEnergy },
		["The spring obeys Hooke's law and is massless.", "The mass moves on a frictionless surface or vertically about equilibrium.", "The oscillation is undamped.", "The small-angle approximation is not needed for a mass-spring oscillator."],
		findings
	);
}
export interface PendulumInput {
	readonly length: number;
	readonly gravity?: number;
	readonly amplitudeDeg?: number;
}
export interface PendulumResult {
	readonly angularFrequency: number;
	readonly period: number;
	readonly frequency: number;
}
export function pendulumSHM(input: PendulumInput): PhysicsSolution<PendulumResult> {
	const gravity = input.gravity ?? GRAVITY;
	const amplitudeDeg = input.amplitudeDeg ?? 5;
	const findings: ValidationFinding[] = [];
	checkFinite([["length", input.length], ["gravity", gravity], ["amplitude", amplitudeDeg]], findings);
	checkPositive([["length", input.length], ["gravity", gravity]], findings);
	checkPositive([["amplitude", amplitudeDeg]], findings, true);
	if (amplitudeDeg > 90) findings.push(errorFinding("AMPLITUDE_TOO_LARGE", "A pendulum released beyond 90° cannot be modeled by the small-angle simple pendulum."));
	else if (amplitudeDeg > 10) findings.push(warningFinding("SMALL_ANGLE", "The small-angle approximation loses accuracy above about 10°."));
	const angularFrequency = Math.sqrt(gravity / input.length);
	const period = (2 * Math.PI) / angularFrequency;
	const frequency = 1 / period;
	checkFinite([["period", period], ["frequency", frequency]], findings);
	return solve(
		{ angularFrequency, period, frequency },
		["The pendulum is a point mass on a massless inextensible string.", "The amplitude is small enough for sin θ ≈ θ.", "Air resistance and pivot friction are neglected.", "The period is independent of mass and amplitude in the small-angle limit."],
		findings
	);
}
export interface ShmStateInput {
	readonly amplitude: number;
	readonly angularFrequency: number;
	readonly time: number;
	readonly phase?: number;
	readonly mass?: number;
}
export interface ShmStateResult {
	readonly displacement: number;
	readonly velocity: number;
	readonly acceleration: number;
	readonly kineticEnergy: number;
	readonly potentialEnergy: number;
	readonly totalEnergy: number;
}
export function shmState(input: ShmStateInput): PhysicsSolution<ShmStateResult> {
	const phase = input.phase ?? 0;
	const mass = input.mass ?? 1;
	const findings: ValidationFinding[] = [];
	checkFinite([["amplitude", input.amplitude], ["angular frequency", input.angularFrequency], ["time", input.time], ["phase", phase], ["mass", mass]], findings);
	checkPositive([["amplitude", input.amplitude], ["angular frequency", input.angularFrequency], ["mass", mass]], findings, true);
	const angle = input.angularFrequency * input.time + phase;
	const displacement = input.amplitude * Math.cos(angle);
	const velocity = -input.amplitude * input.angularFrequency * Math.sin(angle);
	const acceleration = -input.angularFrequency * input.angularFrequency * displacement;
	const springConstant = mass * input.angularFrequency * input.angularFrequency;
	const potentialEnergy = 0.5 * springConstant * displacement * displacement;
	const totalEnergy = 0.5 * springConstant * input.amplitude * input.amplitude;
	const kineticEnergy = Math.max(0, totalEnergy - potentialEnergy);
	checkFinite([["displacement", displacement], ["velocity", velocity], ["total energy", totalEnergy]], findings);
	return solve(
		{ displacement, velocity, acceleration, kineticEnergy, potentialEnergy, totalEnergy },
		["The motion follows x(t) = A cos(ωt + φ).", "The oscillator has a single natural frequency.", "Energy is measured with the equilibrium position as the zero of potential energy."],
		findings
	);
}
export interface ShmEnergyInput {
	readonly mass: number;
	readonly springConstant: number;
	readonly amplitude: number;
	readonly displacement: number;
}
export interface ShmEnergyResult {
	readonly potentialEnergy: number;
	readonly kineticEnergy: number;
	readonly totalEnergy: number;
	readonly speed: number;
}
export function shmEnergy(input: ShmEnergyInput): PhysicsSolution<ShmEnergyResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass], ["spring constant", input.springConstant], ["amplitude", input.amplitude], ["displacement", input.displacement]], findings);
	checkPositive([["mass", input.mass], ["spring constant", input.springConstant]], findings);
	checkPositive([["amplitude", input.amplitude]], findings, true);
	if (Math.abs(input.displacement) > input.amplitude + 1e-12) findings.push(errorFinding("DISPLACEMENT_OUTSIDE_AMPLITUDE", "The displacement exceeds the amplitude, which is not reachable by this oscillator."));
	const potentialEnergy = 0.5 * input.springConstant * input.displacement * input.displacement;
	const totalEnergy = 0.5 * input.springConstant * input.amplitude * input.amplitude;
	const kineticEnergy = Math.max(0, totalEnergy - potentialEnergy);
	const speed = Math.sqrt((2 * kineticEnergy) / input.mass);
	checkFinite([["potential energy", potentialEnergy], ["total energy", totalEnergy], ["speed", speed]], findings);
	return solve(
		{ potentialEnergy, kineticEnergy, totalEnergy, speed },
		["The oscillator is undamped.", "The spring is ideal and massless.", "The equilibrium position is the zero of spring potential energy.", "Energy is conserved."],
		findings
	);
}
