import { formatNumber } from "../../core/rational";
import { atwoodMachine, connectedBlocks, inclineWithFriction, uniformCircularMotion, uniformCircularMotionFromPeriod } from "../../physics/dynamics";
import type { GenerationContext, GeneratedQuestion, QuestionFamily } from "../types";
import { buildQuestion, choiceSet, requireValidSolution } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
const inclineFriction: QuestionFamily = {
	id: "ap1.u2.incline-friction",
	version: "1.0.0",
	title: "Incline with static and kinetic friction",
	description: "Applies the friction cone on an incline, including the threshold angle and static-friction magnitude.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t7", "ap1.u2.t5"],
	objectiveIds: ["ap1.u2.t7.o1", "ap1.u2.t7.o2", "ap1.u2.t5.o1"],
	conceptIds: ["concept.dynamics.friction", "concept.dynamics.inclined-plane"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "inclined-plane",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("incline-friction");
		const mass = rng.int(4, 12);
		const staticFriction = rng.pick([0.25, 0.3, 0.35, 0.4]);
		const kineticFriction = Math.min(rng.pick([0.15, 0.2, 0.25, 0.3]), staticFriction - 0.05);
		const variant = rng.int(0, 2);
		if (variant === 1) {
			const angleDeg = rng.int(15, 38);
			const solution = inclineWithFriction({ mass, angleDeg, staticFriction, kineticFriction });
			const result = requireValidSolution(solution, "incline-friction");
			return buildQuestion(context, inclineFriction, {
				suffix: "threshold",
				title: "Threshold angle for sliding",
				prompt: `A crate of mass ${fmt(mass)} kg rests on an incline. The coefficients of static and kinetic friction are ${fmt(staticFriction)} and ${fmt(kineticFriction)}. At what incline angle does the crate just begin to slide?`,
				format: "numeric",
				answer: { type: "numeric", value: result.criticalAngleDeg, unit: "deg", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["At the threshold, static friction is at its maximum value μsN.", "The downhill gravity component is mg sin θ and the normal force is mg cos θ.", "Set mg sin θ equal to μs mg cos θ and solve for θ."],
				steps: [
					{ id: "forces", title: "Write the threshold force balance", explanation: "At the instant sliding is about to begin, the downhill component of gravity equals the maximum static friction.", latex: "mg\\sin\\theta=\\mu_s mg\\cos\\theta", principle: "Friction cone" },
					{ id: "cancel", title: "Cancel the common factors", explanation: "Mass and g divide out, leaving tan θ = μs.", latex: "\\tan\\theta=\\mu_s" },
					{ id: "solve", title: "Evaluate the critical angle", explanation: `θ = arctan(${fmt(staticFriction)}) = ${fmt(result.criticalAngleDeg)}°.` }
				],
				finalAnswer: `${fmt(result.criticalAngleDeg)}°`,
				misconceptions: [
					{ statement: "The crate slides when the angle equals the friction coefficient.", correction: "The coefficient is dimensionless while the angle is in radians or degrees; the condition is tan θ = μs." },
					{ statement: "Mass affects the threshold angle.", correction: "Both the gravity component and the normal force scale with mass, so the threshold angle is independent of mass." }
				],
				verification: `At ${fmt(result.criticalAngleDeg)}°, mg sin θ = ${fmt(mass * 9.8 * Math.sin((result.criticalAngleDeg * Math.PI) / 180))} N and μs mg cos θ = ${fmt(mass * 9.8 * staticFriction * Math.cos((result.criticalAngleDeg * Math.PI) / 180))} N, which agree within rounding.`,
				difficulty: 0.5,
				parameters: { mass, staticFriction, kineticFriction, criticalAngle: result.criticalAngleDeg },
				validation: ["friction-cone", "threshold-angle"],
				tags: ["dynamics", "friction", "incline", "numeric"],
				curriculumNotes: ["The threshold condition uses the maximum static friction, not the kinetic value."]
			});
		}
		if (variant === 2) {
			const angleDeg = rng.int(8, 14);
			const solution = inclineWithFriction({ mass, angleDeg, staticFriction, kineticFriction });
			const result = requireValidSolution(solution, "incline-friction");
			return buildQuestion(context, inclineFriction, {
				suffix: "static-force",
				title: "Static friction on a resting crate",
				prompt: `A crate of mass ${fmt(mass)} kg is at rest on an incline of ${fmt(angleDeg)}°. The coefficients of static and kinetic friction are ${fmt(staticFriction)} and ${fmt(kineticFriction)}. What is the magnitude of the static friction force on the crate?`,
				format: "numeric",
				answer: { type: "numeric", value: Math.abs(result.frictionForce), unit: "N", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["The crate is at rest, so the net force along the slope is zero.", "Static friction does not have to equal μsN; it only must not exceed it.", "Balance the downhill gravity component with static friction."],
				steps: [
					{ id: "state", title: "Identify the static case", explanation: "Because the crate remains at rest, its acceleration along the slope is zero.", principle: "Newton's first law" },
					{ id: "balance", title: "Balance forces along the slope", explanation: `The downhill gravity component is mg sin θ = ${fmt(result.gravityParallel)} N, so static friction must be ${fmt(Math.abs(result.frictionForce))} N up the slope.`, latex: "f_s=mg\\sin\\theta" },
					{ id: "bound", title: "Check the static-friction bound", explanation: `The required friction is below the maximum μsN = ${fmt(result.maxStaticFriction)} N, so the at-rest assumption is consistent.` }
				],
				finalAnswer: `${fmt(Math.abs(result.frictionForce))} N`,
				misconceptions: [
					{ statement: "Static friction always equals μsN.", correction: "μsN is the maximum possible static friction; the actual value adjusts to maintain equilibrium." },
					{ statement: "Static friction points down the slope because gravity points down.", correction: "Static friction opposes the tendency to slide, so it points up the slope when gravity would pull the crate down." }
				],
				verification: `The required static friction ${fmt(Math.abs(result.frictionForce))} N is less than the maximum ${fmt(result.maxStaticFriction)} N, so the crate remains at rest.`,
				difficulty: 0.4,
				parameters: { mass, angleDeg, staticFriction, kineticFriction, staticFrictionForce: Math.abs(result.frictionForce) },
				validation: ["static-friction-bound", "equilibrium"],
				tags: ["dynamics", "friction", "incline", "numeric"]
			});
		}
		const angleDeg = rng.pick([30, 35, 40]);
		const solution = inclineWithFriction({ mass, angleDeg, staticFriction, kineticFriction });
		const result = requireValidSolution(solution, "incline-friction");
		if (result.state !== "sliding") throw new Error("Incline generator expected the crate to slide but it remained static.");
		const downhillAcceleration = -result.acceleration;
		return buildQuestion(context, inclineFriction, {
			suffix: "sliding",
			title: "Acceleration down a rough incline",
			prompt: `A crate of mass ${fmt(mass)} kg is released from rest on an incline of ${fmt(angleDeg)}°. The coefficients of static and kinetic friction are ${fmt(staticFriction)} and ${fmt(kineticFriction)}. Take the downward direction along the incline as positive. What is the crate's acceleration?`,
			format: "numeric",
			answer: { type: "numeric", value: downhillAcceleration, unit: "m/s^2", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Compare mg sin θ with the maximum static friction to confirm that the crate slides.", "Once sliding, use kinetic friction with magnitude μkN.", "Take down the slope as positive and sum the components along the slope."],
			steps: [
				{ id: "check", title: "Confirm sliding", explanation: `mg sin θ = ${fmt(result.gravityParallel)} N exceeds μsN = ${fmt(result.maxStaticFriction)} N, so the crate slides.`, principle: "Static friction threshold" },
				{ id: "forces", title: "Sum forces along the slope", explanation: "Down the slope, the gravity component is positive and kinetic friction is negative.", latex: "ma=mg\\sin\\theta-\\mu_k mg\\cos\\theta" },
				{ id: "acceleration", title: "Solve for acceleration", explanation: `With the chosen positive direction, a = ${fmt(downhillAcceleration)} m/s².` },
				{ id: "check", title: "Check the direction and size", explanation: "The acceleration is downhill and smaller than g sin θ because friction opposes the motion." }
			],
			finalAnswer: `${fmt(downhillAcceleration)} m/s^2`,
			misconceptions: [
				{ statement: "Use the static coefficient whenever the object is on an incline.", correction: "Once the crate slides, kinetic friction applies; the static coefficient only determines whether sliding begins." },
				{ statement: "Friction always equals μmg on an incline.", correction: "The normal force on an incline is mg cos θ, so friction is μmg cos θ, not μmg." }
			],
			verification: `The downhill gravity component minus kinetic friction is ${fmt(result.gravityParallel - kineticFriction * result.normalForce)} N; dividing by ${fmt(mass)} kg gives ${fmt(downhillAcceleration)} m/s².`,
			difficulty: 0.6,
			parameters: { mass, angleDeg, staticFriction, kineticFriction, acceleration: downhillAcceleration },
			validation: ["sliding-regime", "kinetic-friction", "newton-second-law"],
			tags: ["dynamics", "friction", "incline", "numeric"],
			diagram: { kind: "incline", caption: "Crate sliding down a rough incline", angleDeg, massLabel: `${fmt(mass)} kg`, friction: true }
		});
	}
};
const atwoodConnected: QuestionFamily = {
	id: "ap1.u2.atwood-connected",
	version: "1.0.0",
	title: "Atwood machines and connected blocks",
	description: "Uses Newton's second law for systems with a pulley or a contact force, with varying unknowns.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t2", "ap1.u2.t5"],
	objectiveIds: ["ap1.u2.t5.o1", "ap1.u2.t5.o2", "ap1.u2.t2.o1", "ap1.u2.t2.o2"],
	conceptIds: ["concept.dynamics.atwood-machine", "concept.dynamics.connected-bodies"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "connected-blocks",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("atwood-connected");
		const variant = rng.int(0, 3);
		if (variant === 0 || variant === 1) {
			const lightMass = rng.int(2, 6);
			const heavyMass = lightMass + rng.int(1, 4);
			const solution = atwoodMachine({ mass1: lightMass, mass2: heavyMass });
			const result = requireValidSolution(solution, "atwood");
			const askTension = variant === 1;
			return buildQuestion(context, atwoodConnected, {
				suffix: askTension ? "tension" : "acceleration",
				title: askTension ? "Tension in an Atwood machine" : "Acceleration in an Atwood machine",
				prompt: `Two blocks of mass ${fmt(lightMass)} kg and ${fmt(heavyMass)} kg hang from an ideal pulley by a massless string. The system is released from rest. What is the ${askTension ? "tension in the string" : "magnitude of the blocks' acceleration"}?`,
				format: "numeric",
				answer: askTension
					? { type: "numeric", value: result.tension, unit: "N", toleranceRelative: 0.02, sigFigs: 3 }
					: { type: "numeric", value: Math.abs(result.acceleration), unit: "m/s^2", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["The two blocks have the same magnitude of acceleration because the string is inextensible.", "Write Newton's second law separately for each block.", "The tension is the same on both sides of an ideal pulley."],
				steps: [
					{ id: "system", title: "Choose a positive direction", explanation: `Let the ${fmt(heavyMass)} kg block move downward and the ${fmt(lightMass)} kg block move upward.`, principle: "Sign convention" },
					{ id: "equations", title: "Write both force equations", explanation: "The heavy block accelerates downward under its weight minus tension; the light block accelerates upward under tension minus its weight.", latex: "m_2g-T=m_2a,\\quad T-m_1g=m_1a" },
					{ id: "solve", title: "Solve the system", explanation: `Adding the equations gives a = (m2 - m1)g/(m1 + m2) = ${fmt(Math.abs(result.acceleration))} m/s².`, latex: "a=\\frac{(m_2-m_1)g}{m_1+m_2}" },
					{ id: "tension", title: askTension ? "Evaluate the tension" : "Check the tension", explanation: `The tension is T = 2m1m2g/(m1 + m2) = ${fmt(result.tension)} N.`, latex: "T=\\frac{2m_1m_2g}{m_1+m_2}" }
				],
				finalAnswer: askTension ? `${fmt(result.tension)} N` : `${fmt(Math.abs(result.acceleration))} m/s^2`,
				misconceptions: [
					{ statement: "The tension equals the weight of the heavier block.", correction: "If tension equaled that weight, the heavier block would not accelerate; tension must be less than its weight and greater than the lighter block's weight." },
					{ statement: "The heavier block falls with acceleration g.", correction: "The tension reduces the acceleration below g; only free fall has a = g." }
				],
				verification: `Substituting a = ${fmt(Math.abs(result.acceleration))} m/s² into either force equation gives T = ${fmt(result.tension)} N.`,
				difficulty: askTension ? 0.6 : 0.5,
				parameters: { lightMass, heavyMass, acceleration: result.acceleration, tension: result.tension },
				validation: ["inextensible-string", "ideal-pulley", "newton-second-law"],
				tags: ["dynamics", "atwood", "newton-second-law", "numeric"]
			});
		}
		const mass1 = rng.int(3, 9);
		const mass2 = rng.int(2, 8);
		const appliedForce = rng.int(30, 90);
		const solution = connectedBlocks({ mass1, mass2, appliedForce });
		const result = requireValidSolution(solution, "connected-blocks");
		const askContact = variant === 3;
		return buildQuestion(context, atwoodConnected, {
			suffix: askContact ? "contact-force" : "system-acceleration",
			title: askContact ? "Contact force between pushed blocks" : "Acceleration of pushed blocks",
			prompt: `Two blocks of mass ${fmt(mass1)} kg and ${fmt(mass2)} kg are in contact on a frictionless horizontal surface. A horizontal force of ${fmt(appliedForce)} N is applied to the ${fmt(mass1)} kg block, pushing both blocks. What is the ${askContact ? "contact force between the blocks" : "acceleration of the blocks"}?`,
			format: "numeric",
			answer: askContact
				? { type: "numeric", value: result.contactForce, unit: "N", toleranceRelative: 0.02, sigFigs: 3 }
				: { type: "numeric", value: result.acceleration, unit: "m/s^2", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Treat the two blocks as one system to find the common acceleration.", "Then isolate one block to find the contact force.", "The contact force is the only horizontal force on the second block."],
			steps: [
				{ id: "system", title: "Apply Newton's second law to the system", explanation: `The total mass is ${fmt(mass1 + mass2)} kg, so a = F/(m1 + m2) = ${fmt(result.acceleration)} m/s².`, latex: "a=\\frac{F}{m_1+m_2}" },
				{ id: "isolate", title: "Isolate the second block", explanation: `The only horizontal force on the ${fmt(mass2)} kg block is the contact force, so N = m2 a = ${fmt(result.contactForce)} N.`, latex: "N=m_2a" },
				{ id: "check", title: "Check the force sharing", explanation: "The contact force is less than the applied force because it only has to accelerate the second block, not the whole system." }
			],
			finalAnswer: askContact ? `${fmt(result.contactForce)} N` : `${fmt(result.acceleration)} m/s^2`,
			misconceptions: [
				{ statement: "The contact force equals the applied force.", correction: "The applied force accelerates both blocks; the contact force accelerates only the block in front." },
				{ statement: "Each block has a different acceleration.", correction: "The blocks remain in contact and move together, so they share the same acceleration." }
			],
			verification: `The force on the first block is F - N = ${fmt(appliedForce - result.contactForce)} N, and dividing by ${fmt(mass1)} kg gives the same ${fmt(result.acceleration)} m/s².`,
			difficulty: askContact ? 0.55 : 0.35,
			parameters: { mass1, mass2, appliedForce, acceleration: result.acceleration, contactForce: result.contactForce },
			validation: ["common-acceleration", "contact-force", "newton-second-law"],
			tags: ["dynamics", "connected-blocks", "numeric"]
		});
	}
};
const thirdLaw: QuestionFamily = {
	id: "ap1.u2.newtons-third-law",
	version: "1.0.0",
	title: "Newton's third-law pairs",
	description: "Identifies the partner force in a third-law pair and distinguishes it from balanced forces.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t3"],
	objectiveIds: ["ap1.u2.t3.o1", "ap1.u2.t3.o2"],
	conceptIds: ["concept.dynamics.newtons-third-law", "concept.dynamics.force-pairs"],
	formats: ["multiple-choice"],
	difficultyRange: [0.2, 0.75],
	modelKind: "energy-system",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("third-law");
		const variant = rng.int(0, 2);
		if (variant === 0) {
			const choices = choiceSet(
				rng,
				{ content: "The book pushes down on the table.", rationale: "The table's upward normal force on the book and the book's downward push on the table are equal, opposite, and act on different objects." },
				[
					{ content: "Earth pulls the book downward.", rationale: "Gravity acts on the book, but its third-law partner is the book's upward gravitational pull on Earth, not the normal force." },
					{ content: "The table pulls the book downward.", rationale: "The table's force on the book is upward; a downward force from the table would not be a third-law partner." },
					{ content: "The book's weight and the normal force cancel.", rationale: "Those forces can balance, but they act on the same object and are not a third-law pair." }
				]
			);
			return buildQuestion(context, thirdLaw, {
				suffix: "book-table",
				title: "Third-law partner of a normal force",
				prompt: "A book rests on a table. The table exerts an upward normal force on the book. Which force is the Newton's third-law partner of that normal force?",
				format: "multiple-choice",
				choices: choices.choices,
				answer: { type: "choice", correctIds: choices.correctIds },
				hints: ["A third-law pair acts on two different objects.", "The two forces in the pair are equal in magnitude and opposite in direction.", "Ask which object exerts the partner force and on what."],
				steps: [
					{ id: "pair", title: "Locate the interaction", explanation: "The normal force is the table pushing up on the book.", principle: "Newton's third law" },
					{ id: "partner", title: "Reverse the roles of the objects", explanation: "The partner is the book pushing down on the table, with the same magnitude.", latex: "\\vec F_{table\\to book}=-\\vec F_{book\\to table}" },
					{ id: "distinguish", title: "Distinguish from balanced forces", explanation: "The book's weight and the normal force act on the same object, so they are not a third-law pair." }
				],
				finalAnswer: "The book pushes down on the table.",
				misconceptions: [
					{ statement: "The normal force and weight are a third-law pair.", correction: "They act on the same object. The third-law partner of the normal force is the book's push on the table." },
					{ statement: "Third-law pairs cancel because they are equal and opposite.", correction: "They act on different objects, so they never cancel in a single free-body diagram." }
				],
				verification: "The partner force is equal in magnitude, opposite in direction, of the same type (contact), and acts on the other object.",
				difficulty: 0.35,
				parameters: { variant: "book-table" },
				validation: ["third-law-pair", "different-objects"],
				tags: ["dynamics", "newtons-third-law", "multiple-choice"]
			});
		}
		if (variant === 1) {
			const choices = choiceSet(
				rng,
				{ content: "The rocket pushes exhaust gases backward.", rationale: "The forward force on the rocket and the backward force on the exhaust are a third-law pair." },
				[
					{ content: "The exhaust gases push the rocket forward.", rationale: "That is the force named in the question, not its partner; the partner acts on the exhaust." },
					{ content: "Earth's gravity pulls the rocket downward.", rationale: "Gravity acts on the rocket, but its partner is the rocket's pull on Earth." },
					{ content: "Air pushes against the rocket.", rationale: "The rocket can accelerate in space without air; the relevant pair is with the exhaust." }
				]
			);
			return buildQuestion(context, thirdLaw, {
				suffix: "rocket",
				title: "Third-law partner of rocket thrust",
				prompt: "A rocket engine expels gas backward, producing a forward force on the rocket. Which force is the Newton's third-law partner of that forward force?",
				format: "multiple-choice",
				choices: choices.choices,
				answer: { type: "choice", correctIds: choices.correctIds },
				hints: ["The forward force is the engine on the gas or the gas on the rocket; identify the interaction.", "The partner acts on the other object in the interaction.", "The partner points opposite the forward thrust."],
				steps: [
					{ id: "interaction", title: "Identify the interacting objects", explanation: "The rocket and the exhaust gas interact through the engine.", principle: "Newton's third law" },
					{ id: "partner", title: "Reverse the force", explanation: "If the gas pushes the rocket forward, the rocket pushes the gas backward.", latex: "\\vec F_{gas\\to rocket}=-\\vec F_{rocket\\to gas}" },
					{ id: "check", title: "Check the object", explanation: "The partner force acts on the exhaust gas, not on the rocket." }
				],
				finalAnswer: "The rocket pushes exhaust gases backward.",
				misconceptions: [
					{ statement: "The rocket moves because the exhaust pushes it.", correction: "The exhaust does push the rocket, but the third-law partner is the rocket pushing the exhaust; both are part of one interaction." },
					{ statement: "Rockets need air to push against.", correction: "The expelled gas provides the interaction; no external air is required." }
				],
				verification: "The partner force is opposite the thrust, acts on the gas, and has the same magnitude.",
				difficulty: 0.4,
				parameters: { variant: "rocket" },
				validation: ["third-law-pair", "different-objects"],
				tags: ["dynamics", "newtons-third-law", "multiple-choice"]
			});
		}
		const choices = choiceSet(
			rng,
			{ content: "The force cart B exerts on cart A.", rationale: "During the collision each cart exerts an equal and opposite force on the other; those two forces are the third-law pair." },
			[
				{ content: "The force cart A exerts on cart B.", rationale: "That is the force named in the question, not its partner; the partner acts on cart A." },
				{ content: "The friction force from the track on cart A.", rationale: "Friction is a separate interaction with the track, not the collision partner." },
				{ content: "The weight of cart A.", rationale: "Weight is a gravitational interaction with Earth, not the collision interaction." }
			]
		);
		return buildQuestion(context, thirdLaw, {
			suffix: "carts",
			title: "Third-law pair during a collision",
			prompt: "Cart A collides with cart B. During the collision, cart A exerts a force on cart B. Which force is the Newton's third-law partner of that force?",
			format: "multiple-choice",
			choices: choices.choices,
			answer: { type: "choice", correctIds: choices.correctIds },
			hints: ["The two carts interact only during the collision.", "The partner force acts on the other cart.", "The forces are equal in magnitude even if the masses differ."],
			steps: [
				{ id: "interaction", title: "Identify the pair of objects", explanation: "The collision is an interaction between cart A and cart B.", principle: "Newton's third law" },
				{ id: "partner", title: "Reverse the roles", explanation: "If A pushes B, then B pushes A with equal magnitude and opposite direction.", latex: "\\vec F_{A\\to B}=-\\vec F_{B\\to A}" },
				{ id: "mass", title: "Check the mass independence", explanation: "The forces are equal in magnitude regardless of the masses; the accelerations differ because a = F/m." }
			],
			finalAnswer: "The force cart B exerts on cart A.",
			misconceptions: [
				{ statement: "The heavier cart exerts a larger force.", correction: "Third-law forces are equal in magnitude; the heavier cart has a smaller acceleration." },
				{ statement: "The forces cancel because they are equal and opposite.", correction: "They act on different carts, so each cart has a nonzero net force during the collision." }
			],
			verification: "The partner force acts on cart A, points opposite the force on cart B, and has the same magnitude.",
			difficulty: 0.4,
			parameters: { variant: "carts" },
			validation: ["third-law-pair", "different-objects"],
			tags: ["dynamics", "newtons-third-law", "collision", "multiple-choice"]
		});
	}
};
const circularSymbolic: QuestionFamily = {
	id: "ap1.u2.circular-motion-symbolic",
	version: "1.0.0",
	title: "Uniform circular motion symbolically",
	description: "Derives centripetal acceleration or force and period relationships in symbols.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t9"],
	objectiveIds: ["ap1.u2.t9.o1", "ap1.u2.t9.o2"],
	conceptIds: ["concept.dynamics.uniform-circular-motion", "concept.dynamics.centripetal-force"],
	formats: ["symbolic"],
	difficultyRange: [0.3, 0.85],
	modelKind: "uniform-circular",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("circular-symbolic");
		const variant = rng.int(0, 3);
		const sampleRadius = 2;
		const sampleSpeed = 10;
		const sampleMass = 3;
		const samplePeriod = 4;
		const checkSolution = variant === 2 || variant === 3
			? uniformCircularMotionFromPeriod({ radius: sampleRadius, period: samplePeriod, mass: sampleMass })
			: uniformCircularMotion({ radius: sampleRadius, speed: sampleSpeed, mass: sampleMass });
		const check = requireValidSolution(checkSolution, "uniform-circular-sample");
		const expression = ["v^2/r", "m*v^2/r", "2*pi*r/T", "4*pi^2*r/T^2"][variant]!;
		const latex = ["\\frac{v^2}{r}", "\\frac{mv^2}{r}", "\\frac{2\\pi r}{T}", "\\frac{4\\pi^2 r}{T^2}"][variant]!;
		const variables = variant === 1 ? ["m", "v", "r"] : variant === 0 ? ["v", "r"] : ["r", "T"];
		const expected = variant === 0 ? check.centripetalAcceleration : variant === 1 ? check.centripetalForce : variant === 2 ? check.centripetalAcceleration * samplePeriod / (2 * Math.PI) : check.centripetalAcceleration;
		const sampleFormula = variant === 0 ? (sampleSpeed * sampleSpeed) / sampleRadius : variant === 1 ? (sampleMass * sampleSpeed * sampleSpeed) / sampleRadius : variant === 2 ? (2 * Math.PI * sampleRadius) / samplePeriod : (4 * Math.PI * Math.PI * sampleRadius) / (samplePeriod * samplePeriod);
		if (Math.abs(sampleFormula - expected) > 1e-9 * Math.max(1, Math.abs(expected))) throw new Error("Symbolic circular-motion formula failed its sample-value check.");
		const target = ["centripetal acceleration", "centripetal force", "speed", "centripetal acceleration in terms of period"][variant]!;
		const prompt = variant === 0
			? "A puck moves in a circle of radius r at constant speed v. Write an expression for its centripetal acceleration in terms of r and v."
			: variant === 1
				? "A puck of mass m moves in a circle of radius r at constant speed v. Write an expression for the net inward force on the puck."
				: variant === 2
					? "An object moves uniformly around a circle of radius r with period T. Write an expression for its speed."
					: "An object moves uniformly around a circle of radius r with period T. Write an expression for its centripetal acceleration.";
		return buildQuestion(context, circularSymbolic, {
			suffix: `variant-${variant}`,
			title: `Symbolic ${target}`,
			prompt,
			format: "symbolic",
			answer: { type: "symbolic", expression, variables, latex, conditions: ["Uniform circular motion", "Constant radius", "Constant speed"] },
			hints: ["Start from the definition of centripetal acceleration, a = v²/r.", "For force, multiply the acceleration by the mass.", "For period, use v = 2πr/T or substitute it into the acceleration expression."],
			steps: [
				{ id: "definition", title: variant === 1 ? "Start with centripetal acceleration" : "Recall the circular-motion relation", explanation: variant === 1 ? "The net inward force provides the centripetal acceleration." : "Uniform circular motion changes the velocity direction while keeping its magnitude constant.", latex: variant === 1 ? "F_{net}=ma_c" : "a_c=\\frac{v^2}{r}" },
				{ id: "substitute", title: "Substitute the known relationship", explanation: variant === 0 ? "The expression is already a = v²/r." : variant === 1 ? "Substitute a_c = v²/r into F = ma." : variant === 2 ? "One full circumference is traveled in one period, so v = 2πr/T." : "Substitute v = 2πr/T into a_c = v²/r.", latex },
				{ id: "simplify", title: "Simplify the expression", explanation: `The final expression is ${expression}.`, latex },
				{ id: "check", title: "Check with sample values", explanation: `With r = ${fmt(sampleRadius)} m, v = ${fmt(sampleSpeed)} m/s, m = ${fmt(sampleMass)} kg, and T = ${fmt(samplePeriod)} s, the expression gives ${fmt(sampleFormula)} in SI units, matching the numerical solver.` }
			],
			finalAnswer: expression,
			finalLatex: latex,
			misconceptions: [
				{ statement: "Centripetal acceleration points outward.", correction: "The centripetal acceleration points toward the center; the outward sensation is not a real force in an inertial frame." },
				{ statement: "Centripetal acceleration depends on the mass.", correction: "The acceleration v²/r is kinematic; the force depends on mass through F = ma." }
			],
			verification: `The expression ${expression} passes a sample-value comparison against the uniform-circular-motion solver.`,
			difficulty: 0.45 + variant * 0.1,
			parameters: { variant, expression, sampleRadius, sampleSpeed, sampleMass, samplePeriod },
			validation: ["symbolic-sample-check", "dimension-check"],
			tags: ["dynamics", "circular-motion", "symbolic"],
			curriculumNotes: ["The period form uses T = 2πr/v for uniform motion."]
		});
	}
};
export const dynamicsFamilies: readonly QuestionFamily[] = [inclineFriction, atwoodConnected, thirdLaw, circularSymbolic];
