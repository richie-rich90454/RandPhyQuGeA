import { formatNumber } from "../../core/rational";
import { angularMomentumConservation, rollingFromHeight, rollingMotion, rotationalEquilibrium, torque } from "../../physics/rotation";
import type { InertiaShape } from "../../physics/rotation";
import type { GenerationContext, GeneratedQuestion, QuestionFamily } from "../types";
import { buildQuestion, requireValidSolution } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
const shapeLabel: Readonly<Record<InertiaShape, string>> = {
	point: "point mass",
	hoop: "thin hoop",
	disk: "solid disk",
	"solid-sphere": "solid sphere",
	"hollow-sphere": "hollow sphere",
	"rod-center": "rod about its center",
	"rod-end": "rod about one end"
};
const torqueEquilibrium: QuestionFamily = {
	id: "ap1.u5.torque-equilibrium",
	version: "1.0.0",
	title: "Torque and rotational equilibrium",
	description: "Balances torques on a seesaw and computes the torque of an angled force.",
	unitIds: ["ap1.u5"],
	topicIds: ["ap1.u5.t3", "ap1.u5.t5"],
	objectiveIds: ["ap1.u5.t3.o1", "ap1.u5.t3.o2", "ap1.u5.t5.o1", "ap1.u5.t5.o2"],
	conceptIds: ["concept.rotation.torque", "concept.rotation.equilibrium"],
	formats: ["numeric"],
	difficultyRange: [0.25, 0.85],
	modelKind: "rotating-rigid-body",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("torque-equilibrium");
		const variant = rng.int(0, 2);
		if (variant === 0) {
			const mass1 = rng.int(20, 40);
			const distance1 = rng.pick([1.5, 1.8, 2, 2.4, 2.8]);
			const mass2 = rng.int(25, 50);
			const distance2 = (mass1 * distance1) / mass2;
			const balance = requireValidSolution(rotationalEquilibrium({ torques: [mass1 * 9.8 * distance1, -mass2 * 9.8 * distance2] }), "seesaw-balance");
			if (!balance.balanced) throw new Error("Seesaw torque balance failed.");
			return buildQuestion(context, torqueEquilibrium, {
				suffix: "seesaw-distance",
				title: "Balancing a seesaw by distance",
				prompt: `A uniform plank is balanced on a pivot. A ${fmt(mass1)} kg child sits ${fmt(distance1)} m to the left of the pivot. A ${fmt(mass2)} kg child sits to the right. How far from the pivot must the second child sit for the plank to balance?`,
				format: "numeric",
				answer: { type: "numeric", value: distance2, unit: "m", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["The plank is in rotational equilibrium, so the net torque is zero.", "Each child's weight produces a torque equal to weight times lever arm.", "The lever arm is the horizontal distance from the pivot."],
				steps: [
					{ id: "torques", title: "Write the two torques", explanation: `The left child produces a clockwise torque of ${fmt(mass1 * 9.8 * distance1)} N·m; the right child must produce an equal counterclockwise torque.`, latex: "\\tau=mgd" },
					{ id: "balance", title: "Set the magnitudes equal", explanation: "For balance, the torque magnitudes are equal because the weights act on opposite sides of the pivot.", latex: "m_1gd_1=m_2gd_2" },
					{ id: "solve", title: "Solve for the distance", explanation: `d2 = m1d1/m2 = ${fmt(distance2)} m.` },
					{ id: "check", title: "Check the torque balance", explanation: `Both torques are ${fmt(Math.abs(mass1 * 9.8 * distance1))} N·m in magnitude.` }
				],
				finalAnswer: `${fmt(distance2)} m`,
				misconceptions: [
					{ statement: "Balance depends only on the masses being equal.", correction: "Balance depends on the product of mass and distance; a lighter child farther from the pivot can balance a heavier child closer in." },
					{ statement: "The normal force from the pivot produces a torque about the pivot.", correction: "A force acting at the pivot has zero lever arm about that pivot, so it produces no torque." }
				],
				verification: `The left torque ${fmt(mass1 * 9.8 * distance1)} N·m equals the right torque ${fmt(mass2 * 9.8 * distance2)} N·m.`,
				difficulty: 0.45,
				parameters: { mass1, distance1, mass2, distance2 },
				validation: ["torque-balance", "rotational-equilibrium"],
				tags: ["rotation", "torque", "equilibrium", "numeric"]
			});
		}
		if (variant === 1) {
			const mass1 = rng.int(20, 40);
			const distance1 = rng.pick([1.5, 2, 2.5]);
			const distance2 = rng.pick([2, 2.5, 3, 3.5]);
			const mass2 = (mass1 * distance1) / distance2;
			const balance = requireValidSolution(rotationalEquilibrium({ torques: [mass1 * 9.8 * distance1, -mass2 * 9.8 * distance2] }), "seesaw-mass");
			if (!balance.balanced) throw new Error("Seesaw mass balance failed.");
			return buildQuestion(context, torqueEquilibrium, {
				suffix: "seesaw-mass",
				title: "Balancing a seesaw by mass",
				prompt: `A uniform plank is balanced on a pivot. A ${fmt(mass1)} kg child sits ${fmt(distance1)} m to the left of the pivot. A second child sits ${fmt(distance2)} m to the right. What mass must the second child have for the plank to balance?`,
				format: "numeric",
				answer: { type: "numeric", value: mass2, unit: "kg", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Set the clockwise and counterclockwise torques equal.", "Cancel g from both sides.", "Solve for the unknown mass using m2 = m1d1/d2."],
				steps: [
					{ id: "balance", title: "Set the torque magnitudes equal", explanation: "Rotational equilibrium requires zero net torque about the pivot.", latex: "m_1gd_1=m_2gd_2" },
					{ id: "cancel", title: "Cancel the gravitational acceleration", explanation: "The factor g appears on both sides and divides out.", latex: "m_1d_1=m_2d_2" },
					{ id: "solve", title: "Evaluate the second mass", explanation: `m2 = (${fmt(mass1)})(${fmt(distance1)})/${fmt(distance2)} = ${fmt(mass2)} kg.` }
				],
				finalAnswer: `${fmt(mass2)} kg`,
				misconceptions: [
					{ statement: "The child farther from the pivot must be heavier.", correction: "A farther child needs less mass to produce the same torque, so the farther child can be lighter." },
					{ statement: "Angular acceleration must be zero for balance but angular velocity must also be zero.", correction: "Rotational equilibrium requires zero net torque; the plank may rotate at constant angular velocity, though a balanced seesaw is typically at rest." }
				],
				verification: `The two torques are both ${fmt(Math.abs(mass1 * 9.8 * distance1))} N·m, so the net torque is zero.`,
				difficulty: 0.5,
				parameters: { mass1, distance1, distance2, mass2 },
				validation: ["torque-balance", "rotational-equilibrium"],
				tags: ["rotation", "torque", "equilibrium", "numeric"]
			});
		}
		const force = rng.int(20, 90);
		const radius = rng.pick([0.25, 0.4, 0.5, 0.75, 1]);
		const angleDeg = rng.pick([30, 45, 60, 90]);
		const solution = torque({ force, radius, angleDeg });
		const result = requireValidSolution(solution, "torque");
		return buildQuestion(context, torqueEquilibrium, {
			suffix: "angled-force",
			title: "Torque from an angled force",
			prompt: `A force of ${fmt(force)} N is applied to a lever at a distance of ${fmt(radius)} m from the pivot. The force makes an angle of ${fmt(angleDeg)}° with the lever arm. What is the magnitude of the torque about the pivot?`,
			format: "numeric",
			answer: { type: "numeric", value: Math.abs(result.torque), unit: "N*m", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Only the component of force perpendicular to the lever arm produces torque.", "Use τ = rF sin θ.", "At 90° the force is perpendicular and the torque is maximum."],
			steps: [
				{ id: "lever", title: "Find the perpendicular force component", explanation: `F_perp = F sin θ = ${fmt(force)} sin ${fmt(angleDeg)}° = ${fmt(force * Math.sin((angleDeg * Math.PI) / 180))} N.`, latex: "F_{\\perp}=F\\sin\\theta" },
				{ id: "torque", title: "Multiply by the lever arm", explanation: `τ = rF sin θ = ${fmt(radius)} × ${fmt(force)} × sin ${fmt(angleDeg)}° = ${fmt(Math.abs(result.torque))} N·m.`, latex: "\\tau=rF\\sin\\theta" },
				{ id: "check", title: "Check the angle dependence", explanation: "The torque is largest at 90° and zero when the force is parallel to the lever arm." }
			],
			finalAnswer: `${fmt(Math.abs(result.torque))} N*m`,
			misconceptions: [
				{ statement: "Torque is force times distance regardless of angle.", correction: "Only the perpendicular component contributes; the general expression includes sin θ." },
				{ statement: "A force directed along the lever arm produces maximum torque.", correction: "A force along the lever arm has zero perpendicular component and produces no torque." }
			],
			verification: `The perpendicular force component ${fmt(force * Math.sin((angleDeg * Math.PI) / 180))} N times the lever arm ${fmt(radius)} m gives ${fmt(Math.abs(result.torque))} N·m.`,
			difficulty: 0.35,
			parameters: { force, radius, angleDeg, torque: Math.abs(result.torque) },
			validation: ["torque-definition", "lever-arm"],
			tags: ["rotation", "torque", "numeric"]
		});
	}
};
const rollingEnergy: QuestionFamily = {
	id: "ap1.u5.rolling-energy",
	version: "1.0.0",
	title: "Rolling without slipping",
	description: "Connects linear and angular motion and accounts for both translational and rotational kinetic energy.",
	unitIds: ["ap1.u5", "ap1.u6"],
	topicIds: ["ap1.u5.t2", "ap1.u6.t1"],
	objectiveIds: ["ap1.u5.t2.o1", "ap1.u5.t2.o2", "ap1.u6.t1.o1"],
	conceptIds: ["concept.rotation.rolling", "concept.rotation.rolling-kinetic-energy"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "rolling-body",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("rolling-energy");
		const shape = rng.pick<InertiaShape>(["disk", "solid-sphere", "hoop"]);
		const mass = rng.int(1, 5);
		const radius = rng.pick([0.2, 0.3, 0.4, 0.5]);
		const variant = rng.int(0, 2);
		if (variant === 0) {
			const speed = rng.int(2, 8);
			const solution = rollingMotion({ radius, mass, shape, speed });
			const result = requireValidSolution(solution, "rolling-motion");
			return buildQuestion(context, rollingEnergy, {
				suffix: "total-ke",
				title: "Total kinetic energy of a rolling body",
				prompt: `A ${fmt(mass)} kg ${shapeLabel[shape]} of radius ${fmt(radius)} m rolls without slipping at a center-of-mass speed of ${fmt(speed)} m/s. What is its total kinetic energy?`,
				format: "numeric",
				answer: { type: "numeric", value: result.totalKineticEnergy, unit: "J", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Rolling without slipping means v = ωr.", "The total kinetic energy is translational plus rotational.", "Use the standard moment of inertia for the given shape."],
				steps: [
					{ id: "inertia", title: "Determine the moment of inertia", explanation: `For a ${shapeLabel[shape]}, I = ${fmt(result.momentOfInertia)} kg·m².`, latex: "I_{\\text{shape}}" },
					{ id: "omega", title: "Relate angular and linear speed", explanation: `ω = v/r = ${fmt(result.angularSpeed)} rad/s.`, latex: "\\omega=\\frac{v}{r}" },
					{ id: "energy", title: "Add translational and rotational energy", explanation: `K = ½mv² + ½Iω² = ${fmt(result.totalKineticEnergy)} J.`, latex: "K=\\tfrac{1}{2}mv^2+\\tfrac{1}{2}I\\omega^2" },
					{ id: "check", title: "Check the rotational share", explanation: `The rotational part is ${fmt((100 * result.rotationalKineticEnergy) / result.totalKineticEnergy)}% of the total, consistent with the shape factor.` }
				],
				finalAnswer: `${fmt(result.totalKineticEnergy)} J`,
				misconceptions: [
					{ statement: "A rolling object's kinetic energy is just ½mv².", correction: "The object also rotates, so the rotational term ½Iω² must be included." },
					{ statement: "All shapes have the same rotational kinetic energy at a given speed.", correction: "The moment of inertia differs by shape, so the rotational share differs." }
				],
				verification: `The translational part is ${fmt(result.translationalKineticEnergy)} J and the rotational part is ${fmt(result.rotationalKineticEnergy)} J, summing to ${fmt(result.totalKineticEnergy)} J.`,
				difficulty: 0.5,
				parameters: { shape, mass, radius, speed, totalKE: result.totalKineticEnergy },
				validation: ["rolling-constraint", "moment-of-inertia", "energy-sum"],
				tags: ["rotation", "rolling", "energy", "numeric"]
			});
		}
		if (variant === 1) {
			const height = rng.pick([1, 2, 3, 4, 5]);
			const solution = rollingFromHeight({ shape, height, radius, mass });
			const result = requireValidSolution(solution, "rolling-from-height");
			return buildQuestion(context, rollingEnergy, {
				suffix: "speed-from-height",
				title: "Speed after rolling down an incline",
				prompt: `A ${fmt(mass)} kg ${shapeLabel[shape]} of radius ${fmt(radius)} m starts from rest and rolls without slipping down a ${fmt(height)} m high incline. What is its center-of-mass speed at the bottom?`,
				format: "numeric",
				answer: { type: "numeric", value: result.speed, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Mechanical energy is conserved because static friction does no work.", "The lost gravitational potential energy becomes translational plus rotational kinetic energy.", "Use I = c m r² and v = ωr to express the rotational term in terms of v."],
				steps: [
					{ id: "energy", title: "Set up energy conservation", explanation: "The initial gravitational potential energy equals the final total kinetic energy.", latex: "mgh=\\tfrac{1}{2}mv^2+\\tfrac{1}{2}I\\omega^2" },
					{ id: "substitute", title: "Use the rolling constraint and shape factor", explanation: `For this shape, I = ${fmt(result.inertiaRatio)}mr², so the energy equation becomes mgh = ½mv²(1 + ${fmt(result.inertiaRatio)}).`, latex: "mgh=\\tfrac{1}{2}mv^2(1+c)" },
					{ id: "solve", title: "Solve for the speed", explanation: `v = √(2gh/(1+c)) = ${fmt(result.speed)} m/s.` }
				],
				finalAnswer: `${fmt(result.speed)} m/s`,
				misconceptions: [
					{ statement: "The rolling speed is √(2gh) for every shape.", correction: "That is the point-mass result; rotational energy reduces the translational speed, with the shape factor setting how much." },
					{ statement: "A larger mass rolls faster because it has more energy.", correction: "Mass cancels from the energy equation, so the speed is independent of mass for a given shape and height." }
				],
				verification: `The final translational plus rotational energy equals mgh = ${fmt(result.totalKineticEnergy)} J.`,
				difficulty: 0.7,
				parameters: { shape, mass, radius, height, speed: result.speed },
				validation: ["rolling-constraint", "energy-conservation", "positive-speed"],
				tags: ["rotation", "rolling", "energy", "numeric"]
			});
		}
		const speed = rng.int(2, 9);
		const solution = rollingMotion({ radius, mass, shape, speed });
		const result = requireValidSolution(solution, "rolling-omega");
		return buildQuestion(context, rollingEnergy, {
			suffix: "angular-speed",
			title: "Angular speed of a rolling body",
			prompt: `A ${shapeLabel[shape]} of radius ${fmt(radius)} m rolls without slipping with a center-of-mass speed of ${fmt(speed)} m/s. What is its angular speed?`,
			format: "numeric",
			answer: { type: "numeric", value: result.angularSpeed, unit: "rad/s", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Rolling without slipping means the contact point is instantaneously at rest.", "The center-of-mass speed equals ωr.", "Solve ω = v/r."],
			steps: [
				{ id: "constraint", title: "Use the rolling constraint", explanation: "For rolling without slipping, the center-of-mass speed and angular speed are related by v = ωr.", latex: "v=\\omega r" },
				{ id: "solve", title: "Solve for angular speed", explanation: `ω = v/r = ${fmt(speed)}/${fmt(radius)} = ${fmt(result.angularSpeed)} rad/s.` },
				{ id: "check", title: "Check the units", explanation: "m/s divided by m gives s⁻¹, which is rad/s for angular speed." }
			],
			finalAnswer: `${fmt(result.angularSpeed)} rad/s`,
			misconceptions: [
				{ statement: "Angular speed is measured in m/s.", correction: "Angular speed is measured in rad/s; the linear speed of the center of mass is v = ωr." },
				{ statement: "The radius does not affect the angular speed for a given linear speed.", correction: "For fixed v, a larger radius means a smaller angular speed because ω = v/r." }
			],
			verification: `Multiplying ${fmt(result.angularSpeed)} rad/s by ${fmt(radius)} m gives ${fmt(speed)} m/s.`,
			difficulty: 0.3,
			parameters: { shape, radius, mass, speed, angularSpeed: result.angularSpeed },
			validation: ["rolling-constraint", "unit-consistency"],
			tags: ["rotation", "rolling", "angular-speed", "numeric"]
		});
	}
};
const angularMomentumFamily: QuestionFamily = {
	id: "ap1.u6.angular-momentum",
	version: "1.0.0",
	title: "Angular momentum conservation",
	description: "Applies L = Iω and conservation of angular momentum when the moment of inertia changes.",
	unitIds: ["ap1.u6"],
	topicIds: ["ap1.u6.t3"],
	objectiveIds: ["ap1.u6.t3.o1", "ap1.u6.t3.o2"],
	conceptIds: ["concept.rotation.angular-momentum", "concept.rotation.conservation-angular-momentum"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "rotating-rigid-body",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("angular-momentum");
		const initialInertia = rng.pick([3, 4, 5, 6, 8]);
		const initialOmega = rng.pick([2, 3, 4, 5]);
		const finalInertia = rng.pick([1, 1.5, 2, 2.5]);
		const variant = rng.int(0, 2);
		const solution = angularMomentumConservation({ initialInertia, initialAngularVelocity: initialOmega, finalInertia });
		const result = requireValidSolution(solution, "angular-momentum");
		if (variant === 0) {
			return buildQuestion(context, angularMomentumFamily, {
				suffix: "final-omega",
				title: "Angular speed after changing the moment of inertia",
				prompt: `A spinning skater has a moment of inertia of ${fmt(initialInertia)} kg·m² and an angular speed of ${fmt(initialOmega)} rad/s. She pulls her arms in, reducing her moment of inertia to ${fmt(finalInertia)} kg·m². What is her new angular speed?`,
				format: "numeric",
				answer: { type: "numeric", value: result.finalAngularVelocity, unit: "rad/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["No external torque acts about the vertical axis, so angular momentum is conserved.", "Use Iiωi = Ifωf.", "Reducing the moment of inertia increases the angular speed."],
				steps: [
					{ id: "momentum", title: "Write angular momentum conservation", explanation: "The net external torque about the spin axis is negligible, so L is constant.", latex: "I_i\\omega_i=I_f\\omega_f" },
					{ id: "solve", title: "Solve for the final angular speed", explanation: `ωf = Iiωi/If = ${fmt(result.finalAngularVelocity)} rad/s.`, latex: "\\omega_f=\\frac{I_i\\omega_i}{I_f}" },
					{ id: "energy", title: "Note the energy change", explanation: `The rotational kinetic energy changes from ${fmt(result.initialKineticEnergy)} J to ${fmt(result.finalKineticEnergy)} J; the skater does internal work pulling her arms in.` }
				],
				finalAnswer: `${fmt(result.finalAngularVelocity)} rad/s`,
				misconceptions: [
					{ statement: "Angular speed is conserved because angular momentum is conserved.", correction: "Angular momentum is conserved, but angular speed changes inversely with the moment of inertia." },
					{ statement: "Kinetic energy is conserved during the arm pull.", correction: "Internal work changes the rotational kinetic energy even though the external torque is negligible." }
				],
				verification: `Iiωi = ${fmt(initialInertia * initialOmega)} kg·m²/s and Ifωf = ${fmt(finalInertia * result.finalAngularVelocity)} kg·m²/s, which agree.`,
				difficulty: 0.5,
				parameters: { initialInertia, initialOmega, finalInertia, finalOmega: result.finalAngularVelocity },
				validation: ["angular-momentum-conservation", "positive-omega"],
				tags: ["rotation", "angular-momentum", "numeric"]
			});
		}
		if (variant === 1) {
			const initialSpeed = rng.int(1, 4);
			const momentum = initialInertia * initialSpeed;
			return buildQuestion(context, angularMomentumFamily, {
				suffix: "angular-momentum-value",
				title: "Angular momentum of a spinning body",
				prompt: `A rigid body with a moment of inertia of ${fmt(initialInertia)} kg·m² rotates at ${fmt(initialOmega)} rad/s about a fixed axis. What is its angular momentum about that axis?`,
				format: "numeric",
				answer: { type: "numeric", value: momentum, unit: "kg*m^2/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Angular momentum for a rigid body about a fixed axis is L = Iω.", "Use the given moment of inertia and angular speed.", "The direction follows the right-hand rule along the axis."],
				steps: [
					{ id: "definition", title: "Use the angular-momentum definition", explanation: "For rotation about a fixed axis, angular momentum is the product of moment of inertia and angular speed.", latex: "L=I\\omega" },
					{ id: "substitute", title: "Substitute the values", explanation: `L = ${fmt(initialInertia)} × ${fmt(initialOmega)} = ${fmt(momentum)} kg·m²/s.` },
					{ id: "units", title: "Check the units", explanation: "kg·m²/s is equivalent to kg·m²·s⁻¹, the SI unit of angular momentum." }
				],
				finalAnswer: `${fmt(momentum)} kg*m^2/s`,
				misconceptions: [
					{ statement: "Angular momentum is the same as linear momentum.", correction: "Linear momentum is mv; angular momentum about an axis is Iω, with different units and rotational dependence." },
					{ statement: "Angular momentum depends only on angular speed.", correction: "It also depends on the moment of inertia, which encodes the mass distribution about the axis." }
				],
				verification: `Dividing ${fmt(momentum)} kg·m²/s by ${fmt(initialInertia)} kg·m² recovers ${fmt(initialOmega)} rad/s.`,
				difficulty: 0.35,
				parameters: { initialInertia, initialOmega, angularMomentum: momentum, initialSpeed },
				validation: ["angular-momentum-definition", "unit-consistency"],
				tags: ["rotation", "angular-momentum", "numeric"]
			});
		}
		return buildQuestion(context, angularMomentumFamily, {
			suffix: "energy-change",
			title: "Rotational energy change during a spin-up",
			prompt: `A rigid body with moment of inertia ${fmt(initialInertia)} kg·m² spins at ${fmt(initialOmega)} rad/s. Internal forces reduce its moment of inertia to ${fmt(finalInertia)} kg·m² with no external torque. What is the change in its rotational kinetic energy?`,
			format: "numeric",
			answer: { type: "numeric", value: result.energyChange, unit: "J", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Find the final angular speed from angular momentum conservation.", "Compute ½Iω² before and after.", "The change is final minus initial; it can be positive because internal work is done."],
			steps: [
				{ id: "omega", title: "Find the final angular speed", explanation: `Conservation of angular momentum gives ωf = Iiωi/If = ${fmt(result.finalAngularVelocity)} rad/s.`, latex: "I_i\\omega_i=I_f\\omega_f" },
				{ id: "energies", title: "Compute the rotational kinetic energies", explanation: `Ki = ${fmt(result.initialKineticEnergy)} J and Kf = ${fmt(result.finalKineticEnergy)} J.`, latex: "K=\\tfrac{1}{2}I\\omega^2" },
				{ id: "change", title: "Subtract", explanation: `ΔK = Kf - Ki = ${fmt(result.energyChange)} J.` }
			],
			finalAnswer: `${fmt(result.energyChange)} J`,
			misconceptions: [
				{ statement: "The kinetic energy must decrease because angular momentum is conserved.", correction: "With reduced inertia, the angular speed rises enough that the rotational kinetic energy can increase; internal work supplies the difference." },
				{ statement: "The final angular speed is the same because no external torque acts.", correction: "No external torque means L is constant, not ω; the changing moment of inertia changes the angular speed." }
			],
			verification: `The angular momentum is ${fmt(result.angularMomentum)} kg·m²/s before and after, while the kinetic energy changes by ${fmt(result.energyChange)} J.`,
			difficulty: 0.75,
			parameters: { initialInertia, initialOmega, finalInertia, finalOmega: result.finalAngularVelocity, energyChange: result.energyChange },
			validation: ["angular-momentum-conservation", "energy-accounting"],
			tags: ["rotation", "angular-momentum", "energy", "numeric"]
		});
	}
};
export const rotationFamilies: readonly QuestionFamily[] = [torqueEquilibrium, rollingEnergy, angularMomentumFamily];
