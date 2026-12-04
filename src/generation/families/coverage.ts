import { formatNumber } from "../../core/rational";
import { springForce } from "../../physics/dynamics";
import { kineticEnergy } from "../../physics/energy";
import { momentOfInertia, newtonsSecondLawForRotation, rotationalKinematics, torque } from "../../physics/rotation";
import type { GenerationContext, GeneratedQuestion, NumericAnswer, QuestionFamily } from "../types";
import { buildQuestion, requireValidSolution } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
function numeric(value: number, unit: string): NumericAnswer {
	return { type: "numeric", value, unit, toleranceRelative: 0.02, sigFigs: 3 };
}
const centerOfMass: QuestionFamily = {
	id: "ap1.u2.center-of-mass",
	version: "1.0.0",
	title: "Center of mass of a system",
	description: "Locates the mass-weighted center of mass of discrete particles and relates the center-of-mass velocity to the velocities of the parts.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t1"],
	objectiveIds: ["ap1.u2.t1.o1", "ap1.u2.t1.o2"],
	conceptIds: ["concept.dynamics.system", "concept.dynamics.center-of-mass", "concept.dynamics.external-force"],
	formats: ["numeric"],
	difficultyRange: [0.25, 0.85],
	modelKind: "energy-system",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("center-of-mass");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.85, Math.max(0.25, context.difficulty));
		if (variant === 0) {
			const mass1 = rng.int(2, 6);
			const mass2 = rng.int(3, 8);
			const x1 = rng.int(0, 2);
			const x2 = rng.int(4, 10);
			const center = (mass1 * x1 + mass2 * x2) / (mass1 + mass2);
			return buildQuestion(context, centerOfMass, {
				suffix: "two-particles",
				title: "Center of mass of two particles",
				prompt: `A system consists of a ${fmt(mass1)} kg object at x = ${fmt(x1)} m and a ${fmt(mass2)} kg object at x = ${fmt(x2)} m on a straight track. What is the x-coordinate of the center of mass?`,
				format: "numeric",
				answer: numeric(center, "m"),
				hints: ["The center of mass is a mass-weighted average of the positions.", "Compute the total mass first, then divide the weighted position sum by it.", "The center of mass must lie between the two objects."],
				steps: [
					{ id: "sum", title: "Compute the mass-weighted position sum", explanation: `m1x1 + m2x2 = (${fmt(mass1)})(${fmt(x1)}) + (${fmt(mass2)})(${fmt(x2)}) = ${fmt(mass1 * x1 + mass2 * x2)} kg·m.`, principle: "Center-of-mass definition" },
					{ id: "mass", title: "Compute the total mass", explanation: `m1 + m2 = ${fmt(mass1)} + ${fmt(mass2)} = ${fmt(mass1 + mass2)} kg.` },
					{ id: "divide", title: "Divide to locate the center of mass", explanation: `x_cm = ${fmt(mass1 * x1 + mass2 * x2)} / ${fmt(mass1 + mass2)} = ${fmt(center)} m.`, latex: "x_{\\mathrm{cm}}=\\frac{m_1x_1+m_2x_2}{m_1+m_2}" },
					{ id: "check", title: "Check the location", explanation: `The result lies between ${fmt(x1)} m and ${fmt(x2)} m and is closer to the more massive object.` }
				],
				finalAnswer: `${fmt(center)} m`,
				misconceptions: [
					{ statement: "The center of mass is the midpoint between the objects.", correction: "The midpoint ignores the masses; the center of mass is pulled toward the larger mass." },
					{ statement: "The center of mass must coincide with one of the objects.", correction: "For a system of separated particles the center of mass can lie in empty space between them." }
				],
				verification: `The weighted distances satisfy m1(x_cm - x1) = ${fmt(mass1 * (center - x1))} kg·m and m2(x2 - x_cm) = ${fmt(mass2 * (x2 - center))} kg·m, balancing about the center of mass.`,
				difficulty,
				parameters: { mass1, mass2, x1, x2, center },
				validation: ["center-of-mass-definition", "bounded-between-particles"],
				tags: ["dynamics", "systems", "center-of-mass", "numeric"]
			});
		}
		if (variant === 1) {
			const left = rng.int(1, 4);
			const middle = rng.int(2, 5);
			const right = rng.int(1, 3);
			const center = (middle * 0.5 + right * 1) / (left + middle + right);
			return buildQuestion(context, centerOfMass, {
				suffix: "meter-stick",
				title: "Center of mass on a meter stick",
				prompt: `Three small objects are attached to a light meter stick: a ${fmt(left)} kg object at the 0.0 m mark, a ${fmt(middle)} kg object at the 0.50 m mark, and a ${fmt(right)} kg object at the 1.00 m mark. What is the position of the center of mass measured from the 0.0 m end?`,
				format: "numeric",
				answer: numeric(center, "m"),
				hints: ["Treat each object as a point mass at its mark.", "Use x_cm = Σmx / Σm with distances measured from the left end.", "The answer must lie between 0 m and 1 m."],
				steps: [
					{ id: "weighted", title: "Sum the weighted positions", explanation: `The 0.0 m object contributes zero moment. The other terms give (${fmt(middle)})(0.50) + (${fmt(right)})(1.00) = ${fmt(middle * 0.5 + right)} kg·m.`, principle: "Center-of-mass definition" },
					{ id: "total", title: "Sum the masses", explanation: `Σm = ${fmt(left)} + ${fmt(middle)} + ${fmt(right)} = ${fmt(left + middle + right)} kg.` },
					{ id: "locate", title: "Divide the moment by the total mass", explanation: `x_cm = ${fmt(middle * 0.5 + right)} / ${fmt(left + middle + right)} = ${fmt(center)} m.` },
					{ id: "check", title: "Check the balance point", explanation: "The center of mass lies between the middle and right objects when the right side carries enough mass, and the weighted moment balance is zero about that point." }
				],
				finalAnswer: `${fmt(center)} m`,
				misconceptions: [
					{ statement: "The center of mass is the average of the three positions.", correction: "The positions must be weighted by the corresponding masses, not averaged equally." },
					{ statement: "A mass at the 0.0 m mark can be ignored.", correction: "It contributes to the total mass in the denominator even though its position term is zero." }
				],
				verification: `About x = ${fmt(center)} m, the left moment is ${fmt(left * center)} kg·m and the right moment is ${fmt(middle * (0.5 - center) + right * (1 - center))} kg·m, which balance.`,
				difficulty,
				parameters: { left, middle, right, center },
				validation: ["center-of-mass-definition", "moment-balance"],
				tags: ["dynamics", "systems", "center-of-mass", "numeric"]
			});
		}
		const mass1 = rng.int(2, 6);
		const mass2 = rng.int(3, 8);
		const velocity1 = rng.int(2, 6);
		const velocity2 = -rng.int(2, 6);
		const centerVelocity = (mass1 * velocity1 + mass2 * velocity2) / (mass1 + mass2);
		return buildQuestion(context, centerOfMass, {
			suffix: "velocity",
			title: "Velocity of the center of mass",
			prompt: `Two carts move along the same straight track. Cart 1 has mass ${fmt(mass1)} kg and velocity +${fmt(velocity1)} m/s. Cart 2 has mass ${fmt(mass2)} kg and velocity ${fmt(velocity2)} m/s. What is the x-component of the velocity of the system's center of mass?`,
			format: "numeric",
			answer: numeric(centerVelocity, "m/s"),
			hints: ["The center of mass moves with the total momentum divided by the total mass.", "Keep the sign of each velocity.", "A negative result means the center of mass moves in the negative x direction."],
			steps: [
				{ id: "momentum", title: "Compute the total momentum", explanation: `p_total = m1v1 + m2v2 = (${fmt(mass1)})(${fmt(velocity1)}) + (${fmt(mass2)})(${fmt(velocity2)}) = ${fmt(mass1 * velocity1 + mass2 * velocity2)} kg·m/s.`, principle: "System momentum" },
				{ id: "mass", title: "Compute the total mass", explanation: `m_total = ${fmt(mass1)} + ${fmt(mass2)} = ${fmt(mass1 + mass2)} kg.` },
				{ id: "velocity", title: "Divide momentum by total mass", explanation: `v_cm = p_total / m_total = ${fmt(centerVelocity)} m/s.`, latex: "v_{\\mathrm{cm}}=\\frac{m_1v_1+m_2v_2}{m_1+m_2}" },
				{ id: "check", title: "Check the sign and size", explanation: `The center-of-mass speed lies between the two cart speeds in magnitude, and its sign follows the direction of the larger momentum.` }
			],
			finalAnswer: `${fmt(centerVelocity)} m/s`,
			misconceptions: [
				{ statement: "The center-of-mass velocity is the average of the two velocities.", correction: "The velocities are weighted by mass; equal averaging would apply only to equal masses." },
				{ statement: "Opposite velocities cancel regardless of mass.", correction: "Only equal-magnitude momenta cancel; unequal masses leave a net momentum." }
			],
			verification: `The total momentum computed from the center of mass, (${fmt(mass1 + mass2)})(${fmt(centerVelocity)}) = ${fmt((mass1 + mass2) * centerVelocity)} kg·m/s, matches the direct sum.`,
			difficulty,
			parameters: { mass1, mass2, velocity1, velocity2, centerVelocity },
			validation: ["center-of-mass-velocity", "signed-momentum"],
			tags: ["dynamics", "systems", "center-of-mass", "numeric"]
		});
	}
};
const gravitationalForce: QuestionFamily = {
	id: "ap1.u2.gravitational-force",
	version: "1.0.0",
	title: "Newton's law of universal gravitation",
	description: "Applies the inverse-square gravitational force law to satellites and astronomical bodies, and distinguishes force from field strength.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t6"],
	objectiveIds: ["ap1.u2.t6.o1", "ap1.u2.t6.o2"],
	conceptIds: ["concept.dynamics.gravitational-force", "concept.dynamics.gravitational-field", "concept.dynamics.weight"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "uniform-circular",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("gravitational-force");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.9, Math.max(0.3, context.difficulty));
		const G = 6.67e-11;
		const earthMass = 5.97e24;
		const earthRadius = 6.37e6;
		const altitude = rng.pick([2e5, 3e5, 4e5, 6e5, 8e5]);
		const radius = earthRadius + altitude;
		if (variant === 0) {
			const satelliteMass = rng.int(500, 2000);
			const force = (G * earthMass * satelliteMass) / (radius * radius);
			return buildQuestion(context, gravitationalForce, {
				suffix: "satellite-force",
				title: "Gravitational force on a satellite",
				prompt: `A satellite of mass ${fmt(satelliteMass)} kg orbits Earth at an altitude of ${fmt(altitude)} m above the surface. Earth's mass is 5.97×10^24 kg and its radius is 6.37×10^6 m. Use G = 6.67×10^-11 N·m²/kg². What is the magnitude of Earth's gravitational force on the satellite?`,
				format: "numeric",
				answer: numeric(force, "N"),
				hints: ["The force law uses the center-to-center distance, not the altitude alone.", "Add Earth's radius to the altitude before squaring.", "Use F = GMm/r²."],
				steps: [
					{ id: "distance", title: "Find the center-to-center distance", explanation: `r = R_E + h = 6.37×10^6 + ${fmt(altitude)} = ${fmt(radius)} m.`, principle: "Inverse-square law" },
					{ id: "substitute", title: "Substitute into Newton's law of gravitation", explanation: `F = GMm/r² with G = 6.67×10^-11 N·m²/kg², M = 5.97×10^24 kg, and m = ${fmt(satelliteMass)} kg.`, latex: "F=\\frac{GMm}{r^2}" },
					{ id: "compute", title: "Compute the force", explanation: `F = (6.67×10^-11)(5.97×10^24)(${fmt(satelliteMass)}) / (${fmt(radius)})² = ${fmt(force)} N.` },
					{ id: "check", title: "Check the size", explanation: "The force is smaller than the satellite's surface weight because the satellite is farther from Earth's center." }
				],
				finalAnswer: `${fmt(force)} N`,
				misconceptions: [
					{ statement: "The distance in the denominator is the altitude.", correction: "Gravitational force depends on the center-to-center separation, which includes Earth's radius." },
					{ statement: "A satellite in orbit has no gravitational force on it.", correction: "Gravity provides the centripetal force; the satellite is in free fall rather than force-free." }
				],
				verification: `At the surface the same satellite would weigh about ${fmt((G * earthMass * satelliteMass) / (earthRadius * earthRadius))} N; the inverse-square ratio (R_E/r)² = ${fmt((earthRadius / radius) ** 2)} reduces this to ${fmt(force)} N.`,
				difficulty,
				parameters: { satelliteMass, altitude, radius, force },
				validation: ["inverse-square-law", "center-to-center-distance"],
				tags: ["dynamics", "gravitation", "numeric"]
			});
		}
		if (variant === 1) {
			const field = (G * earthMass) / (radius * radius);
			return buildQuestion(context, gravitationalForce, {
				suffix: "field-strength",
				title: "Gravitational field strength at altitude",
				prompt: `A spacecraft is at an altitude of ${fmt(altitude)} m above Earth's surface. Earth's mass is 5.97×10^24 kg and its radius is 6.37×10^6 m. Use G = 6.67×10^-11 N·m²/kg². What is the gravitational field strength at the spacecraft's location?`,
				format: "numeric",
				answer: numeric(field, "m/s^2"),
				hints: ["Field strength is the gravitational force per unit mass.", "Use g = GM/r² with the center-to-center distance.", "The result should be slightly less than 9.8 m/s²."],
				steps: [
					{ id: "distance", title: "Find the distance from Earth's center", explanation: `r = 6.37×10^6 + ${fmt(altitude)} = ${fmt(radius)} m.`, principle: "Gravitational field" },
					{ id: "field", title: "Apply the field formula", explanation: `g = GM/r² = (6.67×10^-11)(5.97×10^24) / (${fmt(radius)})².`, latex: "g=\\frac{GM}{r^2}" },
					{ id: "compute", title: "Evaluate the field strength", explanation: `g = ${fmt(field)} m/s², which is also ${fmt(field)} N/kg.` },
					{ id: "check", title: "Compare with the surface field", explanation: "The field is slightly weaker than at Earth's surface because the distance from Earth's center is larger." }
				],
				finalAnswer: `${fmt(field)} m/s^2`,
				misconceptions: [
					{ statement: "The field strength is zero because the spacecraft floats.", correction: "Apparent weightlessness means free fall, not zero gravitational field." },
					{ statement: "Field strength depends on the spacecraft's mass.", correction: "The field is a property of Earth at that location; the force depends on the test mass, but g does not." }
				],
				verification: `Multiplying the field by a 1000 kg mass gives ${fmt(field * 1000)} N, matching a direct force calculation with that mass.`,
				difficulty,
				parameters: { altitude, radius, field },
				validation: ["gravitational-field", "inverse-square-law"],
				tags: ["dynamics", "gravitation", "field", "numeric"]
			});
		}
		const moonMass = 7.35e22;
		const moonDistance = 3.84e8;
		const force = (G * earthMass * moonMass) / (moonDistance * moonDistance);
		return buildQuestion(context, gravitationalForce, {
			suffix: "earth-moon",
			title: "Earth-Moon gravitational force",
			prompt: `Earth has mass 5.97×10^24 kg and the Moon has mass 7.35×10^22 kg. Their centers are 3.84×10^8 m apart. Use G = 6.67×10^-11 N·m²/kg². What is the magnitude of the gravitational force Earth exerts on the Moon?`,
			format: "numeric",
			answer: numeric(force, "N"),
			hints: ["Both masses enter the numerator.", "The separation is the center-to-center distance.", "The force is mutual: Earth pulls the Moon with the same magnitude that the Moon pulls Earth."],
			steps: [
				{ id: "law", title: "Write Newton's law of gravitation", explanation: "The force magnitude is proportional to both masses and inversely proportional to the square of the separation.", latex: "F=\\frac{Gm_1m_2}{r^2}" },
				{ id: "substitute", title: "Substitute the astronomical values", explanation: `F = (6.67×10^-11)(5.97×10^24)(7.35×10^22) / (3.84×10^8)².` },
				{ id: "compute", title: "Compute the force", explanation: `F = ${fmt(force)} N.` },
				{ id: "check", title: "Check the third-law symmetry", explanation: "The Moon exerts an equal-magnitude force on Earth, but Earth's much larger mass gives it a much smaller acceleration." }
			],
			finalAnswer: `${fmt(force)} N`,
			misconceptions: [
				{ statement: "Earth pulls harder on the Moon than the Moon pulls on Earth.", correction: "The forces in a gravitational interaction are equal in magnitude and opposite in direction." },
				{ statement: "The force is zero in empty space because nothing touches.", correction: "Gravity is a long-range interaction and does not require contact." }
			],
			verification: `The same law with the roles of the masses exchanged gives the identical magnitude ${fmt(force)} N, consistent with Newton's third law.`,
			difficulty,
			parameters: { earthMass, moonMass, moonDistance, force },
			validation: ["inverse-square-law", "third-law-symmetry"],
			tags: ["dynamics", "gravitation", "numeric"]
		});
	}
};
const springForceFamily: QuestionFamily = {
	id: "ap1.u2.spring-force",
	version: "1.0.0",
	title: "Hooke's law spring force",
	description: "Computes spring force magnitudes, spring constants, and equilibrium extensions for an ideal spring within its elastic limit.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t8"],
	objectiveIds: ["ap1.u2.t8.o1", "ap1.u2.t8.o2"],
	conceptIds: ["concept.dynamics.spring-force", "concept.dynamics.hookes-law", "concept.dynamics.equilibrium-position"],
	formats: ["numeric"],
	difficultyRange: [0.2, 0.8],
	modelKind: "mass-spring",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("spring-force");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.8, Math.max(0.2, context.difficulty));
		if (variant === 0) {
			const springConstant = rng.pick([120, 160, 200, 240, 300]);
			const displacement = rng.pick([0.05, 0.1, 0.15, 0.2, 0.25]);
			const result = requireValidSolution(springForce({ springConstant, displacement }), "spring-force");
			return buildQuestion(context, springForceFamily, {
				suffix: "magnitude",
				title: "Spring force magnitude",
				prompt: `An ideal spring has a spring constant of ${fmt(springConstant)} N/m. It is stretched ${fmt(displacement)} m from its relaxed length. What is the magnitude of the spring force?`,
				format: "numeric",
				answer: numeric(result.magnitude, "N"),
				hints: ["Hooke's law gives the force magnitude as k times the displacement.", "The displacement is measured from the relaxed length.", "The force points toward equilibrium, opposite the stretch."],
				steps: [
					{ id: "law", title: "Write Hooke's law", explanation: "For an ideal spring the force magnitude is proportional to the displacement from equilibrium.", latex: "F=kx" },
					{ id: "substitute", title: "Substitute the spring constant and displacement", explanation: `F = (${fmt(springConstant)} N/m)(${fmt(displacement)} m).` },
					{ id: "compute", title: "Compute and interpret the direction", explanation: `The magnitude is ${fmt(result.magnitude)} N, directed toward the equilibrium position.` },
					{ id: "check", title: "Check the units", explanation: "N/m multiplied by m gives N, which is the correct unit of force." }
				],
				finalAnswer: `${fmt(result.magnitude)} N`,
				misconceptions: [
					{ statement: "The spring force points in the direction of the stretch.", correction: "The spring force is restoring: it points opposite the displacement from equilibrium." },
					{ statement: "Doubling the stretch doubles the force only after the elastic limit.", correction: "Within the elastic limit Hooke's law is linear, so doubling the stretch doubles the force." }
				],
				verification: `Dividing the force by the displacement recovers k = ${fmt(result.magnitude / displacement)} N/m, matching the given spring constant.`,
				difficulty,
				parameters: { springConstant, displacement, force: result.magnitude },
				validation: ["hookes-law", "positive-magnitude"],
				tags: ["dynamics", "spring", "numeric"]
			});
		}
		if (variant === 1) {
			const force = rng.pick([4, 6, 8, 10, 12]);
			const displacement = rng.pick([0.02, 0.04, 0.05, 0.08, 0.1]);
			const springConstant = force / displacement;
			return buildQuestion(context, springForceFamily, {
				suffix: "spring-constant",
				title: "Spring constant from force and extension",
				prompt: `A force of ${fmt(force)} N stretches an ideal spring by ${fmt(displacement)} m from its relaxed length. What is the spring constant?`,
				format: "numeric",
				answer: numeric(springConstant, "N/m"),
				hints: ["Rearrange Hooke's law to solve for k.", "Use the applied force magnitude at equilibrium; it equals the spring force magnitude.", "The units of k are newtons per meter."],
				steps: [
					{ id: "law", title: "Start from Hooke's law", explanation: "At equilibrium the applied force magnitude equals the spring force magnitude kx.", latex: "F=kx" },
					{ id: "rearrange", title: "Solve for the spring constant", explanation: "Divide the force by the extension.", latex: "k=\\frac{F}{x}" },
					{ id: "compute", title: "Substitute and evaluate", explanation: `k = ${fmt(force)} / ${fmt(displacement)} = ${fmt(springConstant)} N/m.` },
					{ id: "check", title: "Check with a second displacement", explanation: `At ${fmt(2 * displacement)} m the force would be ${fmt(springConstant * 2 * displacement)} N, consistent with linearity.` }
				],
				finalAnswer: `${fmt(springConstant)} N/m`,
				misconceptions: [
					{ statement: "The spring constant is force times extension.", correction: "Hooke's law gives F = kx, so k is force divided by extension." },
					{ statement: "A stiffer spring has a smaller spring constant.", correction: "A stiffer spring requires more force for the same extension, so it has a larger k." }
				],
				verification: `Multiplying the recovered k by the extension, (${fmt(springConstant)})(${fmt(displacement)}) = ${fmt(force)} N, recovers the applied force.`,
				difficulty,
				parameters: { force, displacement, springConstant },
				validation: ["hookes-law", "unit-consistency"],
				tags: ["dynamics", "spring", "numeric"]
			});
		}
		const springConstant = rng.pick([120, 160, 200, 240, 300]);
		const mass = rng.pick([0.5, 1, 1.5, 2]);
		const extension = (mass * 9.8) / springConstant;
		return buildQuestion(context, springForceFamily, {
			suffix: "hanging-mass",
			title: "Extension of a spring with a hanging mass",
			prompt: `A ${fmt(mass)} kg object hangs at rest from an ideal vertical spring with spring constant ${fmt(springConstant)} N/m. What is the spring's extension from its relaxed length? Use g = 9.8 m/s².`,
			format: "numeric",
			answer: numeric(extension, "m"),
			hints: ["At rest, the upward spring force balances the downward weight.", "Set kx equal to mg.", "Solve for x = mg/k."],
			steps: [
				{ id: "balance", title: "Apply equilibrium", explanation: "The hanging mass is at rest, so the net force is zero and the spring force magnitude equals the weight.", latex: "kx=mg" },
				{ id: "weight", title: "Compute the weight", explanation: `mg = (${fmt(mass)})(${fmt(9.8)}) = ${fmt(mass * 9.8)} N.` },
				{ id: "solve", title: "Solve for the extension", explanation: `x = mg/k = ${fmt(mass * 9.8)} / ${fmt(springConstant)} = ${fmt(extension)} m.` },
				{ id: "check", title: "Check the force balance", explanation: `The spring force from the computed extension is (${fmt(springConstant)})(${fmt(extension)}) = ${fmt(springConstant * extension)} N, equal to the weight.` }
			],
			finalAnswer: `${fmt(extension)} m`,
			misconceptions: [
				{ statement: "The extension equals the weight divided by the mass.", correction: "The spring constant, not the mass, relates force to extension; x = mg/k." },
				{ statement: "A heavier mass produces less extension for the same spring.", correction: "For a fixed k, extension is proportional to the hanging weight, so a heavier mass extends the spring more." }
			],
			verification: `The computed extension satisfies kx = ${fmt(springConstant * extension)} N, which equals mg = ${fmt(mass * 9.8)} N.`,
			difficulty,
			parameters: { mass, springConstant, extension },
			validation: ["hookes-law", "force-balance"],
			tags: ["dynamics", "spring", "equilibrium", "numeric"]
		});
	}
};
const kineticEnergyFamily: QuestionFamily = {
	id: "ap1.u3.kinetic-energy",
	version: "1.0.0",
	title: "Translational kinetic energy",
	description: "Calculates translational kinetic energy, recovers speed from energy, and compares kinetic energies of objects with equal momentum.",
	unitIds: ["ap1.u3"],
	topicIds: ["ap1.u3.t1"],
	objectiveIds: ["ap1.u3.t1.o1", "ap1.u3.t1.o2"],
	conceptIds: ["concept.energy.kinetic", "concept.energy.scalar", "concept.energy.units"],
	formats: ["numeric"],
	difficultyRange: [0.2, 0.8],
	modelKind: "energy-system",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("kinetic-energy");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.8, Math.max(0.2, context.difficulty));
		if (variant === 0) {
			const mass = rng.int(2, 10);
			const speed = rng.int(3, 12);
			const result = requireValidSolution(kineticEnergy({ mass, speed }), "kinetic-energy");
			return buildQuestion(context, kineticEnergyFamily, {
				suffix: "direct",
				title: "Kinetic energy from mass and speed",
				prompt: `A ${fmt(mass)} kg cart moves at ${fmt(speed)} m/s along a straight track. What is its translational kinetic energy?`,
				format: "numeric",
				answer: numeric(result.kineticEnergy, "J"),
				hints: ["Kinetic energy depends on the square of the speed.", "Use K = ½mv².", "The direction of motion does not affect kinetic energy."],
				steps: [
					{ id: "formula", title: "Write the kinetic-energy expression", explanation: "Translational kinetic energy is one half the mass times the square of the speed.", latex: "K=\\tfrac{1}{2}mv^2" },
					{ id: "square", title: "Square the speed", explanation: `v² = (${fmt(speed)})² = ${fmt(speed * speed)} m²/s².` },
					{ id: "compute", title: "Multiply by mass and one half", explanation: `K = ½(${fmt(mass)})(${fmt(speed * speed)}) = ${fmt(result.kineticEnergy)} J.` },
					{ id: "check", title: "Check the units and sign", explanation: "kg·m²/s² is equivalent to joules, and kinetic energy is nonnegative." }
				],
				finalAnswer: `${fmt(result.kineticEnergy)} J`,
				misconceptions: [
					{ statement: "Kinetic energy is proportional to speed.", correction: "Kinetic energy is proportional to the square of speed, so doubling speed quadruples it." },
					{ statement: "Kinetic energy can be negative if the object moves backward.", correction: "Speed squared is nonnegative, and kinetic energy is a scalar with no direction." }
				],
				verification: `Using the equivalent form K = p²/(2m) with p = ${fmt(mass * speed)} kg·m/s gives the same ${fmt(result.kineticEnergy)} J.`,
				difficulty,
				parameters: { mass, speed, kineticEnergy: result.kineticEnergy },
				validation: ["kinetic-energy-definition", "nonnegative-energy"],
				tags: ["energy", "kinetic", "numeric"]
			});
		}
		if (variant === 1) {
			const mass = rng.int(2, 8);
			const speed = rng.int(3, 10);
			const energy = 0.5 * mass * speed * speed;
			return buildQuestion(context, kineticEnergyFamily, {
				suffix: "speed",
				title: "Speed from kinetic energy",
				prompt: `A ${fmt(mass)} kg object has ${fmt(energy)} J of translational kinetic energy. What is its speed?`,
				format: "numeric",
				answer: numeric(speed, "m/s"),
				hints: ["Start from K = ½mv².", "Solve for v before substituting numbers.", "The positive root is the speed."],
				steps: [
					{ id: "formula", title: "Start from the kinetic-energy definition", explanation: "Set the known energy equal to one half the mass times the square of the speed.", latex: "K=\\tfrac{1}{2}mv^2" },
					{ id: "rearrange", title: "Solve symbolically for speed", explanation: "Multiply by 2, divide by m, and take the positive square root.", latex: "v=\\sqrt{\\frac{2K}{m}}" },
					{ id: "compute", title: "Substitute the values", explanation: `v = √(2 × ${fmt(energy)} / ${fmt(mass)}) = ${fmt(speed)} m/s.` },
					{ id: "check", title: "Check by recomputing the energy", explanation: `½(${fmt(mass)})(${fmt(speed)})² = ${fmt(0.5 * mass * speed * speed)} J, matching the given energy.` }
				],
				finalAnswer: `${fmt(speed)} m/s`,
				misconceptions: [
					{ statement: "Speed is energy divided by mass.", correction: "The correct relation is v = √(2K/m); the factor of 2 and the square root are required." },
					{ statement: "The negative square root is also a valid speed.", correction: "Speed is the magnitude of velocity, so only the positive root is reported." }
				],
				verification: `Substituting v = ${fmt(speed)} m/s back into ½mv² gives ${fmt(0.5 * mass * speed * speed)} J, the stated kinetic energy.`,
				difficulty,
				parameters: { mass, speed, kineticEnergy: energy },
				validation: ["kinetic-energy-definition", "positive-speed"],
				tags: ["energy", "kinetic", "numeric"]
			});
		}
		const massA = rng.int(2, 6);
		const speedA = rng.int(3, 8);
		const momentum = massA * speedA;
		const massB = massA + rng.int(1, 4);
		const energyB = (momentum * momentum) / (2 * massB);
		return buildQuestion(context, kineticEnergyFamily, {
			suffix: "equal-momentum",
			title: "Kinetic energy with equal momentum",
			prompt: `Cart A has mass ${fmt(massA)} kg and speed ${fmt(speedA)} m/s. Cart B has mass ${fmt(massB)} kg and the same momentum magnitude as cart A. What is cart B's kinetic energy?`,
			format: "numeric",
			answer: numeric(energyB, "J"),
			hints: ["First compute the common momentum magnitude p = mv.", "Kinetic energy can be written K = p²/(2m).", "With equal momentum, the more massive cart has less kinetic energy."],
			steps: [
				{ id: "momentum", title: "Compute the common momentum", explanation: `p = m_A v_A = (${fmt(massA)})(${fmt(speedA)}) = ${fmt(momentum)} kg·m/s.`, principle: "Momentum-energy connection" },
				{ id: "formula", title: "Express kinetic energy in terms of momentum", explanation: "Substituting v = p/m into ½mv² gives K = p²/(2m).", latex: "K=\\frac{p^2}{2m}" },
				{ id: "compute", title: "Evaluate cart B's kinetic energy", explanation: `K_B = (${fmt(momentum)})² / (2 × ${fmt(massB)}) = ${fmt(energyB)} J.` },
				{ id: "check", title: "Compare the two energies", explanation: `Cart A has ${fmt(0.5 * massA * speedA * speedA)} J; the more massive cart B has less kinetic energy at the same momentum.` }
			],
			finalAnswer: `${fmt(energyB)} J`,
			misconceptions: [
				{ statement: "Equal momentum means equal kinetic energy.", correction: "Equal momentum with different masses gives different kinetic energies because K = p²/(2m)." },
				{ statement: "The heavier cart must have more kinetic energy.", correction: "At fixed momentum, kinetic energy is inversely proportional to mass, so the heavier cart has less." }
			],
			verification: `Cart B's momentum from its energy and mass is √(2m_BK_B) = ${fmt(Math.sqrt(2 * massB * energyB))} kg·m/s, equal to cart A's momentum.`,
			difficulty,
			parameters: { massA, speedA, massB, momentum, energyB },
			validation: ["momentum-energy-relation", "equal-momentum-comparison"],
			tags: ["energy", "kinetic", "momentum", "numeric"]
		});
	}
};
const momentumDefinition: QuestionFamily = {
	id: "ap1.u4.momentum-definition",
	version: "1.0.0",
	title: "Definition of linear momentum",
	description: "Computes linear momentum from mass and velocity, recovers speed from momentum, and sums signed momenta for a two-cart system.",
	unitIds: ["ap1.u4"],
	topicIds: ["ap1.u4.t1"],
	objectiveIds: ["ap1.u4.t1.o1", "ap1.u4.t1.o2"],
	conceptIds: ["concept.momentum.linear-momentum", "concept.momentum.vector", "concept.momentum.momentum-vs-energy"],
	formats: ["numeric"],
	difficultyRange: [0.2, 0.75],
	modelKind: "collision-1d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("momentum-definition");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.75, Math.max(0.2, context.difficulty));
		if (variant === 0) {
			const mass = rng.int(2, 12);
			const velocity = rng.int(3, 10);
			const momentum = mass * velocity;
			return buildQuestion(context, momentumDefinition, {
				suffix: "direct",
				title: "Momentum from mass and velocity",
				prompt: `A ${fmt(mass)} kg cart moves east at ${fmt(velocity)} m/s. Take east as positive. What is the cart's linear momentum?`,
				format: "numeric",
				answer: numeric(momentum, "kg*m/s"),
				hints: ["Linear momentum is mass times velocity.", "Momentum is a vector, so the direction matters.", "The unit kg·m/s is equivalent to N·s."],
				steps: [
					{ id: "definition", title: "Write the definition of momentum", explanation: "Linear momentum is the product of mass and velocity and points along the velocity.", latex: "\\vec p=m\\vec v" },
					{ id: "substitute", title: "Substitute the mass and velocity", explanation: `p = (${fmt(mass)} kg)(${fmt(velocity)} m/s east).` },
					{ id: "compute", title: "Compute the momentum", explanation: `p = ${fmt(momentum)} kg·m/s east.` },
					{ id: "check", title: "Check the units", explanation: "kg·m/s is the standard momentum unit and equals N·s." }
				],
				finalAnswer: `${fmt(momentum)} kg*m/s east`,
				misconceptions: [
					{ statement: "Momentum is a scalar because mass and speed are scalars.", correction: "Velocity is a vector, so momentum is a vector that points along the velocity." },
					{ statement: "Momentum and kinetic energy are the same quantity.", correction: "Momentum is proportional to speed, while kinetic energy is proportional to speed squared." }
				],
				verification: `Dividing the momentum by the mass, ${fmt(momentum)} / ${fmt(mass)} = ${fmt(velocity)} m/s, recovers the velocity.`,
				difficulty,
				parameters: { mass, velocity, momentum },
				validation: ["momentum-definition", "vector-direction"],
				tags: ["momentum", "definition", "numeric"]
			});
		}
		if (variant === 1) {
			const mass1 = rng.int(2, 6);
			const velocity1 = rng.int(2, 6);
			const mass2 = rng.int(2, 6);
			let velocity2 = -rng.int(2, 6);
			let total = mass1 * velocity1 + mass2 * velocity2;
			if (total === 0) {
				velocity2 -= 1;
				total = mass1 * velocity1 + mass2 * velocity2;
			}
			return buildQuestion(context, momentumDefinition, {
				suffix: "system-total",
				title: "Total momentum of two carts",
				prompt: `Cart 1 has mass ${fmt(mass1)} kg and velocity +${fmt(velocity1)} m/s. Cart 2 has mass ${fmt(mass2)} kg and velocity ${fmt(velocity2)} m/s. What is the x-component of the total momentum of the two-cart system?`,
				format: "numeric",
				answer: numeric(total, "kg*m/s"),
				hints: ["Total momentum is the vector sum of the individual momenta.", "Assign east as positive and west as negative.", "Add the signed momenta; do not add the masses first."],
				steps: [
					{ id: "individual", title: "Compute each momentum", explanation: `p1 = (${fmt(mass1)})(${fmt(velocity1)}) = ${fmt(mass1 * velocity1)} kg·m/s and p2 = (${fmt(mass2)})(${fmt(velocity2)}) = ${fmt(mass2 * velocity2)} kg·m/s.`, principle: "Vector addition" },
					{ id: "sum", title: "Add the signed momenta", explanation: `p_total = p1 + p2 = ${fmt(mass1 * velocity1)} + (${fmt(mass2 * velocity2)}) = ${fmt(total)} kg·m/s.`, latex: "\\vec p_{\\mathrm{total}}=\\sum m_i\\vec v_i" },
					{ id: "interpret", title: "Interpret the sign", explanation: total > 0 ? "The total momentum points in the positive x direction." : "The total momentum points in the negative x direction because cart 2's momentum is larger in magnitude." },
					{ id: "check", title: "Check the arithmetic", explanation: `The momentum magnitudes are ${fmt(Math.abs(mass1 * velocity1))} and ${fmt(Math.abs(mass2 * velocity2))} kg·m/s; their signed combination gives ${fmt(total)} kg·m/s.` }
				],
				finalAnswer: `${fmt(total)} kg*m/s`,
				misconceptions: [
					{ statement: "The total momentum is the sum of the speeds times the total mass.", correction: "Each cart's momentum must be computed with its own velocity before adding as a vector." },
					{ statement: "Opposite momenta always give zero total momentum.", correction: "They cancel only when their magnitudes are equal; otherwise the larger momentum determines the direction." }
				],
				verification: `The center-of-mass velocity times the total mass gives (${fmt(total / (mass1 + mass2))})(${fmt(mass1 + mass2)}) = ${fmt(total)} kg·m/s, matching the signed sum.`,
				difficulty,
				parameters: { mass1, velocity1, mass2, velocity2, total },
				validation: ["momentum-definition", "signed-vector-sum"],
				tags: ["momentum", "system", "numeric"]
			});
		}
		const mass = rng.int(2, 10);
		const speed = rng.int(3, 12);
		const momentum = mass * speed;
		return buildQuestion(context, momentumDefinition, {
			suffix: "speed",
			title: "Speed from momentum",
			prompt: `A ${fmt(mass)} kg object has a momentum magnitude of ${fmt(momentum)} kg·m/s. What is its speed?`,
			format: "numeric",
			answer: numeric(speed, "m/s"),
			hints: ["Momentum magnitude is p = mv.", "Divide the momentum magnitude by the mass.", "Speed is nonnegative."],
			steps: [
				{ id: "definition", title: "Start from p = mv", explanation: "The magnitude of momentum is the product of mass and speed.", latex: "p=mv" },
				{ id: "rearrange", title: "Solve for speed", explanation: "Divide the momentum magnitude by the mass.", latex: "v=\\frac{p}{m}" },
				{ id: "compute", title: "Substitute the values", explanation: `v = ${fmt(momentum)} / ${fmt(mass)} = ${fmt(speed)} m/s.` },
				{ id: "check", title: "Recompute the momentum", explanation: `(${fmt(mass)})(${fmt(speed)}) = ${fmt(momentum)} kg·m/s, matching the given value.` }
			],
			finalAnswer: `${fmt(speed)} m/s`,
			misconceptions: [
				{ statement: "Speed is momentum times mass.", correction: "Momentum is mass times speed, so speed is momentum divided by mass." },
				{ statement: "Momentum and speed are interchangeable for different masses.", correction: "At a fixed momentum, a larger mass moves more slowly." }
			],
			verification: `The product of the recovered speed and the mass is (${fmt(mass)})(${fmt(speed)}) = ${fmt(momentum)} kg·m/s.`,
			difficulty,
			parameters: { mass, speed, momentum },
			validation: ["momentum-definition", "positive-speed"],
			tags: ["momentum", "definition", "numeric"]
		});
	}
};
const rotationalKinematicsFamily: QuestionFamily = {
	id: "ap1.u5.rotational-kinematics",
	version: "1.0.0",
	title: "Constant angular acceleration",
	description: "Applies rotational kinematic equations to wheels and turntables with constant angular acceleration.",
	unitIds: ["ap1.u5"],
	topicIds: ["ap1.u5.t1"],
	objectiveIds: ["ap1.u5.t1.o1", "ap1.u5.t1.o2"],
	conceptIds: ["concept.rotation.angular-position", "concept.rotation.angular-velocity", "concept.rotation.angular-acceleration"],
	formats: ["numeric"],
	difficultyRange: [0.25, 0.8],
	modelKind: "rotating-rigid-body",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("rotational-kinematics");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.8, Math.max(0.25, context.difficulty));
		const initialAngularVelocity = rng.pick([0, 2, 4, 6]);
		const angularAcceleration = rng.pick([1, 1.5, 2, 2.5]);
		const time = rng.int(2, 5);
		const result = requireValidSolution(rotationalKinematics({ initialAngularVelocity, angularAcceleration, time }), "rotational-kinematics");
		if (variant === 0) {
			return buildQuestion(context, rotationalKinematicsFamily, {
				suffix: "final-omega",
				title: "Final angular velocity of a wheel",
				prompt: `A wheel starts with an angular velocity of ${fmt(initialAngularVelocity)} rad/s and has a constant angular acceleration of ${fmt(angularAcceleration)} rad/s². What is its angular velocity after ${fmt(time)} s?`,
				format: "numeric",
				answer: numeric(result.finalAngularVelocity, "rad/s"),
				hints: ["The rotational kinematic equations mirror the linear ones.", "Use ω = ω0 + αt.", "Keep the sign convention for counterclockwise rotation."],
				steps: [
					{ id: "knowns", title: "List the rotational knowns", explanation: `ω0 = ${fmt(initialAngularVelocity)} rad/s, α = ${fmt(angularAcceleration)} rad/s², and t = ${fmt(time)} s.`, principle: "Rotational kinematics" },
					{ id: "equation", title: "Select the angular-velocity equation", explanation: "Angular velocity changes linearly with time under constant angular acceleration.", latex: "\\omega=\\omega_0+\\alpha t" },
					{ id: "compute", title: "Substitute and evaluate", explanation: `ω = ${fmt(initialAngularVelocity)} + (${fmt(angularAcceleration)})(${fmt(time)}) = ${fmt(result.finalAngularVelocity)} rad/s.` },
					{ id: "check", title: "Check the trend", explanation: "The angular velocity increases because the angular acceleration has the same sign as the initial angular velocity." }
				],
				finalAnswer: `${fmt(result.finalAngularVelocity)} rad/s`,
				misconceptions: [
					{ statement: "Angular acceleration changes angular position directly.", correction: "Angular acceleration changes angular velocity; angular position changes through angular velocity." },
					{ statement: "The rotational equations require degrees.", correction: "The algebraic rotational equations are consistent in radians; degrees require conversion." }
				],
				verification: `The average angular velocity is ${fmt(result.averageAngularVelocity)} rad/s, and multiplying by ${fmt(time)} s gives the same angular displacement as the position equation.`,
				difficulty,
				parameters: { initialAngularVelocity, angularAcceleration, time, finalAngularVelocity: result.finalAngularVelocity },
				validation: ["rotational-kinematics", "constant-alpha"],
				tags: ["rotation", "kinematics", "numeric"]
			});
		}
		if (variant === 1) {
			return buildQuestion(context, rotationalKinematicsFamily, {
				suffix: "displacement",
				title: "Angular displacement of a turntable",
				prompt: `A turntable rotates with an initial angular velocity of ${fmt(initialAngularVelocity)} rad/s and a constant angular acceleration of ${fmt(angularAcceleration)} rad/s². Through what angular displacement does it turn in ${fmt(time)} s?`,
				format: "numeric",
				answer: numeric(result.angularDisplacement, "rad"),
				hints: ["Use θ = ω0t + ½αt².", "The angular displacement is in radians.", "The initial angular velocity contributes even when α is nonzero."],
				steps: [
					{ id: "equation", title: "Write the angular-position equation", explanation: "For constant angular acceleration the angular displacement is the sum of the initial-velocity term and the acceleration term.", latex: "\\theta=\\omega_0t+\\tfrac{1}{2}\\alpha t^2" },
					{ id: "terms", title: "Compute each term", explanation: `ω0t = (${fmt(initialAngularVelocity)})(${fmt(time)}) = ${fmt(initialAngularVelocity * time)} rad and ½αt² = ½(${fmt(angularAcceleration)})(${fmt(time)})² = ${fmt(0.5 * angularAcceleration * time * time)} rad.` },
					{ id: "sum", title: "Add the contributions", explanation: `θ = ${fmt(result.angularDisplacement)} rad.` },
					{ id: "check", title: "Check with average angular velocity", explanation: `The average angular velocity ${fmt(result.averageAngularVelocity)} rad/s times ${fmt(time)} s gives ${fmt(result.averageAngularVelocity * time)} rad, matching the result.` }
				],
				finalAnswer: `${fmt(result.angularDisplacement)} rad`,
				misconceptions: [
					{ statement: "Angular displacement is αt².", correction: "The complete expression includes ω0t and the factor of one half in the acceleration term." },
					{ statement: "A positive angular acceleration always means the turntable speeds up.", correction: "It speeds up only when angular velocity and angular acceleration have the same sign." }
				],
				verification: `Using ω² = ω0² + 2αθ with the computed final angular velocity gives θ = ${fmt((result.finalAngularVelocity ** 2 - initialAngularVelocity ** 2) / (2 * angularAcceleration))} rad, matching the result.`,
				difficulty,
				parameters: { initialAngularVelocity, angularAcceleration, time, angularDisplacement: result.angularDisplacement },
				validation: ["rotational-kinematics", "constant-alpha"],
				tags: ["rotation", "kinematics", "numeric"]
			});
		}
		return buildQuestion(context, rotationalKinematicsFamily, {
			suffix: "average-omega",
			title: "Average angular velocity of a flywheel",
			prompt: `A flywheel's angular velocity increases uniformly from ${fmt(initialAngularVelocity)} rad/s to ${fmt(result.finalAngularVelocity)} rad/s over ${fmt(time)} s. What is its average angular velocity during this interval?`,
			format: "numeric",
			answer: numeric(result.averageAngularVelocity, "rad/s"),
			hints: ["For constant angular acceleration, average angular velocity is the average of the initial and final values.", "Use ω_avg = (ω0 + ω)/2.", "The average is independent of the angular acceleration once the endpoint values are known."],
			steps: [
				{ id: "definition", title: "Use the average angular velocity for constant α", explanation: "When angular acceleration is constant, the average angular velocity is the arithmetic mean of the initial and final angular velocities.", latex: "\\omega_{\\mathrm{avg}}=\\frac{\\omega_0+\\omega}{2}" },
				{ id: "substitute", title: "Substitute the endpoint values", explanation: `ω_avg = (${fmt(initialAngularVelocity)} + ${fmt(result.finalAngularVelocity)}) / 2.` },
				{ id: "compute", title: "Evaluate the average", explanation: `ω_avg = ${fmt(result.averageAngularVelocity)} rad/s.` },
				{ id: "check", title: "Check against angular displacement", explanation: `Multiplying the average by ${fmt(time)} s gives ${fmt(result.averageAngularVelocity * time)} rad, the same displacement as θ = ω0t + ½αt².` }
			],
			finalAnswer: `${fmt(result.averageAngularVelocity)} rad/s`,
			misconceptions: [
				{ statement: "Average angular velocity is the final angular velocity.", correction: "The average uses both endpoints when angular acceleration is constant." },
				{ statement: "Average angular velocity depends on the angular acceleration.", correction: "For constant acceleration it is fixed by the endpoints; the acceleration is already encoded in their difference." }
			],
			verification: `The displacement computed from the average, ${fmt(result.averageAngularVelocity)} × ${fmt(time)} = ${fmt(result.averageAngularVelocity * time)} rad, matches the kinematic result ${fmt(result.angularDisplacement)} rad.`,
			difficulty,
			parameters: { initialAngularVelocity, angularAcceleration, time, averageAngularVelocity: result.averageAngularVelocity },
			validation: ["rotational-kinematics", "average-value"],
			tags: ["rotation", "kinematics", "numeric"]
		});
	}
};
const rotationalInertiaFamily: QuestionFamily = {
	id: "ap1.u5.rotational-inertia",
	version: "1.0.0",
	title: "Rotational inertia",
	description: "Computes rotational inertia for point-mass systems and standard rigid bodies about specified axes.",
	unitIds: ["ap1.u5"],
	topicIds: ["ap1.u5.t4"],
	objectiveIds: ["ap1.u5.t4.o1", "ap1.u5.t4.o2"],
	conceptIds: ["concept.rotation.rotational-inertia", "concept.rotation.mass-distribution", "concept.rotation.axis-dependence"],
	formats: ["numeric"],
	difficultyRange: [0.25, 0.85],
	modelKind: "rotating-rigid-body",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("rotational-inertia");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.85, Math.max(0.25, context.difficulty));
		if (variant === 0) {
			const mass = rng.pick([0.5, 1, 1.5, 2]);
			const radius = rng.pick([0.2, 0.3, 0.4, 0.5]);
			const inertia = 2 * mass * radius * radius;
			return buildQuestion(context, rotationalInertiaFamily, {
				suffix: "two-point-masses",
				title: "Rotational inertia of two point masses",
				prompt: `Two small objects, each of mass ${fmt(mass)} kg, are mounted at opposite ends of a light rod. Each is ${fmt(radius)} m from the rotation axis through the rod's center. What is the system's rotational inertia about that axis?`,
				format: "numeric",
				answer: numeric(inertia, "kg*m^2"),
				hints: ["Each point mass contributes mr².", "Both masses are at the same distance from the axis.", "Add the two contributions."],
				steps: [
					{ id: "point", title: "Write the point-mass contribution", explanation: "A point mass at perpendicular distance r from the axis contributes mr².", latex: "I=mr^2" },
					{ id: "sum", title: "Add both masses", explanation: `I = m r² + m r² = 2m r².`, principle: "Additive rotational inertia" },
					{ id: "compute", title: "Substitute and evaluate", explanation: `I = 2(${fmt(mass)})(${fmt(radius)})² = ${fmt(inertia)} kg·m².` },
					{ id: "check", title: "Check the axis dependence", explanation: "Moving the axis closer to one mass would change the contributions because each distance would change." }
				],
				finalAnswer: `${fmt(inertia)} kg*m^2`,
				misconceptions: [
					{ statement: "Rotational inertia is just the total mass.", correction: "Rotational inertia depends on how far the mass is from the axis; it has units of kg·m²." },
					{ statement: "The light rod contributes significantly because it is long.", correction: "An ideal light rod has negligible mass, so its contribution is neglected." }
				],
				verification: `Dividing the result by the total mass ${fmt(2 * mass)} kg gives an effective radius squared of ${fmt(inertia / (2 * mass))} m², equal to r² = ${fmt(radius * radius)} m².`,
				difficulty,
				parameters: { mass, radius, inertia },
				validation: ["point-mass-inertia", "additive-inertia"],
				tags: ["rotation", "inertia", "numeric"]
			});
		}
		if (variant === 1) {
			const mass = rng.pick([2, 3, 4, 5]);
			const radius = rng.pick([0.2, 0.3, 0.4]);
			const result = requireValidSolution(momentOfInertia({ shape: "disk", mass, radius }), "disk-inertia");
			return buildQuestion(context, rotationalInertiaFamily, {
				suffix: "disk",
				title: "Rotational inertia of a solid disk",
				prompt: `A uniform solid disk has mass ${fmt(mass)} kg and radius ${fmt(radius)} m. What is its rotational inertia about the central axis perpendicular to its face?`,
				format: "numeric",
				answer: numeric(result.momentOfInertia, "kg*m^2"),
				hints: ["Use the standard formula for a solid disk about its center.", "The formula is I = ½MR².", "Do not use MR²; that is the hoop formula."],
				steps: [
					{ id: "formula", title: "Select the disk formula", explanation: "A uniform solid disk about its central axis has rotational inertia one half of MR².", latex: "I=\\tfrac{1}{2}MR^2" },
					{ id: "substitute", title: "Substitute the mass and radius", explanation: `I = ½(${fmt(mass)})(${fmt(radius)})².` },
					{ id: "compute", title: "Evaluate the rotational inertia", explanation: `I = ${fmt(result.momentOfInertia)} kg·m².` },
					{ id: "check", title: "Compare with a hoop", explanation: `A hoop of the same mass and radius would have ${fmt(mass * radius * radius)} kg·m², twice as much, because its mass is concentrated at the rim.` }
				],
				finalAnswer: `${fmt(result.momentOfInertia)} kg*m^2`,
				misconceptions: [
					{ statement: "A solid disk has I = MR².", correction: "The disk formula is ½MR²; the mass closer to the axis reduces the rotational inertia relative to a hoop." },
					{ statement: "Rotational inertia is independent of the axis.", correction: "The same object has different rotational inertias about different axes." }
				],
				verification: `The result is half of MR² = ${fmt(mass * radius * radius)} kg·m², as required by the disk formula.`,
				difficulty,
				parameters: { mass, radius, inertia: result.momentOfInertia },
				validation: ["standard-shape-formula", "disk-inertia"],
				tags: ["rotation", "inertia", "numeric"]
			});
		}
		const mass = rng.pick([1, 2, 3]);
		const length = rng.pick([0.6, 0.8, 1, 1.2]);
		const result = requireValidSolution(momentOfInertia({ shape: "rod-center", mass, length }), "rod-inertia");
		return buildQuestion(context, rotationalInertiaFamily, {
			suffix: "rod-center",
			title: "Rotational inertia of a rod about its center",
			prompt: `A uniform rod of mass ${fmt(mass)} kg and length ${fmt(length)} m rotates about an axis through its center and perpendicular to its length. What is its rotational inertia about this axis?`,
			format: "numeric",
			answer: numeric(result.momentOfInertia, "kg*m^2"),
			hints: ["Use the standard formula for a uniform rod about its center.", "The formula is I = (1/12)ML².", "Using the length instead of half the length is a common error."],
			steps: [
				{ id: "formula", title: "Select the rod formula", explanation: "A uniform rod about its center has rotational inertia one twelfth of ML².", latex: "I=\\tfrac{1}{12}ML^2" },
				{ id: "substitute", title: "Substitute the mass and length", explanation: `I = (1/12)(${fmt(mass)})(${fmt(length)})².` },
				{ id: "compute", title: "Evaluate the rotational inertia", explanation: `I = ${fmt(result.momentOfInertia)} kg·m².` },
				{ id: "check", title: "Compare with an end axis", explanation: `About one end the same rod would have ${fmt((1 / 3) * mass * length * length)} kg·m², four times larger.` }
			],
			finalAnswer: `${fmt(result.momentOfInertia)} kg*m^2`,
			misconceptions: [
				{ statement: "A rod about its center has I = (1/3)ML².", correction: "The center formula is (1/12)ML²; the (1/3)ML² result applies about one end." },
				{ statement: "The rod's thickness must be included.", correction: "For a thin uniform rod the standard formula depends on mass and length, not thickness." }
			],
			verification: `The value is one twelfth of ML² = ${fmt(mass * length * length)} kg·m², namely ${fmt(result.momentOfInertia)} kg·m².`,
			difficulty,
			parameters: { mass, length, inertia: result.momentOfInertia },
			validation: ["standard-shape-formula", "rod-inertia"],
			tags: ["rotation", "inertia", "numeric"]
		});
	}
};
const rotationalSecondLawFamily: QuestionFamily = {
	id: "ap1.u5.rotational-second-law",
	version: "1.0.0",
	title: "Newton's second law for rotation",
	description: "Relates net torque, rotational inertia, and angular acceleration for a disk or hoop driven by a tangential force.",
	unitIds: ["ap1.u5"],
	topicIds: ["ap1.u5.t6"],
	objectiveIds: ["ap1.u5.t6.o1", "ap1.u5.t6.o2"],
	conceptIds: ["concept.rotation.rotational-newton-second", "concept.rotation.angular-acceleration", "concept.rotation.net-torque"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "rotating-rigid-body",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("rotational-second-law");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.9, Math.max(0.3, context.difficulty));
		const mass = rng.pick([2, 3, 4, 5]);
		const radius = rng.pick([0.2, 0.25, 0.3, 0.4]);
		const force = rng.int(10, 50);
		const inertiaSolution = requireValidSolution(momentOfInertia({ shape: "disk", mass, radius }), "disk-inertia");
		const torqueSolution = requireValidSolution(torque({ force, radius, angleDeg: 90 }), "tangential-torque");
		const inertia = inertiaSolution.momentOfInertia;
		const netTorque = torqueSolution.torque;
		const alphaSolution = requireValidSolution(newtonsSecondLawForRotation({ netTorque, momentOfInertia: inertia }), "rotational-second-law");
		if (variant === 0) {
			return buildQuestion(context, rotationalSecondLawFamily, {
				suffix: "angular-acceleration",
				title: "Angular acceleration of a disk",
				prompt: `A solid disk of mass ${fmt(mass)} kg and radius ${fmt(radius)} m is free to rotate about its central axis. A string wrapped around the rim pulls tangentially with a force of ${fmt(force)} N. What is the disk's angular acceleration?`,
				format: "numeric",
				answer: numeric(alphaSolution.angularAcceleration, "rad/s^2"),
				hints: ["Compute the torque first, then divide by the rotational inertia.", "The tangential force at the rim gives τ = RF.", "The disk's rotational inertia is ½MR²."],
				steps: [
					{ id: "torque", title: "Compute the net torque", explanation: `The force is tangent to the rim, so the lever arm is the radius: τ = RF = (${fmt(radius)})(${fmt(force)}) = ${fmt(netTorque)} N·m.`, latex: "\\tau=RF" },
					{ id: "inertia", title: "Compute the disk's rotational inertia", explanation: `I = ½MR² = ½(${fmt(mass)})(${fmt(radius)})² = ${fmt(inertia)} kg·m².`, latex: "I=\\tfrac{1}{2}MR^2" },
					{ id: "alpha", title: "Apply the rotational second law", explanation: `α = τ/I = ${fmt(netTorque)} / ${fmt(inertia)} = ${fmt(alphaSolution.angularAcceleration)} rad/s².`, latex: "\\alpha=\\frac{\\tau_{\\mathrm{net}}}{I}" },
					{ id: "check", title: "Check the torque-inertia balance", explanation: `Multiplying α by I recovers ${fmt(alphaSolution.angularAcceleration * inertia)} N·m, the applied torque.` }
				],
				finalAnswer: `${fmt(alphaSolution.angularAcceleration)} rad/s^2`,
				misconceptions: [
					{ statement: "Angular acceleration equals force divided by mass.", correction: "For rotation, torque replaces force and rotational inertia replaces mass." },
					{ statement: "The radius cancels, so α is independent of the disk size.", correction: "The torque grows with R while the inertia grows with R², so α is inversely proportional to R." }
				],
				verification: `The torque recomputed from Iα is (${fmt(inertia)})(${fmt(alphaSolution.angularAcceleration)}) = ${fmt(netTorque)} N·m, matching RF.`,
				difficulty,
				parameters: { mass, radius, force, inertia, netTorque, angularAcceleration: alphaSolution.angularAcceleration },
				validation: ["rotational-second-law", "tangential-torque"],
				tags: ["rotation", "dynamics", "numeric"]
			});
		}
		if (variant === 1) {
			const hoopInertia = mass * radius * radius;
			const requiredForce = (hoopInertia * alphaSolution.angularAcceleration) / radius;
			return buildQuestion(context, rotationalSecondLawFamily, {
				suffix: "required-force",
				title: "Force needed for a given angular acceleration",
				prompt: `A thin hoop of mass ${fmt(mass)} kg and radius ${fmt(radius)} m rotates about its central axis. What tangential force applied at the rim is needed to give it an angular acceleration of ${fmt(alphaSolution.angularAcceleration)} rad/s²?`,
				format: "numeric",
				answer: numeric(requiredForce, "N"),
				hints: ["A thin hoop has rotational inertia MR².", "The required torque is Iα.", "The tangential force at the rim is τ/R."],
				steps: [
					{ id: "inertia", title: "Compute the hoop's rotational inertia", explanation: `For a thin hoop, I = MR² = (${fmt(mass)})(${fmt(radius)})² = ${fmt(hoopInertia)} kg·m².`, latex: "I=MR^2" },
					{ id: "torque", title: "Compute the required torque", explanation: `τ = Iα = (${fmt(hoopInertia)})(${fmt(alphaSolution.angularAcceleration)}) = ${fmt(hoopInertia * alphaSolution.angularAcceleration)} N·m.`, latex: "\\tau=I\\alpha" },
					{ id: "force", title: "Convert torque to tangential force", explanation: `F = τ/R = ${fmt(hoopInertia * alphaSolution.angularAcceleration)} / ${fmt(radius)} = ${fmt(requiredForce)} N.`, latex: "F=\\frac{\\tau}{R}" },
					{ id: "check", title: "Check with the torque formula", explanation: `The force at the rim produces RF = (${fmt(radius)})(${fmt(requiredForce)}) = ${fmt(radius * requiredForce)} N·m, equal to Iα.` }
				],
				finalAnswer: `${fmt(requiredForce)} N`,
				misconceptions: [
					{ statement: "A hoop and a disk of equal mass and radius need the same torque.", correction: "The hoop has I = MR² while the disk has I = ½MR², so the hoop needs twice the torque for the same α." },
					{ statement: "The required force is independent of the radius.", correction: "The torque needed is fixed by I and α, so a larger radius requires a smaller tangential force." }
				],
				verification: `The applied force produces torque ${fmt(radius * requiredForce)} N·m; dividing by the hoop inertia ${fmt(hoopInertia)} kg·m² gives ${fmt((radius * requiredForce) / hoopInertia)} rad/s², the requested angular acceleration.`,
				difficulty,
				parameters: { mass, radius, inertia: hoopInertia, angularAcceleration: alphaSolution.angularAcceleration, requiredForce },
				validation: ["rotational-second-law", "hoop-inertia"],
				tags: ["rotation", "dynamics", "numeric"]
			});
		}
		return buildQuestion(context, rotationalSecondLawFamily, {
			suffix: "net-torque",
			title: "Net torque from angular acceleration",
			prompt: `A rotating rigid body has a rotational inertia of ${fmt(inertia)} kg·m² about its fixed axis. It accelerates angularly at ${fmt(alphaSolution.angularAcceleration)} rad/s². What net torque acts on it?`,
			format: "numeric",
			answer: numeric(netTorque, "N*m"),
			hints: ["Use the rotational form of Newton's second law.", "Net torque equals rotational inertia times angular acceleration.", "The torque direction matches the angular acceleration direction."],
			steps: [
				{ id: "law", title: "Write the rotational second law", explanation: "The net torque about the axis equals the rotational inertia about that axis times the angular acceleration.", latex: "\\tau_{\\mathrm{net}}=I\\alpha" },
				{ id: "substitute", title: "Substitute the inertia and angular acceleration", explanation: `τ_net = (${fmt(inertia)} kg·m²)(${fmt(alphaSolution.angularAcceleration)} rad/s²).` },
				{ id: "compute", title: "Evaluate the torque", explanation: `τ_net = ${fmt(netTorque)} N·m.` },
				{ id: "check", title: "Check the units", explanation: "kg·m² multiplied by rad/s² gives kg·m²/s², equivalent to N·m." }
			],
			finalAnswer: `${fmt(netTorque)} N*m`,
			misconceptions: [
				{ statement: "Net torque equals rotational inertia times angular velocity.", correction: "Torque causes angular acceleration, not angular velocity; the relation is τ = Iα." },
				{ statement: "Torque and rotational inertia can use different axes.", correction: "The inertia must be evaluated about the same axis used for the net torque." }
			],
			verification: `Dividing the torque by the inertia, ${fmt(netTorque)} / ${fmt(inertia)} = ${fmt(alphaSolution.angularAcceleration)} rad/s², recovers the stated angular acceleration.`,
			difficulty,
			parameters: { inertia, angularAcceleration: alphaSolution.angularAcceleration, netTorque },
			validation: ["rotational-second-law", "torque-inertia-consistency"],
			tags: ["rotation", "dynamics", "numeric"]
		});
	}
};
const torqueWorkFamily: QuestionFamily = {
	id: "ap1.u6.torque-work",
	version: "1.0.0",
	title: "Work and power for rotation",
	description: "Computes work done by a constant torque, rotational power, and final angular speed from rotational work-energy reasoning.",
	unitIds: ["ap1.u6"],
	topicIds: ["ap1.u6.t2"],
	objectiveIds: ["ap1.u6.t2.o1", "ap1.u6.t2.o2"],
	conceptIds: ["concept.rotation.torque-work", "concept.rotation.rotational-power", "concept.rotation.work-energy"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.85],
	modelKind: "rotating-rigid-body",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("torque-work");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.85, Math.max(0.3, context.difficulty));
		const netTorque = rng.int(5, 30);
		const angularDisplacement = rng.pick([2, 3, 4, 5, 6]);
		const angularVelocity = rng.int(2, 10);
		if (variant === 0) {
			const work = netTorque * angularDisplacement;
			return buildQuestion(context, torqueWorkFamily, {
				suffix: "work",
				title: "Work done by a constant torque",
				prompt: `A constant torque of ${fmt(netTorque)} N·m acts on a wheel through an angular displacement of ${fmt(angularDisplacement)} rad. What work does the torque do?`,
				format: "numeric",
				answer: numeric(work, "J"),
				hints: ["Rotational work is torque times angular displacement.", "The angular displacement must be in radians.", "A torque in the direction of rotation does positive work."],
				steps: [
					{ id: "formula", title: "Write the rotational work relation", explanation: "For a constant torque, work equals torque multiplied by angular displacement in radians.", latex: "W=\\tau\\Delta\\theta" },
					{ id: "substitute", title: "Substitute the values", explanation: `W = (${fmt(netTorque)} N·m)(${fmt(angularDisplacement)} rad).` },
					{ id: "compute", title: "Evaluate the work", explanation: `W = ${fmt(work)} J.` },
					{ id: "check", title: "Check the units", explanation: "N·m times rad reduces to N·m, which is a joule." }
				],
				finalAnswer: `${fmt(work)} J`,
				misconceptions: [
					{ statement: "Work is torque times angular velocity.", correction: "Torque times angular velocity is power; work uses angular displacement." },
					{ statement: "Angular displacement in degrees can be substituted directly.", correction: "The relation W = τΔθ requires Δθ in radians." }
				],
				verification: `Dividing the work by the angular displacement gives ${fmt(work / angularDisplacement)} N·m, matching the applied torque.`,
				difficulty,
				parameters: { netTorque, angularDisplacement, work },
				validation: ["rotational-work", "radian-measure"],
				tags: ["rotation", "work", "numeric"]
			});
		}
		if (variant === 1) {
			const power = netTorque * angularVelocity;
			return buildQuestion(context, torqueWorkFamily, {
				suffix: "power",
				title: "Rotational power from torque and angular velocity",
				prompt: `A motor supplies a constant torque of ${fmt(netTorque)} N·m to a shaft rotating at ${fmt(angularVelocity)} rad/s. What power does the motor deliver?`,
				format: "numeric",
				answer: numeric(power, "W"),
				hints: ["Rotational power is torque times angular velocity.", "Use consistent SI units: N·m and rad/s.", "The result is in watts, or joules per second."],
				steps: [
					{ id: "formula", title: "Write the rotational power relation", explanation: "Instantaneous rotational power is the product of torque and angular velocity.", latex: "P=\\tau\\omega" },
					{ id: "substitute", title: "Substitute the torque and angular velocity", explanation: `P = (${fmt(netTorque)} N·m)(${fmt(angularVelocity)} rad/s).` },
					{ id: "compute", title: "Evaluate the power", explanation: `P = ${fmt(power)} W.` },
					{ id: "check", title: "Check with work over time", explanation: `In one second the shaft turns ${fmt(angularVelocity)} rad, so the work done is ${fmt(power)} J, consistent with ${fmt(power)} W.` }
				],
				finalAnswer: `${fmt(power)} W`,
				misconceptions: [
					{ statement: "Power is torque times angular displacement.", correction: "Power is the rate of doing work, so it uses angular velocity rather than angular displacement." },
					{ statement: "A larger torque always means larger power.", correction: "Power also depends on angular velocity; a large torque at zero angular velocity delivers no power." }
				],
				verification: `The work per second is τω = ${fmt(power)} J, so the delivered power is ${fmt(power)} W.`,
				difficulty,
				parameters: { netTorque, angularVelocity, power },
				validation: ["rotational-power", "unit-consistency"],
				tags: ["rotation", "power", "numeric"]
			});
		}
		const work = netTorque * angularDisplacement;
		const inertia = rng.pick([0.5, 1, 1.5, 2, 3]);
		const finalAngularVelocity = Math.sqrt((2 * work) / inertia);
		return buildQuestion(context, torqueWorkFamily, {
			suffix: "work-energy",
			title: "Angular speed from rotational work",
			prompt: `A wheel with rotational inertia ${fmt(inertia)} kg·m² starts from rest. A constant torque of ${fmt(netTorque)} N·m acts through ${fmt(angularDisplacement)} rad. What is the wheel's final angular speed?`,
			format: "numeric",
			answer: numeric(finalAngularVelocity, "rad/s"),
			hints: ["The net work done by torque equals the change in rotational kinetic energy.", "The wheel starts from rest, so the change equals the final kinetic energy.", "Use W = ½Iω² and solve for ω."],
			steps: [
				{ id: "work", title: "Compute the work done by the torque", explanation: `W = τΔθ = (${fmt(netTorque)})(${fmt(angularDisplacement)}) = ${fmt(work)} J.`, latex: "W=\\tau\\Delta\\theta" },
				{ id: "energy", title: "Set the work equal to the final rotational kinetic energy", explanation: "Starting from rest, all the rotational work becomes rotational kinetic energy.", latex: "W=\\tfrac{1}{2}I\\omega^2" },
				{ id: "solve", title: "Solve for the final angular speed", explanation: `ω = √(2W/I) = √(2 × ${fmt(work)} / ${fmt(inertia)}) = ${fmt(finalAngularVelocity)} rad/s.`, latex: "\\omega=\\sqrt{\\frac{2W}{I}}" },
				{ id: "check", title: "Check the kinetic energy", explanation: `½(${fmt(inertia)})(${fmt(finalAngularVelocity)})² = ${fmt(0.5 * inertia * finalAngularVelocity * finalAngularVelocity)} J, matching the work input.` }
			],
			finalAnswer: `${fmt(finalAngularVelocity)} rad/s`,
			misconceptions: [
				{ statement: "The final angular speed is proportional to the work.", correction: "Rotational kinetic energy depends on ω², so ω is proportional to the square root of the work." },
				{ statement: "The torque itself equals the final kinetic energy.", correction: "Torque times angular displacement gives work; torque alone is not an energy." }
			],
			verification: `The final rotational kinetic energy ½Iω² equals ${fmt(0.5 * inertia * finalAngularVelocity * finalAngularVelocity)} J, equal to the work τΔθ = ${fmt(work)} J.`,
			difficulty,
			parameters: { netTorque, angularDisplacement, inertia, work, finalAngularVelocity },
			validation: ["rotational-work-energy", "positive-radicand"],
			tags: ["rotation", "work", "energy", "numeric"]
		});
	}
};
const rotationalKineticEnergyFamily: QuestionFamily = {
	id: "ap1.u6.rotational-kinetic-energy",
	version: "1.0.0",
	title: "Rotational kinetic energy",
	description: "Calculates rotational kinetic energy of a spinning body and the rotational share of a rolling disk's kinetic energy.",
	unitIds: ["ap1.u6"],
	topicIds: ["ap1.u6.t1"],
	objectiveIds: ["ap1.u6.t1.o1", "ap1.u6.t1.o2"],
	conceptIds: ["concept.rotation.rotational-kinetic-energy", "concept.rotation.total-kinetic-energy", "concept.rotation.rolling"],
	formats: ["numeric"],
	difficultyRange: [0.25, 0.85],
	modelKind: "rolling-body",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("rotational-kinetic-energy");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.85, Math.max(0.25, context.difficulty));
		if (variant === 0) {
			const inertia = rng.pick([0.5, 1, 1.5, 2, 3]);
			const angularVelocity = rng.int(2, 10);
			const energy = 0.5 * inertia * angularVelocity * angularVelocity;
			return buildQuestion(context, rotationalKineticEnergyFamily, {
				suffix: "spinning",
				title: "Rotational kinetic energy of a spinning body",
				prompt: `A rigid body with rotational inertia ${fmt(inertia)} kg·m² spins about a fixed axis at ${fmt(angularVelocity)} rad/s. What is its rotational kinetic energy?`,
				format: "numeric",
				answer: numeric(energy, "J"),
				hints: ["Rotational kinetic energy uses the rotational inertia, not the mass.", "Use K_rot = ½Iω².", "The angular speed must be in rad/s."],
				steps: [
					{ id: "formula", title: "Write the rotational kinetic energy", explanation: "The rotational kinetic energy of a rigid body about a fixed axis is one half its rotational inertia times the square of its angular speed.", latex: "K_{\\mathrm{rot}}=\\tfrac{1}{2}I\\omega^2" },
					{ id: "square", title: "Square the angular speed", explanation: `ω² = (${fmt(angularVelocity)})² = ${fmt(angularVelocity * angularVelocity)} rad²/s².` },
					{ id: "compute", title: "Evaluate the energy", explanation: `K_rot = ½(${fmt(inertia)})(${fmt(angularVelocity * angularVelocity)}) = ${fmt(energy)} J.` },
					{ id: "check", title: "Check the dependence", explanation: "Doubling the angular speed would quadruple the rotational kinetic energy because the speed is squared." }
				],
				finalAnswer: `${fmt(energy)} J`,
				misconceptions: [
					{ statement: "Rotational kinetic energy is ½mv² using the body's mass.", correction: "For rotation the inertia and angular speed replace mass and linear speed." },
					{ statement: "Rotational kinetic energy can be negative.", correction: "It is one half a positive inertia times a squared angular speed, so it is nonnegative." }
				],
				verification: `Using the angular momentum L = Iω = ${fmt(inertia * angularVelocity)} kg·m²/s, the equivalent form L²/(2I) gives the same ${fmt(energy)} J.`,
				difficulty,
				parameters: { inertia, angularVelocity, energy },
				validation: ["rotational-kinetic-energy", "nonnegative-energy"],
				tags: ["rotation", "energy", "numeric"]
			});
		}
		if (variant === 1) {
			const inertia = rng.pick([0.5, 1, 1.5, 2, 3]);
			const angularVelocity = rng.int(2, 10);
			const energy = 0.5 * inertia * angularVelocity * angularVelocity;
			return buildQuestion(context, rotationalKineticEnergyFamily, {
				suffix: "angular-speed",
				title: "Angular speed from rotational kinetic energy",
				prompt: `A rotor with rotational inertia ${fmt(inertia)} kg·m² has ${fmt(energy)} J of rotational kinetic energy. What is its angular speed?`,
				format: "numeric",
				answer: numeric(angularVelocity, "rad/s"),
				hints: ["Start from K_rot = ½Iω².", "Solve for ω before substituting numbers.", "Take the positive square root for angular speed."],
				steps: [
					{ id: "formula", title: "Start from the energy definition", explanation: "Set the known rotational kinetic energy equal to one half the inertia times the squared angular speed.", latex: "K_{\\mathrm{rot}}=\\tfrac{1}{2}I\\omega^2" },
					{ id: "rearrange", title: "Solve for angular speed", explanation: "Multiply by 2, divide by I, and take the positive square root.", latex: "\\omega=\\sqrt{\\frac{2K}{I}}" },
					{ id: "compute", title: "Substitute and evaluate", explanation: `ω = √(2 × ${fmt(energy)} / ${fmt(inertia)}) = ${fmt(angularVelocity)} rad/s.` },
					{ id: "check", title: "Recompute the energy", explanation: `½(${fmt(inertia)})(${fmt(angularVelocity)})² = ${fmt(energy)} J, matching the given value.` }
				],
				finalAnswer: `${fmt(angularVelocity)} rad/s`,
				misconceptions: [
					{ statement: "Angular speed is energy divided by inertia.", correction: "The relation is ω = √(2K/I); the factor of 2 and the square root are required." },
					{ statement: "The direction of rotation changes the kinetic energy sign.", correction: "Rotational kinetic energy is a scalar and is nonnegative for either rotation direction." }
				],
				verification: `Substituting the recovered angular speed into ½Iω² gives ${fmt(0.5 * inertia * angularVelocity * angularVelocity)} J, the stated energy.`,
				difficulty,
				parameters: { inertia, angularVelocity, energy },
				validation: ["rotational-kinetic-energy", "positive-angular-speed"],
				tags: ["rotation", "energy", "numeric"]
			});
		}
		const mass = rng.int(2, 6);
		const speed = rng.int(2, 6);
		const rotationalEnergy = 0.25 * mass * speed * speed;
		return buildQuestion(context, rotationalKineticEnergyFamily, {
			suffix: "rolling-disk",
			title: "Rotational kinetic energy of a rolling disk",
			prompt: `A uniform solid disk of mass ${fmt(mass)} kg rolls without slipping along a horizontal surface at ${fmt(speed)} m/s. What is the disk's rotational kinetic energy?`,
			format: "numeric",
			answer: numeric(rotationalEnergy, "J"),
			hints: ["Rolling without slipping relates v and ω by v = Rω.", "For a solid disk, I = ½MR².", "Substitute ω = v/R into ½Iω²."],
			steps: [
				{ id: "inertia", title: "Write the disk's rotational inertia", explanation: "The central-axis rotational inertia of a solid disk is one half MR².", latex: "I=\\tfrac{1}{2}MR^2" },
				{ id: "rolling", title: "Use the rolling condition", explanation: "Rolling without slipping gives ω = v/R, so the radius cancels in the energy.", latex: "\\omega=\\frac{v}{R}" },
				{ id: "energy", title: "Substitute into the rotational kinetic energy", explanation: `K_rot = ½(½MR²)(v/R)² = ¼Mv² = ¼(${fmt(mass)})(${fmt(speed)})² = ${fmt(rotationalEnergy)} J.`, latex: "K_{\\mathrm{rot}}=\\tfrac{1}{4}Mv^2" },
				{ id: "check", title: "Compare with translational energy", explanation: `The translational kinetic energy is ${fmt(0.5 * mass * speed * speed)} J, twice the rotational part, so the total is ${fmt(0.75 * mass * speed * speed)} J.` }
			],
			finalAnswer: `${fmt(rotationalEnergy)} J`,
			misconceptions: [
				{ statement: "A rolling disk has only translational kinetic energy.", correction: "Rolling combines translation of the center of mass with rotation about it, so both forms contribute." },
				{ statement: "The rotational kinetic energy equals ½Mv².", correction: "For a rolling solid disk the rotational share is ¼Mv², half of the translational share." }
			],
			verification: `The total kinetic energy ¾Mv² = ${fmt(0.75 * mass * speed * speed)} J splits into ${fmt(0.5 * mass * speed * speed)} J translational and ${fmt(rotationalEnergy)} J rotational.`,
			difficulty,
			parameters: { mass, speed, rotationalEnergy },
			validation: ["rolling-constraint", "rotational-kinetic-energy"],
			tags: ["rotation", "energy", "rolling", "numeric"]
		});
	}
};
export const coverageFamilies: readonly QuestionFamily[] = [
	centerOfMass,
	gravitationalForce,
	springForceFamily,
	kineticEnergyFamily,
	momentumDefinition,
	rotationalKinematicsFamily,
	rotationalInertiaFamily,
	rotationalSecondLawFamily,
	torqueWorkFamily,
	rotationalKineticEnergyFamily
];
