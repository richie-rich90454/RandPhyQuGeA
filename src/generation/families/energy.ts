import { formatNumber } from "../../core/rational";
import { energyConservation, massSpringSHM, mechanicalPower, power, springPotentialEnergy, workDone, workEnergyBalance } from "../../physics";
import type { GenerationContext, GeneratedQuestion, QuestionFamily } from "../types";
import { buildQuestion, requireValidSolution } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
const workEnergyCase: QuestionFamily = {
	id: "ap1.u3.work-energy",
	version: "1.0.0",
	title: "Work and energy accounting",
	description: "Applies work-energy reasoning to friction, angled forces, and a required nonconservative work.",
	unitIds: ["ap1.u3"],
	topicIds: ["ap1.u3.t2", "ap1.u3.t4"],
	objectiveIds: ["ap1.u3.t2.o1", "ap1.u3.t2.o2", "ap1.u3.t4.o1", "ap1.u3.t4.o2"],
	conceptIds: ["concept.energy.work", "concept.energy.conservation"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "energy-system",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("work-energy");
		const variant = rng.int(0, 2);
		if (variant === 0) {
			const mass = rng.int(2, 6);
			const initialSpeed = rng.pick([8, 9, 10, 11, 12]);
			const friction = rng.pick([0.1, 0.15, 0.2]);
			const distance = rng.pick([4, 5, 6]);
			const frictionWork = -friction * mass * 9.8 * distance;
			const solution = energyConservation({ mass, initialSpeed, initialHeight: 0, finalHeight: 0, nonconservativeWork: frictionWork });
			const result = requireValidSolution(solution, "work-energy-friction");
			return buildQuestion(context, workEnergyCase, {
				suffix: "friction-slide",
				title: "Final speed after sliding with friction",
				prompt: `A ${fmt(mass)} kg block slides along a horizontal floor with an initial speed of ${fmt(initialSpeed)} m/s. The coefficient of kinetic friction is ${fmt(friction)}, and the block slides a distance of ${fmt(distance)} m. What is its speed after sliding that distance?`,
				format: "numeric",
				answer: { type: "numeric", value: result.finalSpeed, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["The normal force equals the block's weight on a horizontal floor.", "Friction does negative work equal to -μmgd.", "Apply Kf = Ki + Wnc with no change in gravitational potential energy."],
				steps: [
					{ id: "friction", title: "Compute the friction work", explanation: `The friction force is μmg = ${fmt(friction * mass * 9.8)} N, so its work is -μmgd = ${fmt(frictionWork)} J.`, principle: "Nonconservative work" },
					{ id: "initial", title: "Compute the initial kinetic energy", explanation: `Ki = ½mv0² = ${fmt(result.initialKineticEnergy)} J.`, latex: "K_i=\\tfrac{1}{2}mv_0^2" },
					{ id: "final", title: "Apply the work-energy theorem", explanation: `Kf = Ki + Wnc = ${fmt(result.initialKineticEnergy)} + (${fmt(frictionWork)}) = ${fmt(result.finalKineticEnergy)} J.`, latex: "K_f=K_i+W_{nc}" },
					{ id: "speed", title: "Convert kinetic energy to speed", explanation: `v = √(2Kf/m) = ${fmt(result.finalSpeed)} m/s.` }
				],
				finalAnswer: `${fmt(result.finalSpeed)} m/s`,
				misconceptions: [
					{ statement: "Friction work is positive because friction is a force.", correction: "Friction opposes the displacement, so the angle between force and displacement is 180° and the work is negative." },
					{ statement: "Speed decreases linearly with distance.", correction: "Kinetic energy decreases linearly with distance, so speed decreases as the square root of the remaining energy." }
				],
				verification: `The final kinetic energy ${fmt(result.finalKineticEnergy)} J is positive and less than the initial ${fmt(result.initialKineticEnergy)} J, as required for friction.`,
				difficulty: 0.55,
				parameters: { mass, initialSpeed, friction, distance, finalSpeed: result.finalSpeed },
				validation: ["work-energy-theorem", "positive-final-energy"],
				tags: ["energy", "work", "friction", "numeric"]
			});
		}
		if (variant === 1) {
			const force = rng.int(25, 80);
			const distance = rng.int(4, 12);
			const angleDeg = rng.pick([30, 40, 45, 60]);
			const solution = workDone({ force, displacement: distance, angleDeg });
			const result = requireValidSolution(solution, "work-done");
			return buildQuestion(context, workEnergyCase, {
				suffix: "angled-work",
				title: "Work done by an angled force",
				prompt: `A worker pulls a crate ${fmt(distance)} m across a level floor with a constant force of ${fmt(force)} N directed ${fmt(angleDeg)}° above the horizontal. What is the work done by the worker's force?`,
				format: "numeric",
				answer: { type: "numeric", value: result.work, unit: "J", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Only the component of force along the displacement does work.", "The parallel component is F cos θ.", "Multiply the parallel component by the displacement."],
				steps: [
					{ id: "component", title: "Resolve the force along the displacement", explanation: `F_parallel = F cos θ = ${fmt(force)} cos ${fmt(angleDeg)}° = ${fmt(result.parallelForce)} N.`, latex: "F_{\\parallel}=F\\cos\\theta" },
					{ id: "work", title: "Multiply by the displacement", explanation: `W = F_parallel d = ${fmt(result.parallelForce)} × ${fmt(distance)} = ${fmt(result.work)} J.`, latex: "W=Fd\\cos\\theta" },
					{ id: "check", title: "Check the sign", explanation: "The force has a component along the displacement, so the work is positive and less than Fd." }
				],
				finalAnswer: `${fmt(result.work)} J`,
				misconceptions: [
					{ statement: "Work equals force times distance even when the force is angled.", correction: "Only the component along the displacement contributes; use Fd cos θ." },
					{ statement: "The vertical component of the force does work because it lifts the crate.", correction: "If the displacement is horizontal, the vertical force component is perpendicular to it and does zero work." }
				],
				verification: `The work ${fmt(result.work)} J is less than the product Fd = ${fmt(force * distance)} J because cos ${fmt(angleDeg)}° is less than 1.`,
				difficulty: 0.4,
				parameters: { force, distance, angleDeg, work: result.work },
				validation: ["work-component", "cosine-projection"],
				tags: ["energy", "work", "angled-force", "numeric"]
			});
		}
		const mass = rng.int(2, 6);
		const initialSpeed = rng.int(2, 6);
		const finalSpeed = rng.int(8, 14);
		const initialHeight = 0;
		const finalHeight = rng.int(3, 8);
		const solution = workEnergyBalance({ mass, initialSpeed, finalSpeed, initialHeight, finalHeight });
		const result = requireValidSolution(solution, "work-energy-balance");
		return buildQuestion(context, workEnergyCase, {
			suffix: "required-work",
			title: "Nonconservative work required to change speed and height",
			prompt: `A ${fmt(mass)} kg cart moves at ${fmt(initialSpeed)} m/s at ground level. It is then at a height of ${fmt(finalHeight)} m and moving at ${fmt(finalSpeed)} m/s. What nonconservative work was done on the cart?`,
			format: "numeric",
			answer: { type: "numeric", value: result.requiredNonconservativeWork, unit: "J", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Compute the change in kinetic energy.", "Compute the change in gravitational potential energy.", "The nonconservative work is the sum of the changes in kinetic and potential energy."],
			steps: [
				{ id: "kinetic", title: "Compute the kinetic-energy change", explanation: `ΔK = ½m(vf² - vi²) = ${fmt(result.changeInKineticEnergy)} J.`, latex: "\\Delta K=\\tfrac{1}{2}m(v_f^2-v_i^2)" },
				{ id: "potential", title: "Compute the potential-energy change", explanation: `ΔU = mg(hf - hi) = ${fmt(result.changeInPotentialEnergy)} J.`, latex: "\\Delta U=mg\\Delta h" },
				{ id: "work", title: "Add the changes", explanation: `Wnc = ΔK + ΔU = ${fmt(result.requiredNonconservativeWork)} J.`, latex: "W_{nc}=\\Delta K+\\Delta U" },
				{ id: "interpret", title: "Interpret the sign", explanation: "A positive result means an external or nonconservative force must add energy to the cart." }
			],
			finalAnswer: `${fmt(result.requiredNonconservativeWork)} J`,
			misconceptions: [
				{ statement: "Only the speed change matters because the cart also changes height.", correction: "Both kinetic and gravitational potential energy change; the required work is their sum." },
				{ statement: "Nonconservative work equals the change in kinetic energy alone.", correction: "The work-energy theorem with gravity requires ΔK + ΔU = Wnc when gravity is treated as a potential energy." }
			],
			verification: `The final mechanical energy minus the initial mechanical energy is ${fmt(result.requiredNonconservativeWork)} J, matching the required nonconservative work.`,
			difficulty: 0.65,
			parameters: { mass, initialSpeed, finalSpeed, initialHeight, finalHeight, requiredWork: result.requiredNonconservativeWork },
			validation: ["work-energy-balance", "energy-sign"],
			tags: ["energy", "work", "nonconservative", "numeric"]
		});
	}
};
const powerCase: QuestionFamily = {
	id: "ap1.u3.power",
	version: "1.0.0",
	title: "Mechanical power",
	description: "Computes average or instantaneous power in lifting, pumping, and force-at-speed contexts.",
	unitIds: ["ap1.u3"],
	topicIds: ["ap1.u3.t5"],
	objectiveIds: ["ap1.u3.t5.o1", "ap1.u3.t5.o2"],
	conceptIds: ["concept.energy.power"],
	formats: ["numeric"],
	difficultyRange: [0.2, 0.8],
	modelKind: "energy-system",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("power");
		const variant = rng.int(0, 2);
		if (variant === 0) {
			const mass = rng.int(40, 90);
			const height = rng.int(6, 20);
			const time = rng.int(4, 12);
			const work = mass * 9.8 * height;
			const solution = power({ work, time });
			const result = requireValidSolution(solution, "power-lift");
			return buildQuestion(context, powerCase, {
				suffix: "lift",
				title: "Power needed to lift a load",
				prompt: `A motor lifts a ${fmt(mass)} kg load at constant speed through a height of ${fmt(height)} m in ${fmt(time)} s. What is the motor's average power output?`,
				format: "numeric",
				answer: { type: "numeric", value: result.power, unit: "W", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["At constant speed, the lifting force equals the load's weight.", "The work done is mgh.", "Average power is work divided by time."],
				steps: [
					{ id: "work", title: "Compute the lifting work", explanation: `The force equals the weight mg = ${fmt(mass * 9.8)} N, so W = mgh = ${fmt(work)} J.`, latex: "W=mgh" },
					{ id: "power", title: "Divide by the time", explanation: `P = W/t = ${fmt(work)}/${fmt(time)} = ${fmt(result.power)} W.`, latex: "P=\\frac{W}{t}" },
					{ id: "check", title: "Check the order of magnitude", explanation: "The result is a few kilowatts, consistent with a small motor lifting a person-sized load." }
				],
				finalAnswer: `${fmt(result.power)} W`,
				misconceptions: [
					{ statement: "Power equals work alone.", correction: "Power is the rate of doing work; the same work done faster requires more power." },
					{ statement: "The lifting force must exceed the weight to keep the load moving.", correction: "At constant speed the net force is zero, so the lifting force equals the weight." }
				],
				verification: `The work ${fmt(work)} J divided by ${fmt(time)} s gives ${fmt(result.power)} W, and the units J/s reduce to watts.`,
				difficulty: 0.35,
				parameters: { mass, height, time, power: result.power },
				validation: ["average-power", "constant-speed"],
				tags: ["energy", "power", "numeric"]
			});
		}
		if (variant === 1) {
			const work = rng.int(600, 5000);
			const time = rng.int(5, 20);
			const solution = power({ work, time });
			const result = requireValidSolution(solution, "power-pump");
			return buildQuestion(context, powerCase, {
				suffix: "pump",
				title: "Power from work and time",
				prompt: `A pump transfers ${fmt(work)} J of energy in ${fmt(time)} s. What is its average power?`,
				format: "numeric",
				answer: { type: "numeric", value: result.power, unit: "W", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Average power is energy transferred per unit time.", "Use P = W/t.", "The unit of power is the watt, equal to one joule per second."],
				steps: [
					{ id: "definition", title: "Use the average-power definition", explanation: "Power is the rate at which work is done or energy is transferred.", latex: "P=\\frac{W}{t}" },
					{ id: "substitute", title: "Substitute the given values", explanation: `P = ${fmt(work)} J / ${fmt(time)} s = ${fmt(result.power)} W.` },
					{ id: "units", title: "Check the units", explanation: "J/s is the definition of the watt, so the unit is consistent." }
				],
				finalAnswer: `${fmt(result.power)} W`,
				misconceptions: [
					{ statement: "Power is measured in joules.", correction: "Energy and work are measured in joules; power is measured in joules per second, or watts." },
					{ statement: "A larger energy transfer always means larger power.", correction: "Power also depends on the time interval; a large transfer over a long time can be low power." }
				],
				verification: `Multiplying ${fmt(result.power)} W by ${fmt(time)} s recovers ${fmt(work)} J.`,
				difficulty: 0.25,
				parameters: { work, time, power: result.power },
				validation: ["average-power", "unit-consistency"],
				tags: ["energy", "power", "numeric"]
			});
		}
		const force = rng.int(40, 120);
		const speed = rng.int(3, 10);
		const angleDeg = rng.pick([0, 20, 30, 45]);
		const solution = mechanicalPower({ force, speed, angleDeg });
		const result = requireValidSolution(solution, "mechanical-power");
		return buildQuestion(context, powerCase, {
			suffix: "force-speed",
			title: "Instantaneous power from force and speed",
			prompt: `A force of ${fmt(force)} N acts on a cart moving at a constant ${fmt(speed)} m/s. The force makes an angle of ${fmt(angleDeg)}° with the velocity. What power does the force deliver?`,
			format: "numeric",
			answer: { type: "numeric", value: result.power, unit: "W", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Instantaneous power is the force component along the velocity times the speed.", "Use P = Fv cos θ.", "At 0° the force is parallel to the velocity; at 90° it would deliver zero power."],
			steps: [
				{ id: "component", title: "Find the force component along the velocity", explanation: `F_parallel = F cos θ = ${fmt(force)} cos ${fmt(angleDeg)}° = ${fmt(force * Math.cos((angleDeg * Math.PI) / 180))} N.`, latex: "F_{\\parallel}=F\\cos\\theta" },
				{ id: "power", title: "Multiply by the speed", explanation: `P = F_parallel v = ${fmt(result.power)} W.`, latex: "P=Fv\\cos\\theta" },
				{ id: "check", title: "Check the angle dependence", explanation: "The power is largest when the force is parallel to the velocity and zero when perpendicular." }
			],
			finalAnswer: `${fmt(result.power)} W`,
			misconceptions: [
				{ statement: "Power is always force times speed, regardless of angle.", correction: "Only the component along the velocity does work; the general result is Fv cos θ." },
				{ statement: "A force perpendicular to motion delivers maximum power.", correction: "A perpendicular force does no work and delivers zero power." }
			],
			verification: `The work done in one second would be ${fmt(result.power)} J, consistent with the power in watts.`,
			difficulty: 0.5,
			parameters: { force, speed, angleDeg, power: result.power },
			validation: ["instantaneous-power", "cosine-projection"],
			tags: ["energy", "power", "force-speed", "numeric"]
		});
	}
};
const springSymbolic: QuestionFamily = {
	id: "ap1.u3.spring-energy-symbolic",
	version: "1.0.0",
	title: "Spring energy symbolically",
	description: "Derives spring potential energy, release speed, total oscillator energy, and maximum speed in symbols.",
	unitIds: ["ap1.u3", "ap1.u7"],
	topicIds: ["ap1.u3.t3", "ap1.u7.t4"],
	objectiveIds: ["ap1.u3.t3.o1", "ap1.u3.t3.o2", "ap1.u7.t4.o1"],
	conceptIds: ["concept.energy.spring-potential", "concept.oscillations.energy"],
	formats: ["symbolic"],
	difficultyRange: [0.3, 0.85],
	modelKind: "mass-spring",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("spring-symbolic");
		const variant = rng.int(0, 3);
		const sampleMass = 2;
		const sampleK = 200;
		const sampleX = 0.3;
		const expression = ["(1/2)*k*x^2", "sqrt(k*x^2/m)", "(1/2)*k*A^2", "A*sqrt(k/m)"][variant]!;
		const latex = ["\\frac{1}{2}kx^2", "\\sqrt{\\frac{kx^2}{m}}", "\\frac{1}{2}kA^2", "A\\sqrt{\\frac{k}{m}}"][variant]!;
		const variables = variant === 0 ? ["k", "x"] : variant === 1 ? ["k", "x", "m"] : variant === 2 ? ["k", "A"] : ["A", "k", "m"];
		let expected: number;
		if (variant === 0) {
			expected = requireValidSolution(springPotentialEnergy({ springConstant: sampleK, displacement: sampleX }), "spring-pe-sample").potentialEnergy;
		} else if (variant === 1) {
			expected = requireValidSolution(energyConservation({ mass: sampleMass, initialHeight: 0, finalHeight: 0, springConstant: sampleK, initialSpringDisplacement: sampleX, finalSpringDisplacement: 0 }), "spring-speed-sample").finalSpeed;
		} else {
			const shm = requireValidSolution(massSpringSHM({ mass: sampleMass, springConstant: sampleK, amplitude: sampleX }), "mass-spring-sample");
			expected = variant === 2 ? shm.totalEnergy : shm.maxSpeed;
		}
		const formula = variant === 0 ? 0.5 * sampleK * sampleX * sampleX : variant === 1 ? Math.sqrt((sampleK * sampleX * sampleX) / sampleMass) : variant === 2 ? 0.5 * sampleK * sampleX * sampleX : sampleX * Math.sqrt(sampleK / sampleMass);
		if (Math.abs(formula - expected) > 1e-9 * Math.max(1, Math.abs(expected))) throw new Error("Symbolic spring-energy formula failed its sample-value check.");
		const prompt = variant === 0
			? "A spring of constant k is stretched or compressed by a distance x from equilibrium. Write an expression for the elastic potential energy stored in the spring."
			: variant === 1
				? "A block of mass m is released from rest with a spring of constant k compressed by a distance x. The surface is frictionless. Write an expression for the block's speed when the spring returns to equilibrium."
				: variant === 2
					? "A mass on an ideal spring oscillates with amplitude A and spring constant k. Write an expression for the total mechanical energy of the oscillator."
					: "A mass on an ideal spring oscillates with amplitude A and spring constant k. Write an expression for the maximum speed of the mass.";
		return buildQuestion(context, springSymbolic, {
			suffix: `variant-${variant}`,
			title: "Symbolic spring energy",
			prompt,
			format: "symbolic",
			answer: { type: "symbolic", expression, variables, latex, conditions: ["Ideal spring", "No damping", "Equilibrium at x = 0"] },
			hints: ["Spring potential energy is ½kx².", "At maximum compression or extension, all energy is potential.", "At equilibrium, all energy is kinetic for the horizontal oscillator."],
			steps: [
				{ id: "energy", title: "Write the spring potential energy", explanation: "The elastic potential energy stored by an ideal spring is ½kx².", latex: "U_s=\\tfrac{1}{2}kx^2" },
				{ id: "conservation", title: "Apply energy conservation where needed", explanation: variant === 1 ? "The stored spring energy becomes kinetic energy at equilibrium." : variant === 2 || variant === 3 ? "The total energy is constant and equals the maximum potential energy at the turning point." : "The expression is already the stored energy." , latex: variant === 1 ? "\\tfrac{1}{2}kx^2=\\tfrac{1}{2}mv^2" : variant === 2 || variant === 3 ? "E=\\tfrac{1}{2}kA^2" : undefined },
				{ id: "result", title: "Solve for the requested quantity", explanation: `The final expression is ${expression}.`, latex },
				{ id: "check", title: "Check with sample values", explanation: `With m = ${fmt(sampleMass)} kg, k = ${fmt(sampleK)} N/m, and x = A = ${fmt(sampleX)} m, the expression gives ${fmt(formula)}, matching the numerical solver.` }
			],
			finalAnswer: expression,
			finalLatex: latex,
			misconceptions: [
				{ statement: "Spring potential energy is kx.", correction: "The energy is ½kx²; the factor of ½ comes from integrating the linearly increasing force." },
				{ statement: "Maximum speed occurs at maximum displacement.", correction: "At maximum displacement the speed is zero; maximum speed occurs at equilibrium where all energy is kinetic." }
			],
			verification: `The expression ${expression} matches the numerical spring-energy solver at the sample values.`,
			difficulty: 0.4 + variant * 0.1,
			parameters: { variant, expression, sampleMass, sampleK, sampleX },
			validation: ["symbolic-sample-check", "energy-conservation"],
			tags: ["energy", "spring", "symbolic"]
		});
	}
};
export const energyFamilies: readonly QuestionFamily[] = [workEnergyCase, powerCase, springSymbolic];
