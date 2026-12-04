import { GRAVITY } from "./types";
import { checkFinite, checkPositive, errorFinding, solve, warningFinding, type PhysicsSolution, type ValidationFinding } from "./validation";
export interface KineticEnergyInput {
	readonly mass: number;
	readonly speed: number;
}
export interface KineticEnergyResult {
	readonly kineticEnergy: number;
}
export function kineticEnergy(input: KineticEnergyInput): PhysicsSolution<KineticEnergyResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass], ["speed", input.speed]], findings);
	checkPositive([["mass", input.mass]], findings);
	const energy = 0.5 * input.mass * input.speed * input.speed;
	checkFinite([["kinetic energy", energy]], findings);
	return solve({ kineticEnergy: energy }, ["Kinetic energy uses the speed squared, so direction does not matter.", "The object is treated as a point particle."], findings);
}
export interface WorkInput {
	readonly force: number;
	readonly displacement: number;
	readonly angleDeg?: number;
}
export interface WorkResult {
	readonly work: number;
	readonly parallelForce: number;
}
export function workDone(input: WorkInput): PhysicsSolution<WorkResult> {
	const angleDeg = input.angleDeg ?? 0;
	const findings: ValidationFinding[] = [];
	checkFinite([["force", input.force], ["displacement", input.displacement], ["angle", angleDeg]], findings);
	if (angleDeg < 0 || angleDeg > 180) findings.push(warningFinding("WORK_ANGLE", "The angle between force and displacement is normally between 0° and 180°."));
	const radians = (angleDeg * Math.PI) / 180;
	const parallelForce = input.force * Math.cos(radians);
	const work = parallelForce * input.displacement;
	checkFinite([["work", work], ["parallel force", parallelForce]], findings);
	return solve({ work, parallelForce }, ["The force is constant during the displacement.", "Displacement is measured along the object's path.", "Only the force component along the displacement does work."], findings);
}
export interface PotentialEnergyInput {
	readonly mass: number;
	readonly height: number;
	readonly gravity?: number;
}
export interface PotentialEnergyResult {
	readonly potentialEnergy: number;
}
export function gravitationalPotentialEnergy(input: PotentialEnergyInput): PhysicsSolution<PotentialEnergyResult> {
	const gravity = input.gravity ?? GRAVITY;
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass], ["height", input.height], ["gravity", gravity]], findings);
	checkPositive([["mass", input.mass], ["gravity", gravity]], findings);
	const energy = input.mass * gravity * input.height;
	checkFinite([["potential energy", energy]], findings);
	return solve({ potentialEnergy: energy }, ["The reference height has zero gravitational potential energy.", "Gravity is uniform.", "The system is the object and Earth."], findings);
}
export interface SpringPotentialInput {
	readonly springConstant: number;
	readonly displacement: number;
}
export interface SpringPotentialResult {
	readonly potentialEnergy: number;
}
export function springPotentialEnergy(input: SpringPotentialInput): PhysicsSolution<SpringPotentialResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["spring constant", input.springConstant], ["displacement", input.displacement]], findings);
	checkPositive([["spring constant", input.springConstant]], findings);
	const energy = 0.5 * input.springConstant * input.displacement * input.displacement;
	checkFinite([["spring potential energy", energy]], findings);
	return solve({ potentialEnergy: energy }, ["The spring obeys Hooke's law.", "The displacement is measured from the relaxed length.", "The spring is massless."], findings);
}
export interface EnergyConservationInput {
	readonly mass: number;
	readonly initialSpeed?: number;
	readonly finalSpeed?: number;
	readonly initialHeight: number;
	readonly finalHeight: number;
	readonly nonconservativeWork?: number;
	readonly springConstant?: number;
	readonly initialSpringDisplacement?: number;
	readonly finalSpringDisplacement?: number;
	readonly gravity?: number;
}
export interface EnergyConservationResult {
	readonly initialEnergy: number;
	readonly finalEnergy: number;
	readonly finalSpeed: number;
	readonly initialKineticEnergy: number;
	readonly finalKineticEnergy: number;
	readonly initialPotentialEnergy: number;
	readonly finalPotentialEnergy: number;
}
export function energyConservation(input: EnergyConservationInput): PhysicsSolution<EnergyConservationResult> {
	const gravity = input.gravity ?? GRAVITY;
	const initialSpeed = input.initialSpeed ?? 0;
	const nonconservativeWork = input.nonconservativeWork ?? 0;
	const springConstant = input.springConstant ?? 0;
	const initialSpringDisplacement = input.initialSpringDisplacement ?? 0;
	const finalSpringDisplacement = input.finalSpringDisplacement ?? 0;
	const findings: ValidationFinding[] = [];
	checkFinite(
		[
			["mass", input.mass],
			["initial speed", initialSpeed],
			["initial height", input.initialHeight],
			["final height", input.finalHeight],
			["nonconservative work", nonconservativeWork],
			["spring constant", springConstant],
			["initial spring displacement", initialSpringDisplacement],
			["final spring displacement", finalSpringDisplacement],
			["gravity", gravity]
		],
		findings
	);
	checkPositive([["mass", input.mass], ["gravity", gravity]], findings);
	checkPositive([["spring constant", springConstant]], findings, true);
	const initialKineticEnergy = 0.5 * input.mass * initialSpeed * initialSpeed;
	const initialPotentialEnergy = input.mass * gravity * input.initialHeight + 0.5 * springConstant * initialSpringDisplacement * initialSpringDisplacement;
	const finalPotentialEnergy = input.mass * gravity * input.finalHeight + 0.5 * springConstant * finalSpringDisplacement * finalSpringDisplacement;
	const initialEnergy = initialKineticEnergy + initialPotentialEnergy;
	const finalEnergy = initialEnergy + nonconservativeWork;
	const finalKineticEnergy = finalEnergy - finalPotentialEnergy;
	let finalSpeed: number;
	if (input.finalSpeed !== undefined) {
		finalSpeed = input.finalSpeed;
		const expectedKinetic = 0.5 * input.mass * finalSpeed * finalSpeed;
		const discrepancy = Math.abs(expectedKinetic - finalKineticEnergy);
		if (discrepancy > 1e-6 * Math.max(1, Math.abs(expectedKinetic), Math.abs(finalKineticEnergy))) {
			findings.push(errorFinding("ENERGY_INCONSISTENT", "The supplied final speed is inconsistent with the stated energy balance."));
		}
	} else if (finalKineticEnergy < -1e-9 * Math.max(1, Math.abs(finalEnergy))) {
		findings.push(errorFinding("ENERGY_INSUFFICIENT", "The system cannot reach the final state with the available energy."));
		finalSpeed = Number.NaN;
	} else {
		finalSpeed = Math.sqrt((2 * Math.max(0, finalKineticEnergy)) / input.mass);
	}
	checkFinite([["initial energy", initialEnergy], ["final energy", finalEnergy], ["final speed", finalSpeed]], findings);
	return solve(
		{ initialEnergy, finalEnergy, finalSpeed, initialKineticEnergy, finalKineticEnergy, initialPotentialEnergy, finalPotentialEnergy },
		["Nonconservative work is the work done by forces other than gravity and the ideal spring.", "Mechanical energy is conserved when that work is zero.", "The object is treated as a point particle.", "Gravity is uniform and the spring is ideal."],
		findings
	);
}
export interface WorkEnergyBalanceInput {
	readonly mass: number;
	readonly initialSpeed: number;
	readonly finalSpeed: number;
	readonly initialHeight: number;
	readonly finalHeight: number;
	readonly gravity?: number;
}
export interface WorkEnergyBalanceResult {
	readonly changeInKineticEnergy: number;
	readonly changeInPotentialEnergy: number;
	readonly requiredNonconservativeWork: number;
}
export function workEnergyBalance(input: WorkEnergyBalanceInput): PhysicsSolution<WorkEnergyBalanceResult> {
	const gravity = input.gravity ?? GRAVITY;
	const findings: ValidationFinding[] = [];
	checkFinite([["mass", input.mass], ["initial speed", input.initialSpeed], ["final speed", input.finalSpeed], ["initial height", input.initialHeight], ["final height", input.finalHeight], ["gravity", gravity]], findings);
	checkPositive([["mass", input.mass], ["gravity", gravity]], findings);
	const changeInKineticEnergy = 0.5 * input.mass * (input.finalSpeed * input.finalSpeed - input.initialSpeed * input.initialSpeed);
	const changeInPotentialEnergy = input.mass * gravity * (input.finalHeight - input.initialHeight);
	const requiredNonconservativeWork = changeInKineticEnergy + changeInPotentialEnergy;
	checkFinite([["change in kinetic energy", changeInKineticEnergy], ["change in potential energy", changeInPotentialEnergy]], findings);
	return solve(
		{ changeInKineticEnergy, changeInPotentialEnergy, requiredNonconservativeWork },
		["The work-energy theorem is applied to the object as a point particle.", "Gravity is the only conservative force considered.", "Nonconservative work includes friction, applied forces, and drag."],
		findings
	);
}
export interface PowerInput {
	readonly work: number;
	readonly time: number;
}
export interface PowerResult {
	readonly power: number;
}
export function power(input: PowerInput): PhysicsSolution<PowerResult> {
	const findings: ValidationFinding[] = [];
	checkFinite([["work", input.work], ["time", input.time]], findings);
	checkPositive([["time", input.time]], findings);
	const value = input.work / input.time;
	checkFinite([["power", value]], findings);
	return solve({ power: value }, ["The work is done at a constant average rate.", "The time interval is positive."], findings);
}
export interface MechanicalPowerInput {
	readonly force: number;
	readonly speed: number;
	readonly angleDeg?: number;
}
export function mechanicalPower(input: MechanicalPowerInput): PhysicsSolution<PowerResult> {
	const angleDeg = input.angleDeg ?? 0;
	const findings: ValidationFinding[] = [];
	checkFinite([["force", input.force], ["speed", input.speed], ["angle", angleDeg]], findings);
	checkPositive([["speed", input.speed]], findings, true);
	const value = input.force * input.speed * Math.cos((angleDeg * Math.PI) / 180);
	checkFinite([["power", value]], findings);
	return solve({ power: value }, ["The force and speed are constant over the interval.", "Only the force component along the velocity contributes to power."], findings);
}
