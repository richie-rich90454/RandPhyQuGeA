import { formatNumber } from "../../core/rational";
import type {
	FreeResponsePart,
	GenerationContext,
	GeneratedQuestion,
	NumericAnswer,
	QuestionFamily,
	RubricCriterion,
	SymbolicAnswer,
} from "../types";
import { buildQuestion } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
function numeric(value: number, unit: string): NumericAnswer {
	return { type: "numeric", value, unit, toleranceRelative: 0.02, sigFigs: 3 };
}
function symbolic(
	expression: string,
	variables: readonly string[],
	latex: string,
	conditions?: readonly string[],
): SymbolicAnswer {
	return { type: "symbolic", expression, variables, latex, conditions };
}
function criteria(...entries: readonly (readonly [string, string, number])[]): RubricCriterion[] {
	return entries.map(([id, description, points]) => ({ id, description, points }));
}
const kinematicsFreeResponse: QuestionFamily = {
	id: "ap1.u1.kinematics-free-response",
	version: "1.0.0",
	title: "Multi-stage cart motion",
	description:
		"Free-response analysis of a cart that accelerates, cruises, and then brakes, combining graph reasoning, symbolic derivation, and numerical prediction.",
	unitIds: ["ap1.u1"],
	topicIds: ["ap1.u1.t2", "ap1.u1.t3"],
	objectiveIds: ["ap1.u1.t2.o2", "ap1.u1.t3.o1"],
	conceptIds: [
		"concept.kinematics.constant-acceleration",
		"concept.kinematics.motion-graph",
		"concept.kinematics.area",
	],
	formats: ["free-response"],
	difficultyRange: [0.35, 0.9],
	modelKind: "kinematics-1d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("kinematics-free-response");
		const initialVelocity = rng.int(2, 6);
		const acceleration = rng.pick([1.5, 2, 2.5]);
		const accelerationTime = rng.int(2, 4);
		const cruiseTime = rng.int(2, 4);
		const brakingMagnitude = rng.pick([1, 1.5, 2]);
		const finalVelocity = initialVelocity + acceleration * accelerationTime;
		const firstDisplacement =
			initialVelocity * accelerationTime + 0.5 * acceleration * accelerationTime * accelerationTime;
		const cruiseDisplacement = finalVelocity * cruiseTime;
		const totalDisplacement = firstDisplacement + cruiseDisplacement;
		const stoppingTime = finalVelocity / brakingMagnitude;
		const difficulty = Math.min(0.9, Math.max(0.35, context.difficulty));
		const parts: readonly FreeResponsePart[] = [
			{
				id: "a",
				prompt: `Calculate the cart's acceleration during the first ${fmt(accelerationTime)} s.`,
				points: 2,
				answer: numeric(acceleration, "m/s^2"),
				rubric: criteria(
					["slope", "Uses the slope of the velocity-time graph or a = Δv/Δt.", 1],
					["value", "Obtains the correct positive acceleration with units.", 1],
				),
			},
			{
				id: "b",
				prompt: "Derive a symbolic expression for the displacement during the first interval in terms of v0, a, and t.",
				points: 2,
				answer: symbolic("v0*t+(1/2)*a*t^2", ["v0", "a", "t"], "v_0t+\\tfrac{1}{2}at^2", [
					"Constant acceleration during the interval.",
				]),
				rubric: criteria(
					["area", "States that displacement is the area under the velocity-time graph.", 1],
					["expression", "Writes the correct symbolic expression with a factor of one half.", 1],
				),
			},
			{
				id: "c",
				prompt: `Calculate the cart's total displacement during the first two intervals, before the brakes are applied.`,
				points: 3,
				answer: numeric(totalDisplacement, "m"),
				rubric: criteria(
					["first", "Computes the displacement during the acceleration interval.", 1],
					["second", "Computes the displacement during the constant-velocity interval.", 1],
					["sum", "Adds the two displacements and reports units.", 1],
				),
			},
			{
				id: "d",
				prompt: `After the cruise, the brakes produce a constant acceleration of magnitude ${fmt(brakingMagnitude)} m/s² opposite the motion. How long does the cart take to stop?`,
				points: 2,
				answer: numeric(stoppingTime, "s"),
				rubric: criteria(
					["sign", "Uses a negative acceleration during braking.", 1],
					["time", "Solves 0 = v + a_brake t for the correct stopping time.", 1],
				),
			},
		];
		const rubric = criteria(
			["part-a", "Part a: acceleration from the velocity change.", 2],
			["part-b", "Part b: symbolic displacement expression.", 2],
			["part-c", "Part c: total displacement over two intervals.", 3],
			["part-d", "Part d: stopping time under constant braking.", 2],
		);
		return buildQuestion(context, kinematicsFreeResponse, {
			suffix: "three-stage",
			title: "Acceleration, cruise, and braking",
			prompt: `A cart moves along a straight track. From t = 0 to t = ${fmt(accelerationTime)} s, its velocity increases linearly from ${fmt(initialVelocity)} m/s to ${fmt(finalVelocity)} m/s. It then travels at the constant velocity ${fmt(finalVelocity)} m/s for ${fmt(cruiseTime)} s. Finally, the brakes produce a constant acceleration of magnitude ${fmt(brakingMagnitude)} m/s² opposite the motion until the cart stops. Answer parts (a) through (d).`,
			format: "free-response",
			answer: { type: "free-response", parts },
			rubric,
			hints: [
				"Sketch the velocity-time graph and label the three intervals.",
				"The slope of each velocity-time segment gives the acceleration.",
				"The area under the velocity-time graph gives the displacement.",
				"During braking the acceleration is negative if the initial motion is positive.",
			],
			steps: [
				{
					id: "part-a",
					title: "Part (a): acceleration from the slope",
					explanation: `The first segment rises from ${fmt(initialVelocity)} to ${fmt(finalVelocity)} m/s in ${fmt(accelerationTime)} s, so a = (${fmt(finalVelocity)} - ${fmt(initialVelocity)})/${fmt(accelerationTime)} = ${fmt(acceleration)} m/s².`,
					latex: "a=\\frac{\\Delta v}{\\Delta t}",
					principle: "Velocity-time slope",
				},
				{
					id: "part-b",
					title: "Part (b): displacement as the area under the graph",
					explanation:
						"The first interval is a trapezoid with parallel sides v0 and v0 + at and width t, which gives v0t + ½at².",
					latex: "\\Delta x=v_0t+\\tfrac{1}{2}at^2",
					principle: "Graph area",
				},
				{
					id: "part-c",
					title: "Part (c): add the two displacements",
					explanation: `The first interval contributes ${fmt(firstDisplacement)} m. The cruise interval contributes (${fmt(finalVelocity)})(${fmt(cruiseTime)}) = ${fmt(cruiseDisplacement)} m, so the total is ${fmt(totalDisplacement)} m.`,
				},
				{
					id: "part-d",
					title: "Part (d): stopping time",
					explanation: `With the final cruise velocity as the initial velocity for braking, 0 = ${fmt(finalVelocity)} - (${fmt(brakingMagnitude)})t gives t = ${fmt(stoppingTime)} s.`,
					latex: "0=v-a_{\\mathrm{brake}}t",
					principle: "Constant acceleration",
				},
				{
					id: "check",
					title: "Check the whole motion",
					explanation: `The first displacement also follows from the average velocity ½(${fmt(initialVelocity)} + ${fmt(finalVelocity)})(${fmt(accelerationTime)}) = ${fmt(firstDisplacement)} m, and the stopping distance is ½(${fmt(finalVelocity)})(${fmt(stoppingTime)}) = ${fmt(0.5 * finalVelocity * stoppingTime)} m.`,
				},
			],
			finalAnswer: `a = ${fmt(acceleration)} m/s^2; Δx1 = v0t + ½at^2; total displacement = ${fmt(totalDisplacement)} m; stopping time = ${fmt(stoppingTime)} s.`,
			misconceptions: [
				{
					statement: "The displacement is the final velocity times the total time.",
					correction:
						"The velocity changes, so the displacement must be found from the area under the velocity-time graph, interval by interval.",
				},
				{
					statement: "The stopping time is the cruise time divided by the braking acceleration.",
					correction: "The stopping time starts from the cruise velocity, so t = v/a_brake.",
				},
			],
			verification: `The displacement from the average velocity over the first interval is ${fmt(0.5 * (initialVelocity + finalVelocity) * accelerationTime)} m, matching the kinematic expression. The stopping time satisfies ${fmt(finalVelocity)} - (${fmt(brakingMagnitude)})(${fmt(stoppingTime)}) = 0.`,
			difficulty,
			parameters: {
				initialVelocity,
				acceleration,
				accelerationTime,
				cruiseTime,
				brakingMagnitude,
				finalVelocity,
				firstDisplacement,
				cruiseDisplacement,
				totalDisplacement,
				stoppingTime,
			},
			validation: ["velocity-time-graph", "constant-acceleration", "multi-part-consistency"],
			tags: ["kinematics", "free-response", "graphs"],
		});
	},
};
const springExperimentFreeResponse: QuestionFamily = {
	id: "ap1.u2.spring-experiment-free-response",
	version: "1.0.0",
	title: "Spring constant experiment",
	description:
		"Free-response analysis of a hanging-mass spring experiment, including data reduction, symbolic prediction, and a compression-force calculation.",
	unitIds: ["ap1.u2"],
	topicIds: ["ap1.u2.t8"],
	objectiveIds: ["ap1.u2.t8.o1", "ap1.u2.t8.o2"],
	conceptIds: ["concept.dynamics.spring-force", "concept.dynamics.hookes-law", "concept.dynamics.equilibrium-position"],
	formats: ["free-response"],
	difficultyRange: [0.3, 0.85],
	modelKind: "mass-spring",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("spring-experiment-free-response");
		const hangingMass = rng.pick([0.5, 1, 1.5, 2]);
		const extension = rng.pick([0.05, 0.08, 0.1, 0.15]);
		const springConstant = (hangingMass * 9.8) / extension;
		const secondMass = rng.pick([0.6, 0.8, 1.2, 1.8, 2.5]);
		const secondExtension = (secondMass * 9.8) / springConstant;
		const compression = rng.pick([0.06, 0.09, 0.12]);
		const compressionForce = springConstant * compression;
		const difficulty = Math.min(0.85, Math.max(0.3, context.difficulty));
		const parts: readonly FreeResponsePart[] = [
			{
				id: "a",
				prompt: "Calculate the spring constant from the measured mass and extension.",
				points: 2,
				answer: numeric(springConstant, "N/m"),
				rubric: criteria(
					["balance", "Sets the spring force magnitude equal to the hanging weight.", 1],
					["value", "Computes k = mg/x with correct units.", 1],
				),
			},
			{
				id: "b",
				prompt:
					"Derive a symbolic expression for the extension x produced by an arbitrary hanging mass m. Use g and k in your answer.",
				points: 2,
				answer: symbolic("m*g/k", ["m", "g", "k"], "\\frac{mg}{k}", [
					"The mass hangs at rest.",
					"The spring is ideal and obeys Hooke's law.",
				]),
				rubric: criteria(["force", "States that kx balances mg.", 1], ["solve", "Rearranges to x = mg/k.", 1]),
			},
			{
				id: "c",
				prompt: `Predict the extension when a ${fmt(secondMass)} kg mass hangs at rest from the same spring.`,
				points: 2,
				answer: numeric(secondExtension, "m"),
				rubric: criteria(
					["model", "Uses the same spring constant.", 1],
					["value", "Obtains the correct extension with units.", 1],
				),
			},
			{
				id: "d",
				prompt: `The spring is then compressed by ${fmt(compression)} m from its relaxed length. Calculate the magnitude of the spring force.`,
				points: 2,
				answer: numeric(compressionForce, "N"),
				rubric: criteria(
					["law", "Applies Hooke's law using the compression distance.", 1],
					["value", "Computes kx with correct units.", 1],
				),
			},
			{
				id: "e",
				prompt:
					"Describe an experimental procedure to test whether the spring remains within its elastic limit. State the measurements you would make, how you would graph them, and what evidence would show a departure from Hooke's law.",
				points: 3,
				answer: {
					type: "qualitative",
					rubricOnly: true,
					exemplar:
						"Hang several known masses, wait for rest, and measure each extension with a ruler. Plot hanging weight mg against extension x and fit a straight line through the origin. A constant slope supports Hooke's law within the elastic limit; curvature, a nonzero intercept, or permanent extension after unloading indicates that the spring has left its elastic range.",
				},
				rubric: criteria(
					[
						"variables",
						"Identifies the independent weight or mass and the dependent extension, with controlled spring and apparatus.",
						1,
					],
					[
						"procedure",
						"Describes repeated measurements after equilibrium and records the resolution or uncertainty.",
						1,
					],
					[
						"evidence",
						"Uses a linearized graph and identifies curvature, hysteresis, or permanent deformation as evidence of leaving the elastic limit.",
						1,
					],
				),
			},
		];
		const rubric = criteria(
			["part-a", "Part a: spring constant from equilibrium data.", 2],
			["part-b", "Part b: symbolic extension expression.", 2],
			["part-c", "Part c: predicted extension for a second mass.", 2],
			["part-d", "Part d: spring force under compression.", 2],
			["part-e", "Part e: experimental design and evidence for the elastic limit.", 3],
		);
		return buildQuestion(context, springExperimentFreeResponse, {
			suffix: "hanging-mass-experiment",
			title: "Measuring and applying a spring constant",
			prompt: `In a laboratory, a student hangs a ${fmt(hangingMass)} kg mass from an ideal vertical spring. When the mass is at rest, the spring is extended ${fmt(extension)} m from its relaxed length. Use g = 9.8 m/s². Answer parts (a) through (e).`,
			format: "free-response",
			answer: { type: "free-response", parts },
			rubric,
			hints: [
				"At rest, the net force on the hanging mass is zero.",
				"The spring force magnitude is kx and the weight is mg.",
				"The spring constant is a property of the spring and does not change when the hanging mass changes.",
				"The force magnitude is the same whether the spring is stretched or compressed by the same distance.",
			],
			steps: [
				{
					id: "part-a",
					title: "Part (a): balance forces to find k",
					explanation: `At rest kx = mg, so k = mg/x = (${fmt(hangingMass)})(${fmt(9.8)})/${fmt(extension)} = ${fmt(springConstant)} N/m.`,
					latex: "k=\\frac{mg}{x}",
					principle: "Equilibrium",
				},
				{
					id: "part-b",
					title: "Part (b): solve symbolically for the extension",
					explanation: "Starting from kx = mg and dividing by k gives x = mg/k for any hanging mass m.",
					latex: "x=\\frac{mg}{k}",
				},
				{
					id: "part-c",
					title: "Part (c): apply the same spring constant",
					explanation: `The new extension is x = (${fmt(secondMass)})(${fmt(9.8)})/${fmt(springConstant)} = ${fmt(secondExtension)} m.`,
					principle: "Proportionality",
				},
				{
					id: "part-d",
					title: "Part (d): Hooke's law under compression",
					explanation: `The force magnitude is k times the compression: (${fmt(springConstant)})(${fmt(compression)}) = ${fmt(compressionForce)} N.`,
					latex: "F=kx",
				},
				{
					id: "part-e",
					title: "Part (e): design a test of the elastic limit",
					explanation:
						"Plot the hanging weight against extension and check for a constant slope through the origin. Repeated loading and unloading reveals hysteresis or permanent deformation. Curvature or a changing slope indicates that the elastic limit has been exceeded.",
					principle: "Experimental design",
				},
				{
					id: "check",
					title: "Check the experiment",
					explanation: `The first extension satisfies kx = ${fmt(springConstant * extension)} N, which equals the hanging weight mg = ${fmt(hangingMass * 9.8)} N. A graph of hanging weight versus extension would have slope k.`,
				},
			],
			finalAnswer: `k = ${fmt(springConstant)} N/m; x = mg/k; x2 = ${fmt(secondExtension)} m; F = ${fmt(compressionForce)} N; part (e) is a weight-versus-extension linearity test.`,
			misconceptions: [
				{
					statement: "The spring constant changes because a different mass is used.",
					correction:
						"The spring constant is a property of the spring; only the extension changes with the hanging mass.",
				},
				{
					statement: "The spring force is kx².",
					correction:
						"Hooke's law gives force magnitude kx; the square appears in elastic potential energy, not force.",
				},
			],
			verification: `The computed k satisfies kx = ${fmt(springConstant * extension)} N = mg. The second extension satisfies kx2 = ${fmt(springConstant * secondExtension)} N = (${fmt(secondMass)})(9.8) N.`,
			difficulty,
			parameters: {
				hangingMass,
				extension,
				springConstant,
				secondMass,
				secondExtension,
				compression,
				compressionForce,
			},
			validation: ["hookes-law", "force-balance", "multi-part-consistency"],
			tags: ["dynamics", "spring", "free-response", "experiment"],
		});
	},
};
const collisionFreeResponse: QuestionFamily = {
	id: "ap1.u4.collision-free-response",
	version: "1.0.0",
	title: "Inelastic and elastic cart collisions",
	description:
		"Free-response comparison of a perfectly inelastic collision and an elastic collision between two carts on a frictionless track.",
	unitIds: ["ap1.u4"],
	topicIds: ["ap1.u4.t3", "ap1.u4.t4"],
	objectiveIds: ["ap1.u4.t3.o1", "ap1.u4.t4.o1", "ap1.u4.t4.o2"],
	conceptIds: [
		"concept.momentum.conservation",
		"concept.momentum.inelastic-collision",
		"concept.momentum.elastic-collision",
		"concept.momentum.kinetic-energy-loss",
	],
	formats: ["free-response"],
	difficultyRange: [0.35, 0.9],
	modelKind: "collision-1d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("collision-free-response");
		const massA = rng.int(2, 5);
		const massB = rng.int(3, 7);
		const initialSpeed = rng.int(3, 8);
		const finalSpeed = (massA * initialSpeed) / (massA + massB);
		const initialEnergy = 0.5 * massA * initialSpeed * initialSpeed;
		const finalEnergy = 0.5 * (massA + massB) * finalSpeed * finalSpeed;
		const energyLost = initialEnergy - finalEnergy;
		const elasticSpeedB = (2 * massA * initialSpeed) / (massA + massB);
		const difficulty = Math.min(0.9, Math.max(0.35, context.difficulty));
		const parts: readonly FreeResponsePart[] = [
			{
				id: "a",
				prompt:
					"Derive a symbolic expression for the common speed of the two carts after they stick together. Use m1, m2, and v1.",
				points: 2,
				answer: symbolic("m1*v1/(m1+m2)", ["m1", "m2", "v1"], "\\frac{m_1v_1}{m_1+m_2}", [
					"Cart 2 is initially at rest.",
					"External impulse is negligible during the collision.",
				]),
				rubric: criteria(
					["conservation", "States conservation of momentum for the two-cart system.", 1],
					["expression", "Solves for the common final speed with the correct total mass.", 1],
				),
			},
			{
				id: "b",
				prompt: "Calculate the common speed after the carts stick together.",
				points: 2,
				answer: numeric(finalSpeed, "m/s"),
				rubric: criteria(
					["substitution", "Substitutes the given masses and speed into the momentum equation.", 1],
					["value", "Obtains the correct speed with units.", 1],
				),
			},
			{
				id: "c",
				prompt: "Calculate the kinetic energy converted to internal energy during the perfectly inelastic collision.",
				points: 3,
				answer: numeric(energyLost, "J"),
				rubric: criteria(
					["initial", "Computes the initial kinetic energy.", 1],
					["final", "Computes the final kinetic energy with the combined mass.", 1],
					["loss", "Takes the positive difference and reports units.", 1],
				),
			},
			{
				id: "d",
				prompt:
					"In a second trial the collision is elastic and cart 2 is again initially at rest. Calculate the final speed of cart 2.",
				points: 3,
				answer: numeric(elasticSpeedB, "m/s"),
				rubric: criteria(
					["conditions", "Applies both momentum and kinetic-energy conservation.", 1],
					["relation", "Uses the elastic result v2f = 2m1v1/(m1 + m2).", 1],
					["value", "Obtains the correct speed with units.", 1],
				),
			},
		];
		const rubric = criteria(
			["part-a", "Part a: symbolic common speed after sticking.", 2],
			["part-b", "Part b: numerical common speed.", 2],
			["part-c", "Part c: kinetic energy lost in the inelastic collision.", 3],
			["part-d", "Part d: final speed in the elastic collision.", 3],
		);
		return buildQuestion(context, collisionFreeResponse, {
			suffix: "stick-versus-elastic",
			title: "Sticking and elastic collisions",
			prompt: `Cart 1 of mass ${fmt(massA)} kg moves at ${fmt(initialSpeed)} m/s toward cart 2 of mass ${fmt(massB)} kg, which is at rest on a frictionless horizontal track. In trial 1 the carts collide and stick together. In trial 2 the same carts collide elastically. Answer parts (a) through (d).`,
			format: "free-response",
			answer: { type: "free-response", parts },
			rubric,
			hints: [
				"External horizontal impulse is negligible during each collision.",
				"For the sticking case, both carts share one final velocity.",
				"Kinetic energy is conserved only in the elastic trial.",
				"In a one-dimensional elastic collision with a stationary target, v2f = 2m1v1/(m1 + m2).",
			],
			steps: [
				{
					id: "part-a",
					title: "Part (a): momentum conservation for sticking",
					explanation:
						"Before the collision only cart 1 moves, so p_i = m1v1. After sticking, both carts move at vf with total mass m1 + m2. Setting these equal gives vf = m1v1/(m1 + m2).",
					latex: "m_1v_1=(m_1+m_2)v_f",
					principle: "Conservation of momentum",
				},
				{
					id: "part-b",
					title: "Part (b): evaluate the common speed",
					explanation: `vf = (${fmt(massA)})(${fmt(initialSpeed)})/(${fmt(massA)} + ${fmt(massB)}) = ${fmt(finalSpeed)} m/s.`,
				},
				{
					id: "part-c",
					title: "Part (c): kinetic energy lost",
					explanation: `Ki = ½(${fmt(massA)})(${fmt(initialSpeed)})² = ${fmt(initialEnergy)} J. Kf = ½(${fmt(massA + massB)})(${fmt(finalSpeed)})² = ${fmt(finalEnergy)} J. The loss is ${fmt(energyLost)} J.`,
					latex: "\\Delta K=K_i-K_f",
					principle: "Inelastic energy transfer",
				},
				{
					id: "part-d",
					title: "Part (d): elastic final speed of cart 2",
					explanation:
						"Momentum and kinetic-energy conservation for a stationary target give v2f = 2m1v1/(m1 + m2). Substituting gives " +
						fmt(elasticSpeedB) +
						" m/s.",
					latex: "v_{2f}=\\frac{2m_1v_1}{m_1+m_2}",
					principle: "Elastic collision",
				},
				{
					id: "check",
					title: "Check both trials",
					explanation: `Trial 1: p_i = ${fmt(massA * initialSpeed)} kg·m/s and p_f = (${fmt(massA + massB)})(${fmt(finalSpeed)}) = ${fmt((massA + massB) * finalSpeed)} kg·m/s. Trial 2: the relative speed of approach ${fmt(initialSpeed)} m/s equals the relative speed of separation.`,
				},
			],
			finalAnswer: `vf = m1v1/(m1 + m2) = ${fmt(finalSpeed)} m/s; energy lost = ${fmt(energyLost)} J; elastic v2f = ${fmt(elasticSpeedB)} m/s.`,
			misconceptions: [
				{
					statement: "Kinetic energy is conserved when the carts stick together.",
					correction:
						"A perfectly inelastic collision conserves momentum but converts some kinetic energy into internal energy.",
				},
				{
					statement: "The final speed in the sticking case is the average of the initial speeds.",
					correction: "The final speed is the mass-weighted momentum divided by the total mass.",
				},
			],
			verification: `Momentum after sticking is (${fmt(massA + massB)})(${fmt(finalSpeed)}) = ${fmt((massA + massB) * finalSpeed)} kg·m/s, equal to the initial momentum ${fmt(massA * initialSpeed)} kg·m/s. The energy loss ${fmt(energyLost)} J is positive.`,
			difficulty,
			parameters: { massA, massB, initialSpeed, finalSpeed, initialEnergy, finalEnergy, energyLost, elasticSpeedB },
			validation: ["momentum-conservation", "elastic-kinetic-energy", "positive-energy-loss"],
			tags: ["momentum", "collisions", "free-response"],
		});
	},
};
const shmEnergyFreeResponse: QuestionFamily = {
	id: "ap1.u7.shm-energy-free-response",
	version: "1.0.0",
	title: "Mass-spring oscillator energy analysis",
	description:
		"Free-response derivation and calculation for a horizontal mass-spring oscillator, including period, maximum speed, and speed at half amplitude.",
	unitIds: ["ap1.u7"],
	topicIds: ["ap1.u7.t2", "ap1.u7.t4"],
	objectiveIds: ["ap1.u7.t2.o2", "ap1.u7.t4.o1", "ap1.u7.t4.o2"],
	conceptIds: [
		"concept.oscillation.simple-harmonic-motion",
		"concept.oscillation.period",
		"concept.oscillation.total-energy",
	],
	formats: ["free-response"],
	difficultyRange: [0.35, 0.9],
	modelKind: "mass-spring",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("shm-energy-free-response");
		const mass = rng.pick([0.5, 1, 1.5, 2]);
		const springConstant = rng.pick([50, 80, 100, 120, 150, 200]);
		const amplitude = rng.pick([0.1, 0.15, 0.2, 0.25]);
		const angularFrequency = Math.sqrt(springConstant / mass);
		const period = (2 * Math.PI) / angularFrequency;
		const maxSpeed = amplitude * angularFrequency;
		const halfAmplitudeSpeed = (maxSpeed * Math.sqrt(3)) / 2;
		const difficulty = Math.min(0.9, Math.max(0.35, context.difficulty));
		const parts: readonly FreeResponsePart[] = [
			{
				id: "a",
				prompt: "Calculate the period of the oscillation.",
				points: 2,
				answer: numeric(period, "s"),
				rubric: criteria(["formula", "Uses T = 2π√(m/k).", 1], ["value", "Obtains the correct period with units.", 1]),
			},
			{
				id: "b",
				prompt: "Derive a symbolic expression for the maximum speed in terms of A, k, and m.",
				points: 2,
				answer: symbolic("A*sqrt(k/m)", ["A", "k", "m"], "A\\sqrt{\\frac{k}{m}}", [
					"The oscillator is undamped.",
					"The equilibrium position is the zero of potential energy.",
				]),
				rubric: criteria(
					["energy", "Sets the maximum kinetic energy equal to the maximum spring potential energy.", 1],
					["expression", "Solves for v_max and states the correct square root.", 1],
				),
			},
			{
				id: "c",
				prompt: "Calculate the maximum speed of the block.",
				points: 2,
				answer: numeric(maxSpeed, "m/s"),
				rubric: criteria(
					["substitution", "Substitutes A and ω = √(k/m).", 1],
					["value", "Obtains the correct speed with units.", 1],
				),
			},
			{
				id: "d",
				prompt: "Calculate the block's speed when its displacement is half the amplitude.",
				points: 3,
				answer: numeric(halfAmplitudeSpeed, "m/s"),
				rubric: criteria(
					["energy", "Applies conservation of energy with x = A/2.", 1],
					["algebra", "Simplifies the result to (√3/2)v_max.", 1],
					["value", "Obtains the correct speed with units.", 1],
				),
			},
		];
		const rubric = criteria(
			["part-a", "Part a: period of the oscillator.", 2],
			["part-b", "Part b: symbolic maximum speed.", 2],
			["part-c", "Part c: numerical maximum speed.", 2],
			["part-d", "Part d: speed at half amplitude.", 3],
		);
		return buildQuestion(context, shmEnergyFreeResponse, {
			suffix: "amplitude-energy",
			title: "Energy in a mass-spring oscillator",
			prompt: `A block of mass ${fmt(mass)} kg rests on a frictionless horizontal surface and is attached to an ideal spring of spring constant ${fmt(springConstant)} N/m. The block is pulled ${fmt(amplitude)} m from equilibrium and released from rest. Answer parts (a) through (d).`,
			format: "free-response",
			answer: { type: "free-response", parts },
			rubric,
			hints: [
				"The angular frequency is ω = √(k/m).",
				"At maximum displacement the speed is zero and all energy is elastic potential energy.",
				"At equilibrium all energy is kinetic.",
				"At x = A/2, both potential and kinetic energy are nonzero.",
			],
			steps: [
				{
					id: "part-a",
					title: "Part (a): period from mass and spring constant",
					explanation: `ω = √(k/m) = √(${fmt(springConstant)}/${fmt(mass)}) = ${fmt(angularFrequency)} rad/s, so T = 2π/ω = ${fmt(period)} s.`,
					latex: "T=2\\pi\\sqrt{\\frac{m}{k}}",
					principle: "SHM period",
				},
				{
					id: "part-b",
					title: "Part (b): maximum speed from energy",
					explanation:
						"At the turning point the energy is ½kA²; at equilibrium it is ½mv_max². Equating them gives v_max = A√(k/m).",
					latex: "\\tfrac{1}{2}kA^2=\\tfrac{1}{2}mv_{\\max}^2",
				},
				{
					id: "part-c",
					title: "Part (c): evaluate the maximum speed",
					explanation: `v_max = Aω = (${fmt(amplitude)})(${fmt(angularFrequency)}) = ${fmt(maxSpeed)} m/s.`,
				},
				{
					id: "part-d",
					title: "Part (d): speed at half amplitude",
					explanation: `Energy conservation gives ½kA² = ½k(A/2)² + ½mv², so v = v_max√(1 - 1/4) = (√3/2)v_max = ${fmt(halfAmplitudeSpeed)} m/s.`,
					latex: "v=v_{\\max}\\sqrt{1-\\left(\\frac{x}{A}\\right)^2}",
				},
				{
					id: "check",
					title: "Check the energy balance",
					explanation: `At x = A/2 the potential energy is ${fmt(0.5 * springConstant * (amplitude / 2) ** 2)} J, the kinetic energy is ${fmt(0.5 * mass * halfAmplitudeSpeed ** 2)} J, and their sum ${fmt(0.5 * springConstant * amplitude ** 2)} J equals the total energy ½kA².`,
				},
			],
			finalAnswer: `T = ${fmt(period)} s; v_max = A√(k/m) = ${fmt(maxSpeed)} m/s; v(A/2) = ${fmt(halfAmplitudeSpeed)} m/s.`,
			misconceptions: [
				{
					statement: "The maximum speed occurs at maximum displacement.",
					correction: "The speed is zero at the turning points and maximum at equilibrium.",
				},
				{
					statement: "The period depends on the amplitude.",
					correction: "For an ideal mass-spring oscillator the period depends on m and k, not on the amplitude.",
				},
			],
			verification: `The total energy ½kA² = ${fmt(0.5 * springConstant * amplitude * amplitude)} J equals the kinetic energy at equilibrium ½mv_max² = ${fmt(0.5 * mass * maxSpeed * maxSpeed)} J. At half amplitude, potential plus kinetic energy returns the same total.`,
			difficulty,
			parameters: { mass, springConstant, amplitude, angularFrequency, period, maxSpeed, halfAmplitudeSpeed },
			validation: ["shm-period", "energy-conservation", "multi-part-consistency"],
			tags: ["oscillations", "shm", "free-response", "energy"],
		});
	},
};
export const freeResponseFamilies: readonly QuestionFamily[] = [
	kinematicsFreeResponse,
	springExperimentFreeResponse,
	collisionFreeResponse,
	shmEnergyFreeResponse,
];
