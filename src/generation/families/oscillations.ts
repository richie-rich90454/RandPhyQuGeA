import { formatNumber } from "../../core/rational";
import { massSpringSHM, pendulumSHM } from "../../physics/oscillations";
import type { GenerationContext, GeneratedQuestion, QuestionFamily } from "../types";
import { buildQuestion, choiceSet, requireValidSolution } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
const massSpring: QuestionFamily = {
	id: "ap1.u7.mass-spring-shm",
	version: "1.0.0",
	title: "Mass-spring simple harmonic motion",
	description: "Computes period, frequency, maximum speed, and oscillator energy from mass, spring constant, and amplitude.",
	unitIds: ["ap1.u7"],
	topicIds: ["ap1.u7.t2", "ap1.u7.t4"],
	objectiveIds: ["ap1.u7.t2.o1", "ap1.u7.t4.o1", "ap1.u7.t1.o2"],
	conceptIds: ["concept.oscillations.mass-spring", "concept.oscillations.period", "concept.oscillations.energy"],
	formats: ["numeric"],
	difficultyRange: [0.2, 0.8],
	modelKind: "mass-spring",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("mass-spring");
		const mass = rng.pick([0.5, 1, 1.5, 2, 3]);
		const springConstant = rng.pick([20, 40, 50, 80, 100]);
		const amplitude = rng.pick([0.1, 0.15, 0.2, 0.25, 0.3]);
		const variant = rng.int(0, 3);
		const solution = massSpringSHM({ mass, springConstant, amplitude });
		const result = requireValidSolution(solution, "mass-spring");
		if (variant === 0) {
			return buildQuestion(context, massSpring, {
				suffix: "period",
				title: "Period of a mass-spring oscillator",
				prompt: `A ${fmt(mass)} kg block on a frictionless horizontal surface is attached to an ideal spring of constant ${fmt(springConstant)} N/m. The block is displaced ${fmt(amplitude)} m from equilibrium and released. What is the period of oscillation?`,
				format: "numeric",
				answer: { type: "numeric", value: result.period, unit: "s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["The angular frequency of a mass-spring oscillator is ω = √(k/m).", "The period is T = 2π/ω.", "The amplitude does not affect the period for an ideal spring."],
				steps: [
					{ id: "omega", title: "Compute the angular frequency", explanation: `ω = √(k/m) = √(${fmt(springConstant)}/${fmt(mass)}) = ${fmt(result.angularFrequency)} rad/s.`, latex: "\\omega=\\sqrt{\\frac{k}{m}}" },
					{ id: "period", title: "Convert angular frequency to period", explanation: `T = 2π/ω = ${fmt(result.period)} s.`, latex: "T=\\frac{2\\pi}{\\omega}" },
					{ id: "check", title: "Check the independence from amplitude", explanation: "The ideal spring is linear, so the period does not depend on the amplitude." }
				],
				finalAnswer: `${fmt(result.period)} s`,
				misconceptions: [
					{ statement: "A larger amplitude gives a longer period.", correction: "For an ideal mass-spring oscillator the period is independent of amplitude; larger amplitude means larger maximum speed, not a longer period." },
					{ statement: "The period is 2π√(m/k) but the frequency is 2π√(k/m).", correction: "Frequency is the reciprocal of period: f = (1/2π)√(k/m)." }
				],
				verification: `The period ${fmt(result.period)} s corresponds to a frequency of ${fmt(result.frequency)} Hz, and Tf = 1.`,
				difficulty: 0.35,
				parameters: { mass, springConstant, amplitude, period: result.period },
				validation: ["mass-spring-frequency", "positive-period"],
				tags: ["oscillations", "mass-spring", "period", "numeric"]
			});
		}
		if (variant === 1) {
			return buildQuestion(context, massSpring, {
				suffix: "frequency",
				title: "Frequency of a mass-spring oscillator",
				prompt: `A ${fmt(mass)} kg block is attached to a spring of constant ${fmt(springConstant)} N/m on a frictionless surface. What is the oscillation frequency?`,
				format: "numeric",
				answer: { type: "numeric", value: result.frequency, unit: "Hz", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Compute the angular frequency first: ω = √(k/m).", "Frequency is f = ω/(2π).", "The unit hertz means one cycle per second."],
				steps: [
					{ id: "omega", title: "Compute ω", explanation: `ω = √(${fmt(springConstant)}/${fmt(mass)}) = ${fmt(result.angularFrequency)} rad/s.`, latex: "\\omega=\\sqrt{\\frac{k}{m}}" },
					{ id: "frequency", title: "Convert to ordinary frequency", explanation: `f = ω/(2π) = ${fmt(result.frequency)} Hz.`, latex: "f=\\frac{1}{2\\pi}\\sqrt{\\frac{k}{m}}" },
					{ id: "check", title: "Check against the period", explanation: `The period is ${fmt(result.period)} s, and 1/${fmt(result.period)} s = ${fmt(result.frequency)} Hz.` }
				],
				finalAnswer: `${fmt(result.frequency)} Hz`,
				misconceptions: [
					{ statement: "Frequency is measured in rad/s.", correction: "Angular frequency is rad/s; ordinary frequency is cycles per second, or hertz." },
					{ statement: "Frequency increases when the mass increases.", correction: "Frequency decreases with increasing mass because a larger mass is harder to accelerate." }
				],
				verification: `Multiplying ${fmt(result.frequency)} Hz by the period ${fmt(result.period)} s gives approximately 1.`,
				difficulty: 0.3,
				parameters: { mass, springConstant, amplitude, frequency: result.frequency },
				validation: ["mass-spring-frequency", "unit-consistency"],
				tags: ["oscillations", "mass-spring", "frequency", "numeric"]
			});
		}
		if (variant === 2) {
			return buildQuestion(context, massSpring, {
				suffix: "max-speed",
				title: "Maximum speed of a mass-spring oscillator",
				prompt: `A ${fmt(mass)} kg block on a frictionless surface oscillates on a spring of constant ${fmt(springConstant)} N/m with amplitude ${fmt(amplitude)} m. What is the maximum speed of the block?`,
				format: "numeric",
				answer: { type: "numeric", value: result.maxSpeed, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Maximum speed occurs at the equilibrium position.", "The maximum speed is vmax = Aω.", "Compute ω = √(k/m) first."],
				steps: [
					{ id: "omega", title: "Compute the angular frequency", explanation: `ω = √(${fmt(springConstant)}/${fmt(mass)}) = ${fmt(result.angularFrequency)} rad/s.`, latex: "\\omega=\\sqrt{\\frac{k}{m}}" },
					{ id: "speed", title: "Multiply by the amplitude", explanation: `vmax = Aω = ${fmt(amplitude)} × ${fmt(result.angularFrequency)} = ${fmt(result.maxSpeed)} m/s.`, latex: "v_{\\max}=A\\omega" },
					{ id: "energy", title: "Check with energy", explanation: `The total energy is ½kA² = ${fmt(result.totalEnergy)} J, and ½mvmax² gives the same value.` }
				],
				finalAnswer: `${fmt(result.maxSpeed)} m/s`,
				misconceptions: [
					{ statement: "Maximum speed occurs at maximum displacement.", correction: "At maximum displacement the velocity is zero; the speed is maximum at equilibrium." },
					{ statement: "Maximum speed depends on mass only through the amplitude.", correction: "The angular frequency also depends on mass, so vmax = A√(k/m) decreases as mass increases." }
				],
				verification: `The kinetic energy at maximum speed, ½mvmax², equals the total spring energy ${fmt(result.totalEnergy)} J.`,
				difficulty: 0.45,
				parameters: { mass, springConstant, amplitude, maxSpeed: result.maxSpeed },
				validation: ["mass-spring-shm", "energy-equivalence"],
				tags: ["oscillations", "mass-spring", "maximum-speed", "numeric"]
			});
		}
		return buildQuestion(context, massSpring, {
			suffix: "energy",
			title: "Total energy of a mass-spring oscillator",
			prompt: `A block oscillates on an ideal spring of constant ${fmt(springConstant)} N/m with amplitude ${fmt(amplitude)} m. What is the total mechanical energy of the oscillator?`,
			format: "numeric",
			answer: { type: "numeric", value: result.totalEnergy, unit: "J", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["At maximum displacement, all the energy is spring potential energy.", "The total energy is ½kA².", "The mass is not needed for the total energy when the amplitude and spring constant are known."],
			steps: [
				{ id: "turning", title: "Use the turning point", explanation: "At maximum displacement the speed is zero, so the total energy equals the spring potential energy.", latex: "E=\\tfrac{1}{2}kA^2" },
				{ id: "substitute", title: "Substitute the values", explanation: `E = ½(${fmt(springConstant)})(${fmt(amplitude)})² = ${fmt(result.totalEnergy)} J.` },
				{ id: "check", title: "Check against maximum kinetic energy", explanation: `The maximum speed ${fmt(result.maxSpeed)} m/s gives the same total energy through ½mvmax².` }
			],
			finalAnswer: `${fmt(result.totalEnergy)} J`,
			misconceptions: [
				{ statement: "The total energy is ½mv² at every point.", correction: "The energy alternates between potential and kinetic; only the sum remains constant." },
				{ statement: "The total energy is kA.", correction: "The correct expression is ½kA²; the factor of ½ comes from the triangular force-displacement graph." }
			],
			verification: `The potential energy at the turning point is ${fmt(result.totalEnergy)} J, equal to the kinetic energy at equilibrium.`,
			difficulty: 0.4,
			parameters: { mass, springConstant, amplitude, totalEnergy: result.totalEnergy },
			validation: ["oscillator-energy", "turning-point"],
			tags: ["oscillations", "mass-spring", "energy", "numeric"]
		});
	}
};
const pendulum: QuestionFamily = {
	id: "ap1.u7.pendulum",
	version: "1.0.0",
	title: "Simple pendulum and the small-angle approximation",
	description: "Tests period calculations and conceptual dependence on length, gravity, mass, and amplitude.",
	unitIds: ["ap1.u7"],
	topicIds: ["ap1.u7.t2", "ap1.u7.t1"],
	objectiveIds: ["ap1.u7.t2.o1", "ap1.u7.t1.o1"],
	conceptIds: ["concept.oscillations.pendulum", "concept.oscillations.small-angle"],
	formats: ["multiple-choice"],
	difficultyRange: [0.25, 0.8],
	modelKind: "pendulum",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("pendulum");
		const variant = rng.int(0, 3);
		if (variant === 0) {
			const length = rng.pick([1, 1.5, 2, 2.5]);
			const amplitudeDeg = rng.pick([4, 5, 6]);
			const solution = pendulumSHM({ length, amplitudeDeg });
			const result = requireValidSolution(solution, "pendulum-period");
			const correct = { content: `${fmt(result.period)} s`, rationale: "For a small-angle pendulum, T = 2π√(L/g)." };
			const choices = choiceSet(rng, correct, [
				{ content: `${fmt(2 * Math.PI * Math.sqrt(9.8 / length))} s`, rationale: "This inverts the length and gravity inside the square root." },
				{ content: `${fmt((2 * Math.PI * length) / 9.8)} s`, rationale: "This omits the square root and misplaces the gravitational acceleration." },
				{ content: `${fmt(2 * Math.PI * Math.sqrt(length / (2 * 9.8)))} s`, rationale: "This inserts an extra factor of 2 under the square root." }
			]);
			return buildQuestion(context, pendulum, {
				suffix: "period",
				title: "Period of a small-angle pendulum",
				prompt: `A simple pendulum of length ${fmt(length)} m is released from a small angle of ${fmt(amplitudeDeg)}°. What is its period? Take g = 9.8 m/s².`,
				format: "multiple-choice",
				choices: choices.choices,
				answer: { type: "choice", correctIds: choices.correctIds },
				hints: ["For small angles, the restoring force is proportional to the displacement.", "The period is T = 2π√(L/g).", "The mass and the small amplitude do not affect the period."],
				steps: [
					{ id: "model", title: "Apply the small-angle model", explanation: "The small-angle approximation sin θ ≈ θ makes the pendulum simple harmonic.", principle: "Simple harmonic motion" },
					{ id: "period", title: "Use the pendulum period formula", explanation: `T = 2π√(L/g) = ${fmt(result.period)} s.`, latex: "T=2\\pi\\sqrt{\\frac{L}{g}}" },
					{ id: "check", title: "Check the independence from mass", explanation: "The mass does not appear in the period formula; a heavier bob has a larger restoring force but also a larger inertia." }
				],
				finalAnswer: `${fmt(result.period)} s`,
				misconceptions: [
					{ statement: "A heavier bob has a longer period.", correction: "Mass cancels from the small-angle period formula, so the period is independent of mass." },
					{ statement: "A larger amplitude always increases the period.", correction: "Within the small-angle approximation the period is independent of amplitude; at large angles the period increases only slightly until the approximation fails." }
				],
				verification: `For L = ${fmt(length)} m, 2π√(L/g) = ${fmt(result.period)} s, matching the selected option.`,
				difficulty: 0.4,
				parameters: { length, amplitudeDeg, period: result.period },
				validation: ["pendulum-period", "small-angle"],
				tags: ["oscillations", "pendulum", "period", "multiple-choice"]
			});
		}
		if (variant === 1) {
			const choices = choiceSet(
				rng,
				{ content: "Quadruple the pendulum length.", rationale: "The period is proportional to √L, so multiplying L by 4 multiplies T by 2." },
				[
					{ content: "Double the pendulum length.", rationale: "Doubling L multiplies the period by √2, not 2." },
					{ content: "Double the mass of the bob.", rationale: "The period is independent of the bob mass in the small-angle limit." },
					{ content: "Double the amplitude while staying small-angle.", rationale: "The small-angle period is independent of amplitude." }
				]
			);
			return buildQuestion(context, pendulum, {
				suffix: "quadruple-period",
				title: "Changing the period of a pendulum",
				prompt: "A simple pendulum oscillates with a small amplitude. Which change alone will double its period?",
				format: "multiple-choice",
				choices: choices.choices,
				answer: { type: "choice", correctIds: choices.correctIds },
				hints: ["The period is proportional to the square root of the length.", "To double a square-root dependence, multiply the inside by four.", "Mass and small amplitude do not affect the period."],
				steps: [
					{ id: "formula", title: "Recall the period dependence", explanation: "For small oscillations, T = 2π√(L/g).", latex: "T\\propto\\sqrt{L}" },
					{ id: "scaling", title: "Determine the length factor", explanation: "If T is to double, then √L must double, so L must be multiplied by four.", latex: "\\sqrt{4L}=2\\sqrt{L}" },
					{ id: "check", title: "Check the other options", explanation: "Doubling the length gives a factor √2; mass and amplitude do not enter the small-angle period." }
				],
				finalAnswer: "Quadruple the pendulum length.",
				misconceptions: [
					{ statement: "Doubling the length doubles the period.", correction: "The period scales with the square root of the length, so doubling the length multiplies the period by only √2." },
					{ statement: "Increasing the mass increases the period.", correction: "Mass cancels in the small-angle period formula." }
				],
				verification: "Substituting 4L into T = 2π√(L/g) gives 2T, while doubling the mass or small amplitude leaves T unchanged.",
				difficulty: 0.45,
				parameters: { variant: "quadruple-period" },
				validation: ["pendulum-scaling", "small-angle"],
				tags: ["oscillations", "pendulum", "conceptual", "multiple-choice"]
			});
		}
		if (variant === 2) {
			const choices = choiceSet(
				rng,
				{ content: "The period is unchanged.", rationale: "For small angles the period is independent of amplitude, so doubling a small amplitude does not change it." },
				[
					{ content: "The period doubles.", rationale: "This would be true if period were proportional to amplitude, which it is not in the small-angle regime." },
					{ content: "The period halves.", rationale: "There is no inverse dependence on amplitude in the small-angle model." },
					{ content: "The period quadruples.", rationale: "The period is independent of small amplitude; it is the length that sets the period." }
				]
			);
			return buildQuestion(context, pendulum, {
				suffix: "amplitude-independence",
				title: "Amplitude and pendulum period",
				prompt: "A simple pendulum oscillates at a small angle. If its amplitude is doubled while remaining small, what happens to its period?",
				format: "multiple-choice",
				choices: choices.choices,
				answer: { type: "choice", correctIds: choices.correctIds },
				hints: ["The small-angle period formula contains only length and gravity.", "In simple harmonic motion, the period is independent of amplitude.", "Large amplitudes eventually break the small-angle approximation."],
				steps: [
					{ id: "shm", title: "Recognize simple harmonic motion", explanation: "At small angles the restoring force is approximately linear in displacement, so the motion is simple harmonic.", principle: "Simple harmonic motion" },
					{ id: "period", title: "Inspect the period formula", explanation: "T = 2π√(L/g) contains no amplitude term.", latex: "T=2\\pi\\sqrt{\\frac{L}{g}}" },
					{ id: "conclude", title: "Conclude the effect", explanation: "Doubling a small amplitude leaves the period unchanged; only the maximum speed and displacement increase." }
				],
				finalAnswer: "The period is unchanged.",
				misconceptions: [
					{ statement: "A larger swing always takes longer.", correction: "For small amplitudes the period is independent of amplitude; large-amplitude corrections are a separate, higher-order effect." },
					{ statement: "Amplitude affects the period because the path is longer.", correction: "The longer path is traveled at a proportionally higher average speed, leaving the period unchanged in the small-angle limit." }
				],
				verification: "The period formula T = 2π√(L/g) has no amplitude dependence, so doubling a small amplitude cannot change T.",
				difficulty: 0.35,
				parameters: { variant: "amplitude-independence" },
				validation: ["pendulum-scaling", "small-angle"],
				tags: ["oscillations", "pendulum", "conceptual", "multiple-choice"]
			});
		}
		const choices = choiceSet(
			rng,
			{ content: "The period is longer because the gravitational acceleration is smaller.", rationale: "T = 2π√(L/g); a smaller g in the denominator increases the period." },
			[
				{ content: "The period is the same because the mass is unchanged.", rationale: "The period depends on g and length, not on mass." },
				{ content: "The period is shorter because the gravitational acceleration is smaller.", rationale: "A smaller g makes the denominator smaller, which increases the period rather than decreasing it." },
				{ content: "The period is longer because the pendulum length increases on the Moon.", rationale: "The length is a property of the pendulum, not of the local gravity." }
			]
		);
		return buildQuestion(context, pendulum, {
			suffix: "moon-gravity",
			title: "Pendulum period under reduced gravity",
			prompt: "A simple pendulum has a period T on Earth. It is taken to the Moon, where the gravitational acceleration is smaller. How does its small-angle period compare with its period on Earth?",
			format: "multiple-choice",
			choices: choices.choices,
			answer: { type: "choice", correctIds: choices.correctIds },
			hints: ["The period is T = 2π√(L/g).", "The gravitational acceleration appears in the denominator.", "A smaller denominator makes the square root larger."],
			steps: [
				{ id: "formula", title: "Write the period formula", explanation: "The small-angle period depends on length and local gravitational acceleration.", latex: "T=2\\pi\\sqrt{\\frac{L}{g}}" },
				{ id: "compare", title: "Compare the gravitational accelerations", explanation: "The Moon's gravitational acceleration is smaller than Earth's, so L/g is larger on the Moon.", principle: "Proportional reasoning" },
				{ id: "conclude", title: "Conclude the effect on period", explanation: "A larger value under the square root gives a longer period on the Moon." }
			],
			finalAnswer: "The period is longer because the gravitational acceleration is smaller.",
			misconceptions: [
				{ statement: "The period is unchanged because the pendulum's mass is unchanged.", correction: "The period depends on g and L, not on the bob mass; a smaller g lengthens the period." },
				{ statement: "A smaller gravitational acceleration makes the pendulum swing faster.", correction: "A smaller restoring force for the same displacement produces a smaller acceleration and a longer period." }
			],
			verification: "With g smaller, √(L/g) is larger, so T = 2π√(L/g) is longer.",
			difficulty: 0.4,
			parameters: { variant: "moon-gravity" },
			validation: ["pendulum-scaling", "gravity-dependence"],
			tags: ["oscillations", "pendulum", "gravity", "multiple-choice"]
		});
	}
};
export const oscillationFamilies: readonly QuestionFamily[] = [massSpring, pendulum];
