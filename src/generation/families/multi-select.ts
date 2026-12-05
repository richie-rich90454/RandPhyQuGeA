import { formatNumber } from "../../core/rational";
import type { Rng } from "../../core/rng";
import type { ChoiceAnswer, GenerationContext, GeneratedQuestion, QuestionChoice, QuestionFamily } from "../types";
import { buildQuestion } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
interface MultiDraft {
	readonly content: string;
	readonly rationale: string;
	readonly correct: boolean;
}
interface MultiSet {
	readonly choices: QuestionChoice[];
	readonly answer: ChoiceAnswer;
}
function multiSelectSet(rng: Rng, drafts: readonly MultiDraft[]): MultiSet {
	if (drafts.length !== 4) throw new Error("A four-option multi-select question needs exactly four statements.");
	if (drafts.filter((entry) => entry.correct).length < 2) throw new Error("A multi-select question needs at least two correct statements.");
	const shuffled = rng.shuffle(drafts);
	const labels = ["a", "b", "c", "d"];
	const choices = shuffled.map((entry, index) => ({ id: labels[index]!, content: entry.content, rationale: entry.rationale }));
	const correctIds = choices.filter((_, index) => shuffled[index]!.correct).map((entry) => entry.id);
	return { choices, answer: { type: "choice", correctIds } };
}
const scalarVectorMultiSelect: QuestionFamily = {
	id: "ap1.u1.scalar-vector-multi-select",
	version: "1.0.0",
	title: "Scalars, vectors, and components",
	description: "Selects correct statements about vector components, signs, and one-dimensional vector addition while rejecting common scalar-vector confusions.",
	unitIds: ["ap1.u1"],
	topicIds: ["ap1.u1.t1"],
	objectiveIds: ["ap1.u1.t1.o1", "ap1.u1.t1.o2"],
	conceptIds: ["concept.kinematics.scalar", "concept.kinematics.vector", "concept.kinematics.vector-addition"],
	formats: ["multi-select"],
	difficultyRange: [0.25, 0.8],
	modelKind: "kinematics-1d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("scalar-vector-multi-select");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.8, Math.max(0.25, context.difficulty));
		if (variant === 0) {
			const magnitude = rng.pick([15, 20, 25, 30]);
			const angle = rng.pick([25, 30, 35, 40, 50]);
			const set = multiSelectSet(rng, [
				{ content: `The x-component is ${fmt(magnitude)} cos ${fmt(angle)}° N.`, rationale: "The component adjacent to the angle uses the cosine.", correct: true },
				{ content: "The y-component is positive.", rationale: "An angle above the positive x-axis places the vector in the first quadrant, where the y-component is positive.", correct: true },
				{ content: `The x-component is ${fmt(magnitude)} sin ${fmt(angle)}° N.`, rationale: "Sine gives the component opposite the angle, which is the y-component here.", correct: false },
				{ content: "The magnitude of the vector is the sum of the magnitudes of its components.", rationale: "Components are perpendicular, so the magnitude is the square root of the sum of their squares, not their scalar sum.", correct: false }
			]);
			return buildQuestion(context, scalarVectorMultiSelect, {
				suffix: "components",
				title: "Components of a force vector",
				prompt: `A force vector has magnitude ${fmt(magnitude)} N and points ${fmt(angle)}° above the positive x-axis. Select every statement that is correct.`,
				format: "multi-select",
				choices: set.choices,
				answer: set.answer,
				hints: ["The component along the x-axis uses the cosine of the angle from that axis.", "Check the quadrant to assign the sign of each component.", "Perpendicular components combine through the Pythagorean theorem."],
				steps: [
					{ id: "resolve", title: "Resolve the vector into components", explanation: `Fx = F cos θ = ${fmt(magnitude * Math.cos((angle * Math.PI) / 180))} N and Fy = F sin θ = ${fmt(magnitude * Math.sin((angle * Math.PI) / 180))} N.`, latex: "F_x=F\\cos\\theta,\\quad F_y=F\\sin\\theta", principle: "Vector decomposition" },
					{ id: "signs", title: "Assign the signs from the quadrant", explanation: "The vector lies in the first quadrant, so both components are positive." },
					{ id: "magnitude", title: "Check the reconstruction", explanation: `√(Fx² + Fy²) = ${fmt(Math.hypot(magnitude * Math.cos((angle * Math.PI) / 180), magnitude * Math.sin((angle * Math.PI) / 180)))} N, recovering the original magnitude.` },
					{ id: "select", title: "Choose the correct statements", explanation: "The cosine statement and the positive-y statement are correct; the sine-for-x and scalar-sum statements are misconceptions." }
				],
				finalAnswer: "The x-component uses cosine and the y-component is positive.",
				misconceptions: [
					{ statement: "The x-component always uses sine.", correction: "The component adjacent to the angle uses cosine when the angle is measured from the x-axis." },
					{ statement: "Vector magnitudes add like ordinary numbers.", correction: "Perpendicular components add in quadrature; only collinear components add algebraically." }
				],
				verification: `The reconstructed magnitude from the components is ${fmt(magnitude)} N, matching the given magnitude.`,
				difficulty,
				parameters: { magnitude, angle },
				validation: ["vector-components", "quadrant-signs"],
				tags: ["vectors", "multi-select", "components"]
			});
		}
		if (variant === 1) {
			const speed = rng.pick([8, 10, 12, 14]);
			const angle = rng.pick([15, 20, 25, 30]);
			const set = multiSelectSet(rng, [
				{ content: `The x-component of the velocity is positive.`, rationale: "The velocity points to the right and downward, so its x-component is positive.", correct: true },
				{ content: `The y-component of the velocity is negative.`, rationale: "A direction below the positive x-axis gives a negative y-component.", correct: true },
				{ content: `The speed is the sum of the component magnitudes.`, rationale: "Speed is the magnitude of the vector, which is the Pythagorean combination of the components, not their sum.", correct: false },
				{ content: `The y-component has magnitude ${fmt(speed)} cos ${fmt(angle)} m/s.`, rationale: "Cosine gives the x-component when the angle is measured from the x-axis; the vertical component uses sine.", correct: false }
			]);
			return buildQuestion(context, scalarVectorMultiSelect, {
				suffix: "velocity-signs",
				title: "Signs of velocity components",
				prompt: `A ball moves with speed ${fmt(speed)} m/s in a direction ${fmt(angle)}° below the positive x-axis. Select every statement that is correct.`,
				format: "multi-select",
				choices: set.choices,
				answer: set.answer,
				hints: ["Draw the velocity vector in the fourth quadrant.", "Cosine gives the adjacent x-component and sine gives the opposite y-component.", "Below the x-axis means the y-component is negative."],
				steps: [
					{ id: "quadrant", title: "Locate the velocity vector", explanation: "The direction is below the positive x-axis, so the vector lies in the fourth quadrant.", principle: "Vector representation" },
					{ id: "components", title: "Compute the signed components", explanation: `vx = v cos θ = ${fmt(speed * Math.cos((angle * Math.PI) / 180))} m/s and vy = -v sin θ = ${fmt(-speed * Math.sin((angle * Math.PI) / 180))} m/s.` },
					{ id: "speed", title: "Distinguish speed from components", explanation: `The speed is √(vx² + vy²) = ${fmt(speed)} m/s, not the sum of the component magnitudes.` },
					{ id: "select", title: "Choose the correct statements", explanation: "Only the positive-x and negative-y statements are correct; the scalar-sum and cosine-for-y statements are misconceptions." }
				],
				finalAnswer: "The x-component is positive and the y-component is negative; the y-component magnitude is v sin θ, not v cos θ.",
				misconceptions: [
					{ statement: "A negative component means the vector has negative magnitude.", correction: "The magnitude of a vector is nonnegative; a negative component only indicates direction along the chosen axis." },
					{ statement: "Speed equals the sum of the component magnitudes.", correction: "For perpendicular components, speed is the Pythagorean combination." }
				],
				verification: `The components reconstruct the speed: √(vx² + vy²) = ${fmt(speed)} m/s.`,
				difficulty,
				parameters: { speed, angle },
				validation: ["vector-components", "quadrant-signs"],
				tags: ["vectors", "multi-select", "components"]
			});
		}
		const eastForce = rng.int(6, 12);
		const westForce = rng.int(2, 5);
		const resultant = eastForce - westForce;
		const set = multiSelectSet(rng, [
			{ content: `The resultant force has magnitude ${fmt(resultant)} N.`, rationale: "Opposite collinear forces subtract, and the larger eastward force determines the direction.", correct: true },
			{ content: "The resultant force points east.", rationale: "The eastward force is larger, so the net force points east.", correct: true },
			{ content: `The resultant force has magnitude ${fmt(eastForce + westForce)} N.`, rationale: "Adding the magnitudes applies to forces in the same direction, not opposite directions.", correct: false },
			{ content: "The two forces cancel because they are in opposite directions.", rationale: "They cancel only if their magnitudes are equal; here the eastward force is larger.", correct: false }
		]);
		return buildQuestion(context, scalarVectorMultiSelect, {
			suffix: "collinear-forces",
			title: "Resultant of collinear forces",
			prompt: `A box experiences a ${fmt(eastForce)} N force east and a ${fmt(westForce)} N force west. Select every statement that is correct.`,
			format: "multi-select",
			choices: set.choices,
			answer: set.answer,
			hints: ["Choose east as positive and assign the westward force a negative sign.", "Add the signed components.", "The sign of the resultant gives its direction."],
			steps: [
				{ id: "signs", title: "Assign a positive direction", explanation: `Take east as positive: +${fmt(eastForce)} N and -${fmt(westForce)} N.`, principle: "Signed vector components" },
				{ id: "sum", title: "Add the signed forces", explanation: `${fmt(eastForce)} - ${fmt(westForce)} = ${fmt(resultant)} N, which is positive and therefore eastward.`, latex: "F_{\\mathrm{net}}=F_{\\mathrm{east}}-F_{\\mathrm{west}}" },
				{ id: "select", title: "Choose the correct statements", explanation: "The magnitude and eastward direction are correct; adding magnitudes and claiming cancellation are misconceptions." },
				{ id: "check", title: "Check the inequality", explanation: `Because ${fmt(eastForce)} N is larger than ${fmt(westForce)} N, the forces do not cancel.` }
			],
			finalAnswer: `${fmt(resultant)} N east`,
			misconceptions: [
				{ statement: "Opposite forces always cancel.", correction: "Cancellation requires equal magnitudes as well as opposite directions." },
				{ statement: "Collinear forces always add their magnitudes.", correction: "Magnitudes add only when the forces point the same way; opposite forces subtract." }
			],
			verification: `Adding the westward force back, ${fmt(resultant)} N east + ${fmt(westForce)} N west = ${fmt(eastForce)} N east, recovering the original eastward force.`,
			difficulty,
			parameters: { eastForce, westForce, resultant },
			validation: ["collinear-vector-addition", "signed-components"],
			tags: ["vectors", "multi-select", "one-dimensional"]
		});
	}
};
const equilibriumMultiSelect: QuestionFamily = {
	id: "ap1.u2.equilibrium-multi-select",
	version: "1.0.0",
	title: "Newton's first law and equilibrium",
	description: "Selects correct equilibrium statements for objects at rest or moving at constant velocity and rejects force-motion misconceptions.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t4"],
	objectiveIds: ["ap1.u2.t4.o1", "ap1.u2.t4.o2"],
	conceptIds: ["concept.dynamics.inertia", "concept.dynamics.equilibrium", "concept.dynamics.inertial-frame"],
	formats: ["multi-select"],
	difficultyRange: [0.25, 0.8],
	modelKind: "energy-system",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("equilibrium-multi-select");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.8, Math.max(0.25, context.difficulty));
		if (variant === 0) {
			const appliedForce = rng.int(20, 60);
			const set = multiSelectSet(rng, [
				{ content: "The net force on the crate is zero.", rationale: "Constant velocity means zero acceleration, so Newton's second law requires zero net force.", correct: true },
				{ content: `The kinetic friction force has magnitude ${fmt(appliedForce)} N.`, rationale: "With zero net force and only the applied force and friction horizontal, the two magnitudes must be equal.", correct: true },
				{ content: "The crate must be accelerating because a push acts on it.", rationale: "A force does not guarantee acceleration; the net force determines acceleration.", correct: false },
				{ content: "The normal force equals the applied force.", rationale: "The normal force balances the weight vertically; it is not paired with the horizontal push.", correct: false }
			]);
			return buildQuestion(context, equilibriumMultiSelect, {
				suffix: "constant-velocity",
				title: "Crate pushed at constant velocity",
				prompt: `A worker pushes a crate across a rough horizontal floor with a horizontal force of ${fmt(appliedForce)} N. The crate moves at constant velocity. Select every statement that is correct.`,
				format: "multi-select",
				choices: set.choices,
				answer: set.answer,
				hints: ["Constant velocity means zero acceleration.", "Apply Newton's first law in both the horizontal and vertical directions.", "Friction opposes the relative sliding."],
				steps: [
					{ id: "first-law", title: "Apply Newton's first law", explanation: "An object moving at constant velocity has zero acceleration, so the net force is zero.", latex: "\\sum\\vec F=0", principle: "Newton's first law" },
					{ id: "horizontal", title: "Balance the horizontal forces", explanation: `The applied force and kinetic friction are equal in magnitude and opposite in direction, so friction is ${fmt(appliedForce)} N.` },
					{ id: "vertical", title: "Balance the vertical forces", explanation: "The normal force balances the weight; it is unrelated to the horizontal push unless the push has a vertical component." },
					{ id: "select", title: "Choose the correct statements", explanation: "Zero net force and equal friction magnitude are correct; the acceleration and normal-force claims are misconceptions." }
				],
				finalAnswer: "The net force is zero and friction has magnitude equal to the applied force.",
				misconceptions: [
					{ statement: "Constant velocity requires a net forward force.", correction: "Constant velocity requires zero net force; a forward force is balanced by friction." },
					{ statement: "The normal force always equals the applied force.", correction: "The normal force is set by the perpendicular force balance, which here involves the weight." }
				],
				verification: `Applied force ${fmt(appliedForce)} N minus friction ${fmt(appliedForce)} N gives zero net horizontal force, consistent with constant velocity.`,
				difficulty,
				parameters: { appliedForce },
				validation: ["newton-first-law", "translational-equilibrium"],
				tags: ["dynamics", "equilibrium", "multi-select"]
			});
		}
		if (variant === 1) {
			const mass = rng.pick([0.5, 1, 1.5, 2]);
			const weight = mass * 9.8;
			const set = multiSelectSet(rng, [
				{ content: "The net force on the book is zero.", rationale: "The book is at rest, so its acceleration is zero and the net force is zero.", correct: true },
				{ content: `The normal force on the book is ${fmt(weight)} N upward.`, rationale: "Vertical equilibrium requires the normal force to balance the weight.", correct: true },
				{ content: "The normal force and the weight are a Newton's third-law pair.", rationale: "They act on the same object, so they are balanced forces rather than a third-law pair.", correct: false },
				{ content: "The table exerts no force because the book is not moving.", rationale: "Contact forces do not require motion; the table supports the book while it rests.", correct: false }
			]);
			return buildQuestion(context, equilibriumMultiSelect, {
				suffix: "book-on-table",
				title: "Book resting on a table",
				prompt: `A ${fmt(mass)} kg book rests on a horizontal table. Select every statement that is correct.`,
				format: "multi-select",
				choices: set.choices,
				answer: set.answer,
				hints: ["At rest means zero acceleration in every direction.", "The normal force is perpendicular to the surface.", "Third-law pairs act on different objects."],
				steps: [
					{ id: "equilibrium", title: "Apply translational equilibrium", explanation: "The book is at rest, so the net force in both the horizontal and vertical directions is zero.", principle: "Equilibrium" },
					{ id: "vertical", title: "Balance the vertical forces", explanation: `The upward normal force must equal the downward weight, mg = (${fmt(mass)})(${fmt(9.8)}) = ${fmt(weight)} N.` },
					{ id: "pair", title: "Distinguish balancing from a third-law pair", explanation: "The normal force and weight both act on the book; the third-law partner of the normal force is the book's push on the table." },
					{ id: "select", title: "Choose the correct statements", explanation: "Zero net force and the vertically balancing normal force are correct; the third-law and no-force claims are misconceptions." }
				],
				finalAnswer: `The net force is zero and the normal force is ${fmt(weight)} N upward.`,
				misconceptions: [
					{ statement: "Balanced forces are always a third-law pair.", correction: "Balanced forces act on the same object; third-law pairs act on two different objects." },
					{ statement: "A stationary object experiences no forces.", correction: "It experiences forces that sum to zero; equilibrium does not mean force-free." }
				],
				verification: `The upward normal force ${fmt(weight)} N and downward weight ${fmt(weight)} N sum to zero, confirming vertical equilibrium.`,
				difficulty,
				parameters: { mass, weight },
				validation: ["newton-first-law", "vertical-equilibrium"],
				tags: ["dynamics", "equilibrium", "multi-select"]
			});
		}
		const speed = rng.int(2, 8);
		const set = multiSelectSet(rng, [
			{ content: "The net horizontal force on the block is zero.", rationale: "Constant velocity on a frictionless surface means zero acceleration and therefore zero net force.", correct: true },
			{ content: "No horizontal force is needed to maintain the block's constant velocity.", rationale: "By inertia, an object continues at constant velocity when the net force is zero.", correct: true },
			{ content: "A constant forward force is required to keep the block moving.", rationale: "A forward force would create a net force and accelerate the block; constant velocity needs no net force.", correct: false },
			{ content: "The block's inertia decreases as it moves faster.", rationale: "Inertia is measured by mass and does not depend on speed at everyday speeds.", correct: false }
		]);
		return buildQuestion(context, equilibriumMultiSelect, {
			suffix: "frictionless-slide",
			title: "Block sliding on a frictionless surface",
			prompt: `A block slides at a constant ${fmt(speed)} m/s across a horizontal frictionless surface. Select every statement that is correct.`,
			format: "multi-select",
			choices: set.choices,
			answer: set.answer,
			hints: ["Constant velocity means zero acceleration.", "On a frictionless surface there is no horizontal interaction.", "Inertia depends on mass, not speed."],
			steps: [
				{ id: "velocity", title: "Interpret constant velocity", explanation: "The block's velocity is constant, so its acceleration is zero.", principle: "Inertia" },
				{ id: "forces", title: "Apply Newton's first law horizontally", explanation: "With zero acceleration, the net horizontal force must be zero; no forward force is needed." },
				{ id: "vertical", title: "Check the vertical forces", explanation: "The normal force balances the weight vertically, so the block does not accelerate vertically." },
				{ id: "select", title: "Choose the correct statements", explanation: "Zero net horizontal force and no required forward force are correct; the maintained-force and inertia claims are misconceptions." }
			],
			finalAnswer: "The net horizontal force is zero and no forward force is needed.",
			misconceptions: [
				{ statement: "Motion requires a continuous force.", correction: "Constant velocity requires zero net force; motion persists by inertia." },
				{ statement: "Faster motion means less inertia.", correction: "Inertia is a property of mass and is independent of speed in the Newtonian model." }
			],
			verification: `With zero horizontal forces, the net horizontal force is 0 N and the acceleration is 0 m/s², so ${fmt(speed)} m/s is maintained.`,
			difficulty,
			parameters: { speed },
			validation: ["newton-first-law", "inertial-motion"],
			tags: ["dynamics", "equilibrium", "multi-select"]
		});
	}
};
const shmGraphMultiSelect: QuestionFamily = {
	id: "ap1.u7.shm-graph-multi-select",
	version: "1.0.0",
	title: "Interpreting simple harmonic motion graphs",
	description: "Selects correct phase, velocity, and acceleration statements for an oscillator at a described point in its cycle.",
	unitIds: ["ap1.u7"],
	topicIds: ["ap1.u7.t3"],
	objectiveIds: ["ap1.u7.t3.o1", "ap1.u7.t3.o2"],
	conceptIds: ["concept.oscillation.sinusoidal-motion", "concept.oscillation.phase", "concept.oscillation.motion-graph"],
	formats: ["multi-select"],
	difficultyRange: [0.25, 0.85],
	modelKind: "mass-spring",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("shm-graph-multi-select");
		const variant = rng.int(0, 2);
		const difficulty = Math.min(0.85, Math.max(0.25, context.difficulty));
		if (variant === 0) {
			const amplitude = rng.pick([0.1, 0.15, 0.2, 0.25]);
			const period = rng.pick([0.8, 1, 1.2, 1.6]);
			const set = multiSelectSet(rng, [
				{ content: "The velocity is zero at this instant.", rationale: "At maximum positive displacement the oscillator is at a turning point, so its velocity is momentarily zero.", correct: true },
				{ content: "The acceleration points in the negative x direction.", rationale: "The restoring acceleration is opposite the displacement, so at +A it points toward equilibrium in the negative direction.", correct: true },
				{ content: "The acceleration is zero at this instant.", rationale: "Acceleration is zero at equilibrium, not at maximum displacement.", correct: false },
				{ content: "The net force on the mass is zero at this instant.", rationale: "The net force is proportional to the displacement, so it is maximum in magnitude at the turning point, not zero.", correct: false }
			]);
			return buildQuestion(context, shmGraphMultiSelect, {
				suffix: "turning-point",
				title: "Oscillator at maximum displacement",
				prompt: `A mass-spring oscillator has amplitude A = ${fmt(amplitude)} m and period T = ${fmt(period)} s. Its position is x(t) = A cos(2πt/T). At t = 0 the mass is at x = +A. Select every statement that is correct at t = 0.`,
				format: "multi-select",
				choices: set.choices,
				answer: set.answer,
				hints: ["At a turning point the velocity changes sign.", "The acceleration in simple harmonic motion is opposite the displacement.", "Speed is maximum where the displacement is zero."],
				steps: [
					{ id: "position", title: "Locate the oscillator on the graph", explanation: `At t = 0, x = A cos 0 = +${fmt(amplitude)} m, the positive turning point.`, principle: "Sinusoidal representation" },
					{ id: "velocity", title: "Read the velocity", explanation: "The position graph has zero slope at a turning point, so v = 0." },
					{ id: "acceleration", title: "Determine the acceleration direction", explanation: "Simple harmonic motion satisfies a = -ω²x, so the acceleration is opposite the displacement and points toward equilibrium.", latex: "a=-\\omega^2x" },
					{ id: "select", title: "Choose the correct statements", explanation: "Zero velocity and negative acceleration are correct; zero acceleration and maximum speed are phase errors." }
				],
				finalAnswer: "The velocity is zero and the acceleration points toward equilibrium.",
				misconceptions: [
					{ statement: "Acceleration is maximum at equilibrium.", correction: "Acceleration is zero at equilibrium and maximum in magnitude at the turning points." },
					{ statement: "Velocity and acceleration are always in phase.", correction: "In simple harmonic motion velocity leads position by a quarter cycle and acceleration is opposite position." }
				],
				verification: `At x = +A, the relation a = -ω²x gives a negative acceleration, while the slope of the position graph is zero, confirming v = 0.`,
				difficulty,
				parameters: { amplitude, period },
				validation: ["shm-phase", "turning-point"],
				tags: ["oscillations", "shm", "multi-select", "graphs"]
			});
		}
		if (variant === 1) {
			const amplitude = rng.pick([0.1, 0.2, 0.3]);
			const period = rng.pick([1, 2, 4]);
			const set = multiSelectSet(rng, [
				{ content: "The acceleration is zero at this instant.", rationale: "At equilibrium the displacement is zero, so the restoring acceleration -ω²x is zero.", correct: true },
				{ content: "The speed is maximum at this instant.", rationale: "All the oscillator's energy is kinetic at equilibrium, so the speed is maximum.", correct: true },
				{ content: "The velocity is zero at this instant.", rationale: "Velocity is zero at the turning points, not at equilibrium.", correct: false },
				{ content: "The net force on the mass is maximum in magnitude.", rationale: "The net force is proportional to the displacement, so it is zero at equilibrium.", correct: false }
			]);
			return buildQuestion(context, shmGraphMultiSelect, {
				suffix: "equilibrium-crossing",
				title: "Oscillator passing through equilibrium",
				prompt: `A mass on an ideal spring oscillates with amplitude ${fmt(amplitude)} m and period ${fmt(period)} s. At a certain instant the mass passes through the equilibrium position. Select every statement that is correct at that instant.`,
				format: "multi-select",
				choices: set.choices,
				answer: set.answer,
				hints: ["At equilibrium the displacement is zero.", "The restoring force is proportional to the displacement.", "Energy is entirely kinetic at equilibrium."],
				steps: [
					{ id: "state", title: "Identify the state", explanation: "At equilibrium x = 0, so the mass is moving through the center of the oscillation.", principle: "Equilibrium in SHM" },
					{ id: "force", title: "Evaluate the restoring force", explanation: "The spring force -kx and the acceleration -ω²x both vanish when x = 0." },
					{ id: "speed", title: "Evaluate the speed", explanation: "Potential energy is zero at equilibrium, so the kinetic energy and speed are maximum." },
					{ id: "select", title: "Choose the correct statements", explanation: "Zero acceleration and maximum speed are correct; zero velocity and maximum force are misconceptions." }
				],
				finalAnswer: "The acceleration is zero and the speed is maximum.",
				misconceptions: [
					{ statement: "The oscillator is momentarily at rest at equilibrium.", correction: "It is momentarily at rest at the turning points; at equilibrium it moves fastest." },
					{ statement: "The spring force is maximum at equilibrium.", correction: "The spring force is maximum at the endpoints where the displacement is largest." }
				],
				verification: `At x = 0, the relations a = -ω²x and F = -kx give zero, while the energy relation ½kA² = ½mv² gives the maximum speed.`,
				difficulty,
				parameters: { amplitude, period },
				validation: ["shm-phase", "equilibrium-crossing"],
				tags: ["oscillations", "shm", "multi-select", "graphs"]
			});
		}
		const period = rng.pick([1, 2, 4]);
		const set = multiSelectSet(rng, [
			{ content: "The acceleration points toward the equilibrium position.", rationale: "The restoring acceleration is opposite the displacement, so it points from the current position back toward equilibrium.", correct: true },
			{ content: "The speed is increasing as the mass moves toward equilibrium.", rationale: "Potential energy is converting to kinetic energy, so the speed increases on the way to equilibrium.", correct: true },
			{ content: "The acceleration is zero because the mass is moving.", rationale: "Acceleration depends on displacement, not on whether the mass is moving; it is zero only at equilibrium.", correct: false },
			{ content: "The speed is decreasing as the mass moves toward equilibrium.", rationale: "Moving toward equilibrium converts spring potential energy into kinetic energy, so the speed increases.", correct: false }
		]);
		return buildQuestion(context, shmGraphMultiSelect, {
			suffix: "toward-equilibrium",
			title: "Oscillator moving toward equilibrium",
			prompt: `A mass-spring oscillator has period ${fmt(period)} s. At one instant the mass is at a positive displacement and moving toward equilibrium. Select every statement that is correct during the motion that follows.`,
			format: "multi-select",
			choices: set.choices,
			answer: set.answer,
			hints: ["The restoring force points toward equilibrium.", "Potential energy decreases as the mass approaches equilibrium.", "Acceleration and velocity can point in the same direction while speeding up."],
			steps: [
				{ id: "force", title: "Identify the restoring direction", explanation: "With positive displacement, the spring force and acceleration point in the negative direction, toward equilibrium.", principle: "Restoring force" },
				{ id: "energy", title: "Track the energy exchange", explanation: "As the mass approaches equilibrium, elastic potential energy decreases and kinetic energy increases." },
				{ id: "speed", title: "Relate energy to speed", explanation: "Increasing kinetic energy means increasing speed while the mass moves toward equilibrium." },
				{ id: "select", title: "Choose the correct statements", explanation: "Toward-equilibrium acceleration and increasing speed are correct; zero acceleration and decreasing speed are misconceptions." }
			],
			finalAnswer: "The acceleration points toward equilibrium and the speed is increasing.",
			misconceptions: [
				{ statement: "Acceleration is zero whenever the mass is moving.", correction: "Acceleration is zero at equilibrium; elsewhere it is proportional and opposite to displacement." },
				{ statement: "The mass slows down as it approaches equilibrium.", correction: "It speeds up because potential energy is converted to kinetic energy." }
			],
			verification: `The acceleration -ω²x opposes the positive displacement, and the energy sum ½kx² + ½mv² remains constant while x decreases and v increases.`,
			difficulty,
			parameters: { period },
			validation: ["shm-phase", "energy-exchange"],
			tags: ["oscillations", "shm", "multi-select", "graphs"]
		});
	}
};
export const multiSelectFamilies: readonly QuestionFamily[] = [scalarVectorMultiSelect, equilibriumMultiSelect, shmGraphMultiSelect];
