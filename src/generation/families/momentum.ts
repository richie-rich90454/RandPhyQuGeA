import { formatNumber } from "../../core/rational";
import { collision1D, collision2D, impulse, impulseMomentumTheorem } from "../../physics/momentum";
import { vector2 } from "../../physics/types";
import type { GenerationContext, GeneratedQuestion, QuestionFamily } from "../types";
import { buildQuestion, requireValidSolution } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
const elasticCollision: QuestionFamily = {
	id: "ap1.u4.elastic-collision",
	version: "1.0.0",
	title: "Elastic collisions in one dimension",
	description: "Solves elastic collisions with equal or unequal masses and moving or stationary targets.",
	unitIds: ["ap1.u4"],
	topicIds: ["ap1.u4.t4"],
	objectiveIds: ["ap1.u4.t4.o1", "ap1.u4.t4.o2"],
	conceptIds: ["concept.momentum.elastic-collision", "concept.momentum.conservation"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "collision-1d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("elastic-collision");
		const variant = rng.int(0, 2);
		if (variant === 0) {
			const mass = rng.int(2, 5);
			const speed = rng.int(4, 9);
			const solution = collision1D({ mass1: mass, velocity1: speed, mass2: mass, velocity2: 0, kind: "elastic" });
			const result = requireValidSolution(solution, "elastic-equal-mass");
			return buildQuestion(context, elasticCollision, {
				suffix: "equal-mass",
				title: "Equal-mass elastic collision",
				prompt: `A ${fmt(mass)} kg ball moving east at ${fmt(speed)} m/s collides elastically with an identical ball at rest. Take east as positive. What is the velocity of the target ball after the collision?`,
				format: "numeric",
				answer: { type: "numeric", value: result.finalVelocity2, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Both momentum and kinetic energy are conserved.", "For equal masses in a head-on elastic collision, the velocities exchange.", "The target ball starts at rest, so it takes the incoming ball's velocity."],
				steps: [
					{ id: "conservation", title: "Write the conservation laws", explanation: "Momentum and kinetic energy are both conserved in an elastic collision.", latex: "m_1v_1+m_2v_2=m_1v_1'+m_2v_2'" },
					{ id: "equal", title: "Use the equal-mass simplification", explanation: "With equal masses and a stationary target, the final velocities exchange: the incoming ball stops and the target moves off at the original speed.", latex: "v_1'=0,\\quad v_2'=v_1" },
					{ id: "result", title: "Evaluate the target velocity", explanation: `The target ball moves east at ${fmt(result.finalVelocity2)} m/s.` }
				],
				finalAnswer: `${fmt(result.finalVelocity2)} m/s`,
				misconceptions: [
					{ statement: "Both balls move forward after the collision.", correction: "For equal masses in a head-on elastic collision with a stationary target, the first ball stops and the second takes its velocity." },
					{ statement: "Kinetic energy is lost in an elastic collision.", correction: "Elastic means kinetic energy is conserved; only inelastic collisions lose kinetic energy." }
				],
				verification: `Momentum after the collision is ${fmt(result.momentumAfter)} kg·m/s, equal to the initial ${fmt(result.momentumBefore)} kg·m/s, and the kinetic energies agree at ${fmt(result.kineticEnergyBefore)} J.`,
				difficulty: 0.45,
				parameters: { mass, speed, finalVelocity2: result.finalVelocity2 },
				validation: ["momentum-conservation", "energy-conservation"],
				tags: ["momentum", "collision", "elastic", "numeric"],
				diagram: { kind: "collision", caption: "Equal-mass elastic collision", before: [{ label: "Ball 1", velocity: speed }, { label: "Ball 2", velocity: 0 }], after: [{ label: "Ball 1", velocity: result.finalVelocity1 }, { label: "Ball 2", velocity: result.finalVelocity2 }] }
			});
		}
		if (variant === 1) {
			const mass1 = rng.int(2, 5);
			const mass2 = rng.int(6, 10);
			const speed = rng.int(6, 12);
			const solution = collision1D({ mass1, velocity1: speed, mass2, velocity2: 0, kind: "elastic" });
			const result = requireValidSolution(solution, "elastic-heavy-target");
			return buildQuestion(context, elasticCollision, {
				suffix: "heavy-target",
				title: "Elastic collision with a heavier target",
				prompt: `A ${fmt(mass1)} kg cart moving east at ${fmt(speed)} m/s collides elastically with a ${fmt(mass2)} kg cart at rest. Take east as positive. What is the velocity of the heavier cart after the collision?`,
				format: "numeric",
				answer: { type: "numeric", value: result.finalVelocity2, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Use momentum conservation and the elastic relative-velocity condition.", "For a stationary target, v2' = 2m1v1/(m1 + m2).", "The heavier target moves forward but slower than the incoming cart."],
				steps: [
					{ id: "momentum", title: "Write momentum conservation", explanation: "The total momentum before the collision is m1v1.", latex: "m_1v_1=m_1v_1'+m_2v_2'" },
					{ id: "elastic", title: "Use the elastic condition", explanation: "In a one-dimensional elastic collision, the relative speed of approach equals the relative speed of separation.", latex: "v_1-v_2=-(v_1'-v_2')" },
					{ id: "solve", title: "Solve for the target velocity", explanation: `With v2 = 0, v2' = 2m1v1/(m1 + m2) = ${fmt(result.finalVelocity2)} m/s.`, latex: "v_2'=\\frac{2m_1v_1}{m_1+m_2}" },
					{ id: "check", title: "Check momentum and energy", explanation: `The final momentum ${fmt(result.momentumAfter)} kg·m/s matches the initial value, and the kinetic energy is unchanged at ${fmt(result.kineticEnergyBefore)} J.` }
				],
				finalAnswer: `${fmt(result.finalVelocity2)} m/s`,
				misconceptions: [
					{ statement: "The heavier target remains at rest because it is heavier.", correction: "It moves forward with a smaller velocity; only an infinitely massive target would remain effectively at rest." },
					{ statement: "The incoming cart continues forward after hitting a heavier target.", correction: "The incoming cart is lighter than the target, so it rebounds; an incoming cart heavier than the target would continue forward, and an equal-mass incoming cart would stop." }
				],
				verification: `Substituting into momentum conservation gives ${fmt(mass1 * speed)} = ${fmt(mass1 * result.finalVelocity1)} + ${fmt(mass2 * result.finalVelocity2)} kg·m/s, and the kinetic energies are equal.`,
				difficulty: 0.65,
				parameters: { mass1, mass2, speed, finalVelocity1: result.finalVelocity1, finalVelocity2: result.finalVelocity2 },
				validation: ["momentum-conservation", "energy-conservation"],
				tags: ["momentum", "collision", "elastic", "numeric"]
			});
		}
		const mass1 = rng.int(2, 5);
		const mass2 = rng.int(3, 7);
		const velocity1 = rng.int(4, 9);
		const velocity2 = -rng.int(2, 5);
		const solution = collision1D({ mass1, velocity1, mass2, velocity2, kind: "elastic" });
		const result = requireValidSolution(solution, "elastic-moving-target");
		return buildQuestion(context, elasticCollision, {
			suffix: "two-moving",
			title: "Elastic collision between two moving carts",
			prompt: `A ${fmt(mass1)} kg cart moves east at ${fmt(velocity1)} m/s and a ${fmt(mass2)} kg cart moves west at ${fmt(Math.abs(velocity2))} m/s. They collide elastically. Take east as positive. What is the final velocity of the ${fmt(mass1)} kg cart?`,
			format: "numeric",
			answer: { type: "numeric", value: result.finalVelocity1, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Assign the westward velocity a negative sign.", "Use both momentum conservation and the elastic relative-velocity condition.", "Solve the two equations for the two final velocities."],
			steps: [
				{ id: "signs", title: "Assign signs", explanation: `v1 = +${fmt(velocity1)} m/s and v2 = -${fmt(Math.abs(velocity2))} m/s.`, principle: "Sign convention" },
				{ id: "equations", title: "Write the two conservation equations", explanation: "Momentum conservation is linear; the elastic condition relates the relative velocities.", latex: "m_1v_1+m_2v_2=m_1v_1'+m_2v_2',\\quad v_1-v_2=-(v_1'-v_2')" },
				{ id: "solve", title: "Solve for the final velocity", explanation: `The final velocity of the first cart is ${fmt(result.finalVelocity1)} m/s, with the sign indicating its direction.`, latex: "v_1'=\\frac{(m_1-m_2)v_1+2m_2v_2}{m_1+m_2}" },
				{ id: "check", title: "Check the invariants", explanation: `The final momentum ${fmt(result.momentumAfter)} kg·m/s equals the initial momentum, and the kinetic energy is conserved.` }
			],
			finalAnswer: `${fmt(result.finalVelocity1)} m/s`,
			misconceptions: [
				{ statement: "The final velocities are always positive after a collision.", correction: "A cart can rebound, giving a negative final velocity in the chosen frame." },
				{ statement: "Use kinetic energy conservation alone to find both final velocities.", correction: "One energy equation plus one momentum equation determine two unknowns; energy alone is not enough." }
			],
			verification: `The final velocities satisfy momentum conservation (${fmt(result.momentumBefore)} kg·m/s) and kinetic-energy conservation (${fmt(result.kineticEnergyBefore)} J).`,
			difficulty: 0.8,
			parameters: { mass1, mass2, velocity1, velocity2, finalVelocity1: result.finalVelocity1, finalVelocity2: result.finalVelocity2 },
			validation: ["momentum-conservation", "energy-conservation", "signed-velocities"],
			tags: ["momentum", "collision", "elastic", "numeric"]
		});
	}
};
const inelastic2D: QuestionFamily = {
	id: "ap1.u4.inelastic-collision-2d",
	version: "1.0.0",
	title: "Perfectly inelastic collisions in two dimensions",
	description: "Combines momentum components for sticking collisions and asks for speed, direction, or lost kinetic energy.",
	unitIds: ["ap1.u4"],
	topicIds: ["ap1.u4.t3", "ap1.u4.t4"],
	objectiveIds: ["ap1.u4.t3.o1", "ap1.u4.t3.o2", "ap1.u4.t4.o1"],
	conceptIds: ["concept.momentum.perfectly-inelastic", "concept.momentum.two-dimensional"],
	formats: ["numeric"],
	difficultyRange: [0.35, 0.9],
	modelKind: "collision-2d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("inelastic-2d");
		const variant = rng.int(0, 2);
		const mass1 = rng.int(2, 6);
		const mass2 = rng.int(3, 7);
		const speed1 = rng.int(5, 10);
		const speed2 = rng.int(3, 8);
		const solution = collision2D({ mass1, velocity1: vector2(speed1, 0), mass2, velocity2: vector2(0, speed2), kind: "perfectly-inelastic" });
		const result = requireValidSolution(solution, "inelastic-2d");
		const common = variant === 0 ? `${fmt(result.speed1)} m/s` : variant === 1 ? `${fmt(result.direction1Deg)}°` : `${fmt(result.energyLost)} J`;
		const ask = ["speed of the combined object", "direction of the combined velocity", "kinetic energy lost in the collision"][variant]!;
		const unit = ["m/s", "deg", "J"][variant]!;
		const answerValue = [result.speed1, result.direction1Deg, result.energyLost][variant]!;
		return buildQuestion(context, inelastic2D, {
			suffix: `unknown-${variant}`,
			title: `Two-dimensional inelastic collision: ${ask}`,
			prompt: `A ${fmt(mass1)} kg lump of clay moves east at ${fmt(speed1)} m/s and collides with a ${fmt(mass2)} kg lump moving north at ${fmt(speed2)} m/s. The lumps stick together. What is the ${ask}${variant === 1 ? " measured counterclockwise from east" : ""}?`,
			format: "numeric",
			answer: { type: "numeric", value: answerValue, unit, toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Momentum is conserved independently in the east and north directions.", "The final momentum components are the sums of the initial components.", "The combined mass is the sum of the two masses."],
			steps: [
				{ id: "components", title: "Write the initial momentum components", explanation: `p_east = ${fmt(mass1 * speed1)} kg·m/s and p_north = ${fmt(mass2 * speed2)} kg·m/s.`, principle: "Component conservation" },
				{ id: "final", title: "Divide by the combined mass", explanation: `The combined momentum has components (${fmt(result.momentumAfter.x)}, ${fmt(result.momentumAfter.y)}) kg·m/s and the combined mass is ${fmt(mass1 + mass2)} kg.` },
				{ id: "target", title: `Compute the ${ask}`, explanation: variant === 0 ? `The final speed is √(v_east² + v_north²) = ${fmt(result.speed1)} m/s.` : variant === 1 ? `The direction is arctan(p_north/p_east) = ${fmt(result.direction1Deg)}° from east.` : `The kinetic energy lost is K_i - K_f = ${fmt(result.energyLost)} J.` },
				{ id: "check", title: "Check momentum and energy", explanation: `The final momentum ${fmt(result.momentumAfter.x)} kg·m/s east and ${fmt(result.momentumAfter.y)} kg·m/s north equals the initial momentum, and the kinetic energy after is less than before.` }
			],
			finalAnswer: `${fmt(answerValue)} ${unit}`,
			misconceptions: [
				{ statement: "The final speed is the average of the two speeds.", correction: "The final velocity is the vector sum of momenta divided by the total mass; the components must be combined as vectors." },
				{ statement: "Kinetic energy is conserved because momentum is conserved.", correction: "Perfectly inelastic collisions conserve momentum but lose kinetic energy to deformation and heat." }
			],
			verification: `The final momentum components match the initial values, and the energy loss ${fmt(result.energyLost)} J is nonnegative.`,
			difficulty: 0.55 + variant * 0.1,
			parameters: { mass1, mass2, speed1, speed2, finalSpeed: result.speed1, direction: result.direction1Deg, energyLost: result.energyLost },
			validation: ["two-dimensional-momentum", "energy-loss-nonnegative"],
			tags: ["momentum", "collision", "inelastic", "two-dimensional", "numeric"],
			curriculumNotes: ["The direction is measured counterclockwise from east."]
		});
	}
};
const impulseCase: QuestionFamily = {
	id: "ap1.u4.impulse",
	version: "1.0.0",
	title: "Impulse and momentum change",
	description: "Relates impulse to momentum change for a constant force and a velocity change.",
	unitIds: ["ap1.u4"],
	topicIds: ["ap1.u4.t2"],
	objectiveIds: ["ap1.u4.t2.o1", "ap1.u4.t2.o2"],
	conceptIds: ["concept.momentum.impulse", "concept.momentum.impulse-momentum-theorem"],
	formats: ["numeric"],
	difficultyRange: [0.2, 0.75],
	modelKind: "collision-1d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("impulse");
		const variant = rng.int(0, 1);
		if (variant === 0) {
			const force = rng.int(20, 120);
			const time = rng.pick([0.2, 0.3, 0.4, 0.5, 0.8]);
			const solution = impulse({ force, time });
			const result = requireValidSolution(solution, "impulse");
			return buildQuestion(context, impulseCase, {
				suffix: "force-time",
				title: "Impulse from a constant force",
				prompt: `A constant force of ${fmt(force)} N acts on a cart for ${fmt(time)} s. What impulse does the force deliver?`,
				format: "numeric",
				answer: { type: "numeric", value: result.impulse, unit: "N*s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Impulse is force multiplied by the time interval for a constant force.", "Use J = FΔt.", "The impulse has the same direction as the force."],
				steps: [
					{ id: "definition", title: "Use the impulse definition", explanation: "For a constant force, impulse is the force times the contact time.", latex: "J=F\\Delta t" },
					{ id: "substitute", title: "Substitute the values", explanation: `J = ${fmt(force)} N × ${fmt(time)} s = ${fmt(result.impulse)} N·s.` },
					{ id: "units", title: "Check the units", explanation: "N·s is equivalent to kg·m/s, the unit of momentum change." }
				],
				finalAnswer: `${fmt(result.impulse)} N*s`,
				misconceptions: [
					{ statement: "Impulse is a force.", correction: "Impulse is the product of force and time; it has units of momentum, not force." },
					{ statement: "A larger force always gives a larger impulse.", correction: "Impulse also depends on how long the force acts." }
				],
				verification: `The impulse ${fmt(result.impulse)} N·s equals the momentum change the cart would experience.`,
				difficulty: 0.3,
				parameters: { force, time, impulse: result.impulse },
				validation: ["impulse-definition", "unit-consistency"],
				tags: ["momentum", "impulse", "numeric"]
			});
		}
		const mass = rng.int(2, 8);
		const initialVelocity = rng.int(4, 10);
		const finalVelocity = -rng.int(2, 6);
		const solution = impulseMomentumTheorem({ mass, initialVelocity, finalVelocity });
		const result = requireValidSolution(solution, "impulse-momentum");
		return buildQuestion(context, impulseCase, {
			suffix: "momentum-change",
			title: "Impulse from a velocity reversal",
			prompt: `A ${fmt(mass)} kg ball moves east at ${fmt(initialVelocity)} m/s and rebounds west at ${fmt(Math.abs(finalVelocity))} m/s. Take east as positive. What is the x-component of the impulse that acted on the ball?`,
			format: "numeric",
			answer: { type: "numeric", value: result.impulse, unit: "N*s", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Assign the westbound final velocity a negative sign.", "Impulse equals the change in momentum.", "A rebound gives a negative momentum change even though the speed may be similar."],
			steps: [
				{ id: "momenta", title: "Compute initial and final momentum", explanation: `p_i = ${fmt(result.initialMomentum)} kg·m/s and p_f = ${fmt(result.finalMomentum)} kg·m/s.`, latex: "p=mv" },
				{ id: "change", title: "Subtract to find the impulse", explanation: `J = p_f - p_i = ${fmt(result.impulse)} N·s.`, latex: "J=\\Delta p" },
				{ id: "sign", title: "Interpret the sign", explanation: "The negative sign means the impulse points west, opposite the initial velocity." }
			],
			finalAnswer: `${fmt(result.impulse)} N*s`,
			misconceptions: [
				{ statement: "The impulse is zero because the ball's speed barely changes.", correction: "Velocity is a vector; reversing direction changes momentum by more than the speed difference suggests." },
				{ statement: "Impulse points in the direction of motion.", correction: "Impulse points in the direction of the momentum change, which can oppose the initial motion." }
			],
			verification: `The final momentum ${fmt(result.finalMomentum)} kg·m/s minus the initial ${fmt(result.initialMomentum)} kg·m/s equals ${fmt(result.impulse)} N·s.`,
			difficulty: 0.5,
			parameters: { mass, initialVelocity, finalVelocity, impulse: result.impulse },
			validation: ["impulse-momentum-theorem", "signed-velocities"],
			tags: ["momentum", "impulse", "numeric"]
		});
	}
};
export const momentumFamilies: readonly QuestionFamily[] = [elasticCollision, inelastic2D, impulseCase];
