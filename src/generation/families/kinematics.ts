import { formatNumber } from "../../core/rational";
import { freeFall, projectileMotion, relativeVelocity1D, solveKinematics1D } from "../../physics/kinematics";
import { addVectors, magnitude, vector2 } from "../../physics/types";
import type { GenerationContext, GeneratedQuestion, QuestionFamily } from "../types";
import { buildQuestion, choiceSet, requireValidSolution } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
const constantAcceleration: QuestionFamily = {
	id: "ap1.u1.constant-acceleration",
	version: "1.0.0",
	title: "Constant acceleration along a line",
	description: "One-dimensional motion with constant acceleration, including free fall and a reversed unknown.",
	unitIds: ["ap1.u1"],
	topicIds: ["ap1.u1.t2", "ap1.u1.t3"],
	objectiveIds: ["ap1.u1.t2.o1", "ap1.u1.t3.o1", "ap1.u1.t3.o2"],
	conceptIds: ["concept.kinematics.constant-acceleration", "concept.kinematics.free-fall"],
	formats: ["numeric"],
	difficultyRange: [0.2, 0.85],
	modelKind: "kinematics-1d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("constant-acceleration");
		const variant = rng.int(0, 3);
		if (variant === 2) {
			const height = rng.int(20, 100);
			const initialVelocity = rng.pick([0, 0, 0, 5, 8]);
			const askTime = rng.bool(0.55);
			const solution = freeFall({ height, initialVelocity });
			const result = requireValidSolution(solution, "free-fall");
			const answer = askTime
				? { type: "numeric" as const, value: result.time, unit: "s", toleranceRelative: 0.02, sigFigs: 3 }
				: { type: "numeric" as const, value: result.finalSpeed, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 };
			const prompt = initialVelocity === 0
				? `An object is released from rest at a height of ${fmt(height)} m above the ground. Air resistance is negligible. Take downward as positive. What is the ${askTime ? "time to reach the ground" : "speed just before impact"}?`
				: `An object is thrown straight downward from a height of ${fmt(height)} m with an initial speed of ${fmt(initialVelocity)} m/s. Air resistance is negligible. Take downward as positive. What is the ${askTime ? "time to reach the ground" : "speed just before impact"}?`;
			return buildQuestion(context, constantAcceleration, {
				suffix: `fall-${askTime ? "time" : "speed"}`,
				title: askTime ? "Free-fall time" : "Free-fall impact speed",
				prompt,
				format: "numeric",
				answer,
				hints: ["Choose downward as positive and list the known quantities.", "Use h = v0 t + ½gt² when the unknown is time.", "Use v = v0 + gt after finding the time, or use v² = v0² + 2gh."],
				steps: [
					{ id: "knowns", title: "Set the axis and knowns", explanation: `With downward positive, v0 = ${fmt(initialVelocity)} m/s, a = g = 9.8 m/s², and the displacement is ${fmt(height)} m.`, principle: "Sign convention" },
					{ id: "equation", title: "Select the free-fall equation", explanation: "The displacement and acceleration are known, so the time follows from the quadratic h = v0t + ½gt².", latex: "h=v_0t+\\tfrac{1}{2}gt^2" },
					{ id: "solve", title: "Solve for the requested quantity", explanation: askTime ? `The positive root is t = ${fmt(result.time)} s.` : `The impact velocity is ${fmt(result.finalVelocity)} m/s, so the speed is ${fmt(result.finalSpeed)} m/s.`, principle: "Quadratic root selection" },
					{ id: "check", title: "Check the sign and size", explanation: `The fall time is positive and the impact speed exceeds the initial speed, as expected under gravity.` }
				],
				finalAnswer: askTime ? `${fmt(result.time)} s` : `${fmt(result.finalSpeed)} m/s`,
				misconceptions: [
					{ statement: "Free-fall time is proportional to height.", correction: "For release from rest, h = ½gt², so time is proportional to the square root of height." },
					{ statement: "The impact speed equals the average speed.", correction: "The speed increases linearly with time from rest, so the final speed is twice the average speed in that special case." }
				],
				verification: `Substituting t = ${fmt(result.time)} s into h = v0t + ½gt² gives approximately ${fmt(height)} m.`,
				difficulty: Math.min(0.85, 0.25 + height / 200),
				parameters: { height, initialVelocity, time: result.time, finalSpeed: result.finalSpeed },
				validation: ["free-fall-kinematics", "positive-time"],
				tags: ["kinematics", "free-fall", "numeric"],
				curriculumNotes: ["Free fall is constant acceleration with a = g."]
			});
		}
		const initialVelocity = rng.int(4, 18);
		const acceleration = rng.pick([-3, -2, -1, 1, 2, 3]);
		const time = rng.int(2, 6);
		if (variant === 3) {
			const finalVelocity = initialVelocity + acceleration * time;
			const solution = solveKinematics1D({ initialVelocity, acceleration: (finalVelocity - initialVelocity) / time, time });
			const result = requireValidSolution(solution, "constant-acceleration");
			return buildQuestion(context, constantAcceleration, {
				suffix: "acceleration",
				title: "Acceleration from a velocity change",
				prompt: `A cart moves along a straight track. Its velocity changes from ${fmt(initialVelocity)} m/s to ${fmt(finalVelocity)} m/s over ${fmt(time)} s. What is its constant acceleration? Take the initial direction as positive.`,
				format: "numeric",
				answer: { type: "numeric", value: acceleration, unit: "m/s^2", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Acceleration is the change in velocity divided by the time interval.", "Keep the sign: a decrease in velocity gives a negative acceleration.", "Check that the units are m/s divided by s."],
				steps: [
					{ id: "definition", title: "Use the definition of average acceleration", explanation: "For constant acceleration, the average acceleration equals the instantaneous acceleration.", latex: "a=\\frac{\\Delta v}{\\Delta t}" },
					{ id: "substitute", title: "Substitute the velocity change", explanation: `The change in velocity is ${fmt(finalVelocity)} - ${fmt(initialVelocity)} = ${fmt(finalVelocity - initialVelocity)} m/s over ${fmt(time)} s.` },
					{ id: "result", title: "Compute and interpret the sign", explanation: `The acceleration is ${fmt(acceleration)} m/s². A negative sign means it points opposite the initial velocity.` }
				],
				finalAnswer: `${fmt(acceleration)} m/s^2`,
				misconceptions: [
					{ statement: "Acceleration is always positive because it is a magnitude.", correction: "Acceleration is a vector; its sign tells you whether it points along or opposite the chosen positive axis." },
					{ statement: "A negative acceleration always means slowing down.", correction: "Slowing down occurs when acceleration and velocity have opposite signs, not merely when acceleration is negative." }
				],
				verification: `v0 + at = ${fmt(initialVelocity)} + (${fmt(acceleration)})(${fmt(time)}) = ${fmt(result.finalVelocity)} m/s.`,
				difficulty: Math.min(0.75, 0.3 + Math.abs(acceleration) / 20),
				parameters: { initialVelocity, finalVelocity, time, acceleration },
				validation: ["constant-acceleration", "finite-result"],
				tags: ["kinematics", "acceleration", "numeric"]
			});
		}
		const solution = solveKinematics1D({ initialVelocity, acceleration, time });
		const result = requireValidSolution(solution, "constant-acceleration");
		const askVelocity = variant === 0;
		const answer = askVelocity
			? { type: "numeric" as const, value: result.finalVelocity, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 }
			: { type: "numeric" as const, value: result.displacement, unit: "m", toleranceRelative: 0.02, sigFigs: 3 };
		return buildQuestion(context, constantAcceleration, {
			suffix: askVelocity ? "velocity" : "displacement",
			title: askVelocity ? "Final velocity with constant acceleration" : "Displacement with constant acceleration",
			prompt: `A cart moves along a straight track with an initial velocity of ${fmt(initialVelocity)} m/s and a constant acceleration of ${fmt(acceleration)} m/s² for ${fmt(time)} s. Take the initial velocity direction as positive. What is the cart's ${askVelocity ? "final velocity" : "displacement"} during this interval?`,
			format: "numeric",
			answer,
			hints: ["Write down v0, a, and t with signs.", "Choose the equation that contains the requested quantity and only known quantities.", "Substitute first, then check whether the sign of the result makes physical sense."],
			steps: [
				{ id: "knowns", title: "List the kinematic quantities", explanation: `v0 = ${fmt(initialVelocity)} m/s, a = ${fmt(acceleration)} m/s², and t = ${fmt(time)} s.`, principle: "Kinematic inventory" },
				{ id: "equation", title: askVelocity ? "Use the velocity equation" : "Use the displacement equation", explanation: askVelocity ? "Final velocity is linear in time under constant acceleration." : "Displacement includes both the initial-velocity term and the acceleration term.", latex: askVelocity ? "v=v_0+at" : "s=v_0t+\\tfrac{1}{2}at^2" },
				{ id: "compute", title: "Substitute and evaluate", explanation: askVelocity ? `v = ${fmt(initialVelocity)} + (${fmt(acceleration)})(${fmt(time)}) = ${fmt(result.finalVelocity)} m/s.` : `s = (${fmt(initialVelocity)})(${fmt(time)}) + ½(${fmt(acceleration)})(${fmt(time)})² = ${fmt(result.displacement)} m.` },
				{ id: "check", title: "Sanity-check the result", explanation: askVelocity ? "The final velocity is consistent with the direction of the acceleration." : "The average velocity times the time reproduces the displacement.", principle: "Independent check" }
			],
			finalAnswer: askVelocity ? `${fmt(result.finalVelocity)} m/s` : `${fmt(result.displacement)} m`,
			misconceptions: [
				{ statement: "Displacement is just velocity times time even when acceleration is nonzero.", correction: "The initial velocity times time is only one term; the acceleration contributes ½at²." },
				{ statement: "A negative acceleration always reduces the displacement.", correction: "The displacement depends on both the initial velocity and the acceleration; a negative acceleration can still leave a positive displacement if the cart starts fast enough." }
			],
			verification: askVelocity
				? `Using s = ½(v0 + v)t gives ${fmt(result.displacement)} m, matching the displacement equation.`
				: `Using v = v0 + at gives ${fmt(result.finalVelocity)} m/s, and v² = v0² + 2as gives the same value.`,
			difficulty: Math.min(0.8, 0.3 + Math.abs(acceleration) / 12),
			parameters: { initialVelocity, acceleration, time, finalVelocity: result.finalVelocity, displacement: result.displacement },
			validation: ["constant-acceleration", "finite-result"],
			tags: ["kinematics", "constant-acceleration", "numeric"]
		});
	}
};
const projectile: QuestionFamily = {
	id: "ap1.u1.projectile-motion",
	version: "1.0.0",
	title: "Projectile motion from a launch height",
	description: "Two-dimensional projectile motion with ground-level or elevated launches and four possible unknowns.",
	unitIds: ["ap1.u1"],
	topicIds: ["ap1.u1.t5"],
	objectiveIds: ["ap1.u1.t5.o1", "ap1.u1.t5.o2"],
	conceptIds: ["concept.kinematics.projectile-motion"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "projectile",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("projectile");
		const speed = rng.int(15, 32);
		const angleDeg = rng.pick([25, 30, 35, 40, 45, 50, 55, 60]);
		const height = rng.pick([0, 0, 10, 15, 20]);
		const unknown = rng.int(0, 3);
		const solution = projectileMotion({ speed, angleDeg, height });
		const result = requireValidSolution(solution, "projectile-motion");
		const label = ["horizontal range", "flight time", "maximum height above the ground", "impact speed"][unknown]!;
		const value = [result.range, result.flightTime, result.maxHeight, result.impactSpeed][unknown]!;
		const unit = ["m", "s", "m", "m/s"][unknown]!;
		const platform = height > 0 ? ` from a platform ${fmt(height)} m above level ground` : " from level ground";
		const prompt = `A ball is launched with a speed of ${fmt(speed)} m/s at ${fmt(angleDeg)}° above the horizontal${platform}. Air resistance is negligible. What is the ball's ${label}?`;
		return buildQuestion(context, projectile, {
			suffix: `unknown-${unknown}`,
			title: `Projectile ${label}`,
			prompt,
			format: "numeric",
			answer: { type: "numeric", value, unit, toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Separate the motion into horizontal and vertical components.", "The horizontal velocity is constant; the vertical acceleration is g downward.", "Use the vertical motion to find the flight time before computing horizontal quantities."],
			steps: [
				{ id: "components", title: "Resolve the launch velocity", explanation: `vx = v cos θ = ${fmt(result.horizontalVelocity)} m/s and vy0 = v sin θ = ${fmt(result.initialVerticalVelocity)} m/s.`, latex: "v_x=v\\cos\\theta,\\quad v_{y0}=v\\sin\\theta", principle: "Vector decomposition" },
				{ id: "vertical", title: "Analyze the vertical motion", explanation: `With upward positive and a = -g, the flight time satisfies y = h + vy0 t - ½gt² = 0, giving t = ${fmt(result.flightTime)} s.`, latex: "t=\\frac{v_{y0}+\\sqrt{v_{y0}^2+2gh}}{g}" },
				{ id: "target", title: `Compute the ${label}`, explanation: unknown === 0 ? `Range = vx t = ${fmt(result.range)} m.` : unknown === 1 ? `The positive time root is ${fmt(result.flightTime)} s.` : unknown === 2 ? `Maximum height = h + vy0²/(2g) = ${fmt(result.maxHeight)} m.` : `Impact speed combines vx and the final vertical velocity: ${fmt(result.impactSpeed)} m/s.`, principle: "Independent horizontal and vertical motions" },
				{ id: "check", title: "Check the physical range", explanation: "The time is positive, the range is nonnegative, and the impact speed is at least the horizontal speed." }
			],
			finalAnswer: `${fmt(value)} ${unit}`,
			misconceptions: [
				{ statement: "The horizontal acceleration equals g.", correction: "Gravity acts vertically; with air resistance neglected, the horizontal acceleration is zero." },
				{ statement: "Maximum height occurs at the midpoint of the range for any launch height.", correction: "For an elevated launch, the highest point occurs before the midpoint; the trajectory is not symmetric about the peak." }
			],
			verification: `Substituting t = ${fmt(result.flightTime)} s into the vertical position gives y ≈ 0 at landing, and vx t gives the horizontal range ${fmt(result.range)} m.`,
			difficulty: Math.min(0.9, 0.35 + (angleDeg > 45 ? 0.15 : 0) + (height > 0 ? 0.1 : 0)),
			parameters: { speed, angleDeg, height, unknown, value },
			validation: ["projectile-components", "positive-flight-time", "contact-maintained"],
			tags: ["kinematics", "projectile", "numeric"],
			diagram: { kind: "projectile", caption: height > 0 ? "Projectile launched from an elevated platform" : "Projectile launched over level ground", speed, angleDeg, height, gravity: 9.8 },
			curriculumNotes: ["Horizontal and vertical motions are independent after the launch."]
		});
	}
};
const relativeVelocityFamily: QuestionFamily = {
	id: "ap1.u1.relative-velocity",
	version: "1.0.0",
	title: "Relative velocity in one and two dimensions",
	description: "Uses vector subtraction or addition to find a velocity measured in a different inertial frame.",
	unitIds: ["ap1.u1"],
	topicIds: ["ap1.u1.t4"],
	objectiveIds: ["ap1.u1.t4.o1", "ap1.u1.t4.o2"],
	conceptIds: ["concept.kinematics.relative-velocity", "concept.kinematics.vector-addition"],
	formats: ["multiple-choice"],
	difficultyRange: [0.25, 0.8],
	modelKind: "kinematics-1d",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("relative-velocity");
		const variant = rng.int(0, 3);
		if (variant === 0) {
			const speedA = rng.int(18, 28);
			const speedB = rng.int(8, 15);
			const solution = relativeVelocity1D({ objectVelocity: speedA, frameVelocity: speedB });
			const result = requireValidSolution(solution, "relative-velocity");
			const correct = { content: `${fmt(result.relativeSpeed)} m/s east`, rationale: "Subtracting the observer's eastward velocity from the object's eastward velocity leaves a smaller eastward relative velocity." };
			const choices = choiceSet(rng, correct, [
				{ content: `${fmt(result.relativeSpeed)} m/s west`, rationale: "This reverses the order of subtraction; the object still moves east faster than the observer." },
				{ content: `${fmt(speedA + speedB)} m/s east`, rationale: "This adds the speeds, which would apply if the motions were in opposite directions." },
				{ content: `${fmt(speedA)} m/s east`, rationale: "This ignores the observer's motion entirely." }
			]);
			return buildQuestion(context, relativeVelocityFamily, {
				suffix: "same-direction",
				title: "Relative velocity of two eastbound cars",
				prompt: `Car A travels east at ${fmt(speedA)} m/s. Car B travels east at ${fmt(speedB)} m/s. What is the velocity of car A relative to car B?`,
				format: "multiple-choice",
				choices: choices.choices,
				answer: { type: "choice", correctIds: choices.correctIds },
				hints: ["Relative velocity is v(A relative to B) = vA - vB.", "Both velocities point east, so assign both the same positive sign.", "The answer should be smaller than car A's ground velocity."],
				steps: [
					{ id: "frame", title: "Choose the ground frame", explanation: "Take east as positive. Then vA = +" + fmt(speedA) + " m/s and vB = +" + fmt(speedB) + " m/s.", principle: "Reference frames" },
					{ id: "subtract", title: "Subtract the observer velocity", explanation: "The velocity of A as measured by B is the vector difference vA - vB.", latex: "\\vec v_{A/B}=\\vec v_A-\\vec v_B" },
					{ id: "result", title: "Evaluate the difference", explanation: `${fmt(speedA)} - ${fmt(speedB)} = ${fmt(result.relativeVelocity)} m/s, which is eastward.` }
				],
				finalAnswer: `${fmt(result.relativeSpeed)} m/s east`,
				misconceptions: [
					{ statement: "Relative velocity is always the sum of the speeds.", correction: "Speeds add only when the motions are in opposite directions; for same-direction motion, subtract the observer velocity." },
					{ statement: "The order of subtraction does not matter.", correction: "v(A relative to B) = -v(B relative to A); the sign and direction depend on which object is the observer." }
				],
				verification: `Adding the observer velocity back, ${fmt(result.relativeVelocity)} + ${fmt(speedB)} = ${fmt(speedA)} m/s, recovers car A's ground velocity.`,
				difficulty: 0.3,
				parameters: { speedA, speedB, relative: result.relativeVelocity },
				validation: ["vector-subtraction", "inertial-frame"],
				tags: ["kinematics", "relative-velocity", "multiple-choice"]
			});
		}
		if (variant === 1) {
			const airspeed = rng.pick([100, 110, 120, 130]);
			const wind = rng.pick([30, 40, 50, 60]);
			const ground = magnitude(addVectors(vector2(airspeed, 0), vector2(0, wind)));
			const correct = { content: `${fmt(ground)} m/s`, rationale: "The airspeed and crosswind are perpendicular, so the ground speed is the hypotenuse of the right triangle." };
			const choices = choiceSet(rng, correct, [
				{ content: `${fmt(airspeed + wind)} m/s`, rationale: "This adds the speeds as if they were parallel, but the wind is perpendicular." },
				{ content: `${fmt(Math.abs(airspeed - wind))} m/s`, rationale: "This subtracts the speeds as if they were antiparallel, but the wind is perpendicular." },
				{ content: `${fmt(airspeed)} m/s`, rationale: "This ignores the wind's contribution to the ground velocity." }
			]);
			return buildQuestion(context, relativeVelocityFamily, {
				suffix: "crosswind",
				title: "Aircraft ground speed in a crosswind",
				prompt: `An aircraft flies east with an airspeed of ${fmt(airspeed)} m/s. A steady wind blows north at ${fmt(wind)} m/s. What is the aircraft's speed relative to the ground?`,
				format: "multiple-choice",
				choices: choices.choices,
				answer: { type: "choice", correctIds: choices.correctIds },
				hints: ["Draw the airspeed vector and the wind vector tail-to-tail.", "The two vectors are perpendicular, so use the Pythagorean theorem.", "The ground velocity is the vector sum of the velocity relative to the air and the air velocity relative to the ground."],
				steps: [
					{ id: "vectors", title: "Write the two velocity vectors", explanation: `v(aircraft relative to air) = (${fmt(airspeed)}, 0) m/s and v(air relative to ground) = (0, ${fmt(wind)}) m/s.`, principle: "Vector decomposition" },
					{ id: "add", title: "Add the velocities", explanation: "Ground velocity is the vector sum of the aircraft's air-relative velocity and the air's ground-relative velocity.", latex: "\\vec v_{g}=\\vec v_{a}+\\vec v_{w}" },
					{ id: "magnitude", title: "Compute the magnitude", explanation: `The components are perpendicular, so v = √(${fmt(airspeed)}² + ${fmt(wind)}²) = ${fmt(ground)} m/s.` }
				],
				finalAnswer: `${fmt(ground)} m/s`,
				misconceptions: [
					{ statement: "Ground speed is airspeed plus wind speed.", correction: "That is true only for a direct tailwind; a perpendicular wind forms the leg of a right triangle." },
					{ statement: "A crosswind does not change the speed relative to the ground.", correction: "A crosswind adds a velocity component, increasing the magnitude of the ground velocity." }
				],
				verification: `The square of the ground speed, ${fmt(ground * ground)}, equals ${fmt(airspeed * airspeed)} + ${fmt(wind * wind)}.`,
				difficulty: 0.45,
				parameters: { airspeed, wind, groundSpeed: ground },
				validation: ["vector-addition", "perpendicular-components"],
				tags: ["kinematics", "relative-velocity", "vectors", "multiple-choice"]
			});
		}
		if (variant === 2) {
			const boatSpeed = rng.pick([4, 5, 6]);
			const currentSpeed = rng.pick([3, 4, 5]);
			const groundSpeed = magnitude(addVectors(vector2(0, boatSpeed), vector2(currentSpeed, 0)));
			const correct = { content: `${fmt(groundSpeed)} m/s`, rationale: "The boat's northward velocity and the eastward current are perpendicular, so the ground speed is the vector sum's magnitude." };
			const choices = choiceSet(rng, correct, [
				{ content: `${fmt(boatSpeed + currentSpeed)} m/s`, rationale: "This adds the speeds as scalars; the directions are perpendicular." },
				{ content: `${fmt(Math.abs(boatSpeed - currentSpeed))} m/s`, rationale: "This subtracts the speeds even though they are perpendicular." },
				{ content: `${fmt(boatSpeed)} m/s`, rationale: "This ignores the current's contribution to the ground velocity." }
			]);
			return buildQuestion(context, relativeVelocityFamily, {
				suffix: "river-crossing",
				title: "Boat crossing a river",
				prompt: `A boat heads straight north across a river at ${fmt(boatSpeed)} m/s relative to the water. The current flows east at ${fmt(currentSpeed)} m/s. What is the boat's speed relative to the shore?`,
				format: "multiple-choice",
				choices: choices.choices,
				answer: { type: "choice", correctIds: choices.correctIds },
				hints: ["The boat's velocity relative to the water points north.", "The current adds an eastward component.", "Combine perpendicular components with the Pythagorean theorem."],
				steps: [
					{ id: "components", title: "Identify perpendicular components", explanation: `The boat's water-relative velocity is (0, ${fmt(boatSpeed)}) m/s and the current is (${fmt(currentSpeed)}, 0) m/s.`, principle: "Vector decomposition" },
					{ id: "sum", title: "Add the current to the boat velocity", explanation: "The shore frame sees the vector sum of the two velocities.", latex: "\\vec v_{shore}=\\vec v_{boat/water}+\\vec v_{water/shore}" },
					{ id: "magnitude", title: "Compute the shore speed", explanation: `v = √(${fmt(boatSpeed)}² + ${fmt(currentSpeed)}²) = ${fmt(groundSpeed)} m/s.` }
				],
				finalAnswer: `${fmt(groundSpeed)} m/s`,
				misconceptions: [
					{ statement: "The current increases the boat's northward speed.", correction: "The current is eastward and perpendicular to the boat's northward heading; it changes the direction and the total speed, not the northward component." },
					{ statement: "The crossing time depends on the current speed.", correction: "For a boat aimed straight across, the northward component is unchanged, so the crossing time is set by the northward speed and the river width." }
				],
				verification: `The ground velocity components are (${fmt(currentSpeed)}, ${fmt(boatSpeed)}) m/s, whose magnitude is ${fmt(groundSpeed)} m/s.`,
				difficulty: 0.4,
				parameters: { boatSpeed, currentSpeed, groundSpeed },
				validation: ["vector-addition", "perpendicular-components"],
				tags: ["kinematics", "relative-velocity", "river", "multiple-choice"]
			});
		}
		const eastSpeed = rng.int(20, 30);
		const westSpeed = rng.int(10, 18);
		const solution = relativeVelocity1D({ objectVelocity: eastSpeed, frameVelocity: -westSpeed });
		const result = requireValidSolution(solution, "relative-velocity");
		const correct = { content: `${fmt(result.relativeSpeed)} m/s east`, rationale: "Subtracting a westward velocity is equivalent to adding its magnitude, so the relative velocity is eastward and larger than either speed." };
		const choices = choiceSet(rng, correct, [
			{ content: `${fmt(Math.abs(eastSpeed - westSpeed))} m/s east`, rationale: "This subtracts the speeds as if both cars moved east, but they move in opposite directions." },
			{ content: `${fmt(result.relativeSpeed)} m/s west`, rationale: "This gets the magnitude right but reverses the direction of the relative velocity." },
			{ content: `${fmt(eastSpeed)} m/s east`, rationale: "This ignores the westbound car's motion." }
		]);
		return buildQuestion(context, relativeVelocityFamily, {
			suffix: "opposite-direction",
			title: "Relative velocity of opposing cars",
			prompt: `Car A travels east at ${fmt(eastSpeed)} m/s while car B travels west at ${fmt(westSpeed)} m/s. What is the velocity of car A relative to car B?`,
			format: "multiple-choice",
			choices: choices.choices,
			answer: { type: "choice", correctIds: choices.correctIds },
			hints: ["Assign east as positive: vB is negative.", "Subtract vB from vA, including the sign.", "Two cars approaching each other have a relative speed larger than either individual speed."],
			steps: [
				{ id: "signs", title: "Assign signs in the ground frame", explanation: `Take east as positive: vA = +${fmt(eastSpeed)} m/s and vB = -${fmt(westSpeed)} m/s.`, principle: "Sign convention" },
				{ id: "subtract", title: "Subtract the observer velocity", explanation: "Relative velocity is vA - vB, so subtracting a negative velocity adds its magnitude.", latex: "v_{A/B}=v_A-v_B" },
				{ id: "result", title: "Evaluate the difference", explanation: `${fmt(eastSpeed)} - (-${fmt(westSpeed)}) = ${fmt(result.relativeVelocity)} m/s, which points east.` }
			],
			finalAnswer: `${fmt(result.relativeSpeed)} m/s east`,
			misconceptions: [
				{ statement: "Opposite-direction speeds should be subtracted.", correction: "They add in relative terms because the velocities have opposite signs; subtraction of a negative is addition." },
				{ statement: "Relative speed is the same for both observers.", correction: "Relative speed is the same magnitude, but the direction reverses when the observer changes." }
			],
			verification: `The relative velocity is positive eastward and its magnitude ${fmt(result.relativeSpeed)} m/s equals ${fmt(eastSpeed)} + ${fmt(westSpeed)}.`,
			difficulty: 0.35,
			parameters: { eastSpeed, westSpeed, relative: result.relativeVelocity },
			validation: ["signed-velocities", "vector-subtraction"],
			tags: ["kinematics", "relative-velocity", "multiple-choice"]
		});
	}
};
export const kinematicsFamilies: readonly QuestionFamily[] = [constantAcceleration, projectile, relativeVelocityFamily];
