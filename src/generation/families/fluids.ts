import { formatNumber } from "../../core/rational";
import { bernoulli, buoyancy, continuity, flowRate, pressureAtDepth, torricelliEfflux } from "../../physics/fluids";
import type { GenerationContext, GeneratedQuestion, QuestionFamily } from "../types";
import { buildQuestion, requireValidSolution } from "../validate";
function fmt(value: number, sigFigs = 3): string {
	return formatNumber(value, sigFigs);
}
const pressureDepth: QuestionFamily = {
	id: "ap1.u8.pressure-depth",
	version: "1.0.0",
	title: "Pressure in a static fluid",
	description: "Computes absolute pressure, gauge pressure, and pressure force at a depth in an incompressible fluid.",
	unitIds: ["ap1.u8"],
	topicIds: ["ap1.u8.t2", "ap1.u8.t1"],
	objectiveIds: ["ap1.u8.t2.o1", "ap1.u8.t2.o2", "ap1.u8.t1.o1", "ap1.u8.t1.o2"],
	conceptIds: ["concept.fluids.pressure", "concept.fluids.hydrostatic-pressure"],
	formats: ["numeric"],
	difficultyRange: [0.2, 0.8],
	modelKind: "fluid-static",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("pressure-depth");
		const fluidDensity = rng.pick([1000, 1025, 1030]);
		const depth = rng.int(5, 30);
		const variant = rng.int(0, 2);
		const solution = pressureAtDepth({ fluidDensity, depth });
		const result = requireValidSolution(solution, "pressure-depth");
		const fluid = fluidDensity === 1000 ? "fresh water" : "seawater";
		if (variant === 0) {
			return buildQuestion(context, pressureDepth, {
				suffix: "absolute",
				title: "Absolute pressure at depth",
				prompt: `What is the absolute pressure at a depth of ${fmt(depth)} m in ${fluid} of density ${fmt(fluidDensity, 4)} kg/m³? The atmospheric pressure at the surface is 101,325 Pa. Take g = 9.8 m/s².`,
				format: "numeric",
				answer: { type: "numeric", value: result.pressure, unit: "Pa", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Absolute pressure includes both the surface pressure and the pressure from the fluid above.", "The pressure increase with depth is ρgh.", "Add the atmospheric pressure to the gauge pressure."],
				steps: [
					{ id: "gauge", title: "Compute the gauge pressure", explanation: `ρgh = (${fmt(fluidDensity, 4)})(${fmt(9.8)})(${fmt(depth)}) = ${fmt(result.gaugePressure)} Pa.`, latex: "P_{gauge}=\\rho gh" },
					{ id: "absolute", title: "Add the surface pressure", explanation: `P = P_atm + ρgh = 101,325 + ${fmt(result.gaugePressure)} = ${fmt(result.pressure)} Pa.`, latex: "P=P_0+\\rho gh" },
					{ id: "check", title: "Check the magnitude", explanation: "The absolute pressure is greater than atmospheric pressure and increases with depth." }
				],
				finalAnswer: `${fmt(result.pressure)} Pa`,
				misconceptions: [
					{ statement: "Gauge pressure and absolute pressure are the same.", correction: "Gauge pressure is measured relative to atmospheric pressure; absolute pressure includes atmospheric pressure." },
					{ statement: "Pressure depends on the total volume of fluid.", correction: "Hydrostatic pressure depends on depth and density, not on the horizontal extent or total volume." }
				],
				verification: `The gauge pressure ${fmt(result.gaugePressure)} Pa plus 101,325 Pa equals the absolute pressure ${fmt(result.pressure)} Pa.`,
				difficulty: 0.35,
				parameters: { fluidDensity, depth, pressure: result.pressure },
				validation: ["hydrostatic-pressure", "absolute-pressure"],
				tags: ["fluids", "pressure", "numeric"],
				diagram: { kind: "fluid-column", caption: "Pressure at depth in a static fluid", depth, density: fluidDensity }
			});
		}
		if (variant === 1) {
			return buildQuestion(context, pressureDepth, {
				suffix: "gauge",
				title: "Gauge pressure at depth",
				prompt: `What is the gauge pressure at a depth of ${fmt(depth)} m in ${fluid} of density ${fmt(fluidDensity, 4)} kg/m³? Take g = 9.8 m/s².`,
				format: "numeric",
				answer: { type: "numeric", value: result.gaugePressure, unit: "Pa", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Gauge pressure is the pressure above atmospheric pressure.", "Only the fluid column contributes to gauge pressure.", "Use P_gauge = ρgh."],
				steps: [
					{ id: "definition", title: "Use the gauge-pressure definition", explanation: "Gauge pressure measures the difference from atmospheric pressure, so the surface term cancels.", latex: "P_{gauge}=P-P_0" },
					{ id: "hydrostatic", title: "Compute the fluid contribution", explanation: `P_gauge = ρgh = ${fmt(result.gaugePressure)} Pa.`, latex: "P_{gauge}=\\rho gh" },
					{ id: "check", title: "Check the sign", explanation: "At a depth below the surface, gauge pressure is positive." }
				],
				finalAnswer: `${fmt(result.gaugePressure)} Pa`,
				misconceptions: [
					{ statement: "Gauge pressure equals absolute pressure.", correction: "Gauge pressure is absolute pressure minus atmospheric pressure; at the surface, gauge pressure is zero." },
					{ statement: "A deeper point has a smaller gauge pressure.", correction: "Gauge pressure increases linearly with depth according to ρgh." }
				],
				verification: `Adding atmospheric pressure 101,325 Pa gives the absolute pressure ${fmt(result.pressure)} Pa.`,
				difficulty: 0.3,
				parameters: { fluidDensity, depth, gaugePressure: result.gaugePressure },
				validation: ["hydrostatic-pressure", "gauge-pressure"],
				tags: ["fluids", "pressure", "numeric"]
			});
		}
		const area = rng.pick([0.5, 0.8, 1, 1.5, 2]);
		const force = result.gaugePressure * area;
		return buildQuestion(context, pressureDepth, {
			suffix: "pressure-force",
			title: "Force from hydrostatic pressure",
			prompt: `A horizontal window of area ${fmt(area)} m² is at a depth of ${fmt(depth)} m in ${fluid} of density ${fmt(fluidDensity, 4)} kg/m³. What is the net force on the window due to the water, using gauge pressure? Take g = 9.8 m/s².`,
			format: "numeric",
			answer: { type: "numeric", value: force, unit: "N", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["The water exerts a force equal to pressure times area.", "Use the gauge pressure at the window's depth.", "F = ρghA for a horizontal area."],
			steps: [
				{ id: "pressure", title: "Compute the gauge pressure at the window", explanation: `P_gauge = ρgh = ${fmt(result.gaugePressure)} Pa.`, latex: "P=\\rho gh" },
				{ id: "force", title: "Multiply by the area", explanation: `F = PA = ${fmt(result.gaugePressure)} × ${fmt(area)} = ${fmt(force)} N.`, latex: "F=PA" },
				{ id: "check", title: "Check the direction and size", explanation: "The water pushes inward on the window; the force is proportional to depth and area." }
			],
			finalAnswer: `${fmt(force)} N`,
			misconceptions: [
				{ statement: "Pressure force is independent of area.", correction: "Force is pressure times area; a larger window experiences a larger force at the same depth." },
				{ statement: "Use absolute pressure when the air on the other side is also at atmospheric pressure.", correction: "When atmospheric pressure acts on both sides, it cancels and the net force is due to gauge pressure." }
			],
			verification: `Dividing ${fmt(force)} N by ${fmt(area)} m² recovers the gauge pressure ${fmt(result.gaugePressure)} Pa.`,
			difficulty: 0.5,
			parameters: { fluidDensity, depth, area, force },
			validation: ["pressure-force", "gauge-pressure"],
			tags: ["fluids", "pressure", "force", "numeric"]
		});
	}
};
const buoyancyFamily: QuestionFamily = {
	id: "ap1.u8.buoyancy",
	version: "1.0.0",
	title: "Buoyancy and floating",
	description: "Applies Archimedes' principle to floating fractions, buoyant forces, and apparent weight.",
	unitIds: ["ap1.u8"],
	topicIds: ["ap1.u8.t3", "ap1.u8.t1"],
	objectiveIds: ["ap1.u8.t3.o1", "ap1.u8.t3.o2", "ap1.u8.t1.o1"],
	conceptIds: ["concept.fluids.buoyancy", "concept.fluids.archimedes"],
	formats: ["numeric"],
	difficultyRange: [0.25, 0.85],
	modelKind: "fluid-static",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("buoyancy");
		const fluidDensity = rng.pick([1000, 1025]);
		const variant = rng.int(0, 2);
		if (variant === 0) {
			const objectDensity = rng.pick([600, 700, 750, 800, 900]);
			const objectVolume = rng.pick([0.02, 0.03, 0.04, 0.05]);
			const objectMass = objectDensity * objectVolume;
			const solution = buoyancy({ objectMass, objectVolume, fluidDensity });
			const result = requireValidSolution(solution, "buoyancy-float");
			return buildQuestion(context, buoyancyFamily, {
				suffix: "submerged-volume",
				title: "Submerged volume of a floating block",
				prompt: `A block of density ${fmt(objectDensity)} kg/m³ and volume ${fmt(objectVolume)} m³ floats in a fluid of density ${fmt(fluidDensity, 4)} kg/m³. What volume of the block is submerged?`,
				format: "numeric",
				answer: { type: "numeric", value: result.submergedVolume, unit: "m^3", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["A floating object displaces a volume of fluid whose weight equals the object's weight.", "Set ρ_object V g equal to ρ_fluid V_submerged g.", "The fraction submerged is the density ratio."],
				steps: [
					{ id: "balance", title: "Balance weight and buoyant force", explanation: "For a floating object, the buoyant force equals its weight.", latex: "\\rho_f V_{sub}g=\\rho_o V g" },
					{ id: "ratio", title: "Solve for the submerged fraction", explanation: `V_sub/V = ρ_o/ρ_f = ${fmt(objectDensity)}/${fmt(fluidDensity, 4)} = ${fmt(result.fractionSubmerged)}.`, latex: "\\frac{V_{sub}}{V}=\\frac{\\rho_o}{\\rho_f}" },
					{ id: "check", title: "Check the range", explanation: "The fraction lies between 0 and 1 because the object is less dense than the fluid." }
				],
				finalAnswer: `${fmt(result.submergedVolume)} m^3`,
				misconceptions: [
					{ statement: "The submerged volume depends only on the object's mass.", correction: "The submerged volume is set by the weight balance and the fluid density; for a uniform object it equals the density ratio times the full volume." },
					{ statement: "A floating object is entirely above the surface.", correction: "A floating object displaces enough fluid to support its weight, so part of its volume is submerged." }
				],
				verification: `The submerged volume ${fmt(result.submergedVolume)} m³ displaces a fluid weight equal to the block's weight ${fmt(result.weight)} N.`,
				difficulty: 0.4,
				parameters: { objectDensity, objectVolume, fluidDensity, fractionSubmerged: result.fractionSubmerged },
				validation: ["archimedes-principle", "floating-equilibrium"],
				tags: ["fluids", "buoyancy", "floating", "numeric"]
			});
		}
		if (variant === 1) {
			const objectMass = rng.int(5, 20);
			const objectVolume = rng.pick([0.002, 0.003, 0.004, 0.005]);
			const solution = buoyancy({ objectMass, objectVolume, fluidDensity });
			const result = requireValidSolution(solution, "buoyancy-force");
			const buoyantForce = fluidDensity * objectVolume * 9.8;
			const tendency = result.state === "sinking" ? "would sink if released" : result.state === "floating" ? "would rise to the surface if released" : "would remain suspended if released";
			return buildQuestion(context, buoyancyFamily, {
				suffix: "buoyant-force",
				title: "Buoyant force on a submerged object",
				prompt: `A ${fmt(objectMass)} kg object of volume ${fmt(objectVolume)} m³ is held fully submerged in a fluid of density ${fmt(fluidDensity, 4)} kg/m³. What is the buoyant force on the object? Take g = 9.8 m/s².`,
				format: "numeric",
				answer: { type: "numeric", value: buoyantForce, unit: "N", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Archimedes' principle says the buoyant force equals the weight of the displaced fluid.", "The displaced volume equals the object's full volume when fully submerged.", "Use Fb = ρ_fluid V g."],
				steps: [
					{ id: "displaced", title: "Identify the displaced volume", explanation: `Held fully submerged, the object displaces its full volume, ${fmt(objectVolume)} m³.` },
					{ id: "buoyancy", title: "Apply Archimedes' principle", explanation: `Fb = ρ_f V g = ${fmt(fluidDensity, 4)} × ${fmt(objectVolume)} × 9.8 = ${fmt(buoyantForce)} N.`, latex: "F_b=\\rho_f V g" },
					{ id: "compare", title: "Compare with the object's weight", explanation: `The object's weight is ${fmt(result.weight)} N, so the object ${tendency}.` }
				],
				finalAnswer: `${fmt(buoyantForce)} N`,
				misconceptions: [
					{ statement: "The buoyant force equals the object's weight.", correction: "Only for a floating object in equilibrium. A fully submerged object's buoyant force equals the weight of the displaced fluid, which may differ from its own weight." },
					{ statement: "Buoyant force depends on the object's density.", correction: "The buoyant force depends on the fluid density and displaced volume; the object's density determines whether it floats." }
				],
				verification: `The displaced fluid mass is ${fmt(fluidDensity * objectVolume)} kg, whose weight is ${fmt(buoyantForce)} N.`,
				difficulty: 0.45,
				parameters: { objectMass, objectVolume, fluidDensity, buoyantForce },
				validation: ["archimedes-principle", "submerged-volume"],
				tags: ["fluids", "buoyancy", "numeric"]
			});
		}
		const objectMass = rng.int(6, 15);
		const objectVolume = rng.pick([0.001, 0.0015, 0.002, 0.0025]);
		const solution = buoyancy({ objectMass, objectVolume, fluidDensity });
		const result = requireValidSolution(solution, "buoyancy-apparent");
		const apparentWeight = result.weight - result.buoyantForce;
		return buildQuestion(context, buoyancyFamily, {
			suffix: "apparent-weight",
			title: "Apparent weight of a submerged object",
			prompt: `A ${fmt(objectMass)} kg object of volume ${fmt(objectVolume)} m³ is fully submerged in a fluid of density ${fmt(fluidDensity, 4)} kg/m³ and suspended from a string. What is the tension in the string? Take g = 9.8 m/s².`,
			format: "numeric",
			answer: { type: "numeric", value: apparentWeight, unit: "N", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Draw a free-body diagram: tension up, buoyant force up, weight down.", "The object is in equilibrium while suspended.", "T = mg - Fb."],
			steps: [
				{ id: "forces", title: "List the vertical forces", explanation: "Tension and buoyancy act upward; the object's weight acts downward.", principle: "Free-body diagram" },
				{ id: "equilibrium", title: "Set the net force to zero", explanation: "For a suspended, stationary object, T + Fb - mg = 0, so T = mg - Fb.", latex: "T=mg-F_b" },
				{ id: "values", title: "Substitute the values", explanation: `T = ${fmt(result.weight)} - ${fmt(result.buoyantForce)} = ${fmt(apparentWeight)} N.` },
				{ id: "check", title: "Check the sign", explanation: "A positive tension means the object is denser than the fluid and would sink without the string." }
			],
			finalAnswer: `${fmt(apparentWeight)} N`,
			misconceptions: [
				{ statement: "The tension equals the object's full weight.", correction: "The buoyant force supports part of the weight, so the string tension is less than mg." },
				{ statement: "The buoyant force points downward.", correction: "The buoyant force always points upward, opposite gravity, because pressure increases with depth." }
			],
			verification: `The upward forces ${fmt(result.buoyantForce)} N + ${fmt(apparentWeight)} N equal the downward weight ${fmt(result.weight)} N.`,
			difficulty: 0.6,
			parameters: { objectMass, objectVolume, fluidDensity, tension: apparentWeight },
			validation: ["archimedes-principle", "force-equilibrium"],
			tags: ["fluids", "buoyancy", "apparent-weight", "numeric"]
		});
	}
};
const bernoulliContinuity: QuestionFamily = {
	id: "ap1.u8.bernoulli-continuity",
	version: "1.0.0",
	title: "Fluid flow: continuity and Bernoulli",
	description: "Applies continuity, Bernoulli's equation, Torricelli's law, and volume flow rate under stated assumptions.",
	unitIds: ["ap1.u8"],
	topicIds: ["ap1.u8.t4", "ap1.u8.t3"],
	objectiveIds: ["ap1.u8.t4.o1", "ap1.u8.t4.o2", "ap1.u8.t3.o1"],
	conceptIds: ["concept.fluids.continuity", "concept.fluids.bernoulli"],
	formats: ["numeric"],
	difficultyRange: [0.3, 0.9],
	modelKind: "fluid-flow",
	generate(context: GenerationContext): GeneratedQuestion {
		const rng = context.rng.fork("bernoulli-continuity");
		const variant = rng.int(0, 3);
		if (variant === 0) {
			const area1 = rng.pick([0.02, 0.03, 0.04, 0.05]);
			const area2 = rng.pick([0.008, 0.01, 0.012, 0.015]);
			const velocity1 = rng.int(1, 4);
			const solution = continuity({ area1, velocity1, area2 });
			const result = requireValidSolution(solution, "continuity");
			return buildQuestion(context, bernoulliContinuity, {
				suffix: "continuity",
				title: "Continuity in a narrowing pipe",
				prompt: `An incompressible fluid flows steadily through a full pipe that narrows from an area of ${fmt(area1)} m² to ${fmt(area2)} m². The speed in the wider section is ${fmt(velocity1)} m/s. What is the speed in the narrower section?`,
				format: "numeric",
				answer: { type: "numeric", value: result.velocity2, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["The volume flow rate is constant for an incompressible fluid.", "Use A1v1 = A2v2.", "A smaller cross-sectional area means a larger speed."],
				steps: [
					{ id: "continuity", title: "Apply the continuity equation", explanation: "Incompressible flow through a full pipe conserves volume flow rate.", latex: "A_1v_1=A_2v_2" },
					{ id: "solve", title: "Solve for the narrow-section speed", explanation: `v2 = A1v1/A2 = ${fmt(result.velocity2)} m/s.`, latex: "v_2=\\frac{A_1v_1}{A_2}" },
					{ id: "check", title: "Check the direction of the change", explanation: "The narrower section has the larger speed, consistent with the smaller area." }
				],
				finalAnswer: `${fmt(result.velocity2)} m/s`,
				misconceptions: [
					{ statement: "The speed decreases when the pipe narrows.", correction: "The same volume must pass through a smaller area in the same time, so the speed increases." },
					{ statement: "The volume flow rate changes along the pipe.", correction: "For an incompressible fluid in a full pipe with no leaks, the volume flow rate is constant." }
				],
				verification: `A1v1 = ${fmt(result.flowRate)} m³/s and A2v2 = ${fmt(result.flowRate)} m³/s, so the flow rate is conserved.`,
				difficulty: 0.4,
				parameters: { area1, area2, velocity1, velocity2: result.velocity2 },
				validation: ["continuity", "incompressible"],
				tags: ["fluids", "continuity", "flow", "numeric"]
			});
		}
		if (variant === 1) {
			const fluidDensity = 1000;
			const pressure1 = rng.pick([180000, 200000, 220000, 240000]);
			const velocity1 = rng.pick([1, 1.5, 2]);
			const velocity2 = rng.pick([4, 5, 6]);
			const height1 = 0;
			const height2 = rng.pick([2, 3, 4, 5]);
			const solution = bernoulli({ fluidDensity, pressure1, velocity1, height1, velocity2, height2 });
			const result = requireValidSolution(solution, "bernoulli");
			return buildQuestion(context, bernoulliContinuity, {
				suffix: "bernoulli-pressure",
				title: "Pressure change along a streamline",
				prompt: `Water of density ${fmt(fluidDensity, 4)} kg/m³ flows through a pipe. Assume the flow is steady, incompressible, and nonviscous. At point 1, the pressure is ${fmt(pressure1)} Pa, the speed is ${fmt(velocity1)} m/s, and the height is ${fmt(height1)} m. At point 2, the speed is ${fmt(velocity2)} m/s and the height is ${fmt(height2)} m. What is the pressure at point 2? Take g = 9.8 m/s².`,
				format: "numeric",
				answer: { type: "numeric", value: result.pressure2, unit: "Pa", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Bernoulli's equation relates pressure, kinetic energy per volume, and gravitational potential energy per volume.", "Use P + ½ρv² + ρgh = constant along the streamline.", "Solve for P2 by subtracting the changes in the kinetic and potential terms."],
				steps: [
					{ id: "bernoulli", title: "Write Bernoulli's equation", explanation: "Along a streamline in steady, incompressible, nonviscous flow, the sum of pressure, kinetic, and potential terms is constant.", latex: "P_1+\\tfrac{1}{2}\\rho v_1^2+\\rho gh_1=P_2+\\tfrac{1}{2}\\rho v_2^2+\\rho gh_2" },
					{ id: "terms", title: "Compute the changes in the dynamic terms", explanation: `As the water rises and speeds up, the kinetic pressure term drops by ${fmt(-result.kineticTermChange)} Pa and the height term drops by ${fmt(-result.potentialTermChange)} Pa; both reductions lower the pressure at point 2.` },
					{ id: "solve", title: "Solve for the second pressure", explanation: `P2 = ${fmt(result.pressure2)} Pa.` },
					{ id: "check", title: "Check the pressure", explanation: "The pressure remains positive, so the incompressible-liquid model is physically admissible." }
				],
				finalAnswer: `${fmt(result.pressure2)} Pa`,
				misconceptions: [
					{ statement: "Bernoulli's equation says pressure is always lower where the speed is higher, regardless of height.", correction: "The full equation includes the height term; pressure can rise with height even when the speed changes." },
					{ statement: "Bernoulli's equation applies to viscous turbulent flow.", correction: "The simple form assumes steady, incompressible, nonviscous, laminar flow along a streamline." }
				],
				verification: `Substituting P2 back into Bernoulli's equation gives the same total head at both points within rounding.`,
				difficulty: 0.75,
				parameters: { fluidDensity, pressure1, velocity1, velocity2, height1, height2, pressure2: result.pressure2 },
				validation: ["bernoulli-equation", "positive-pressure"],
				tags: ["fluids", "bernoulli", "pressure", "numeric"]
			});
		}
		if (variant === 2) {
			const height = rng.pick([1, 1.5, 2, 3, 4, 5]);
			const solution = torricelliEfflux({ height });
			const result = requireValidSolution(solution, "torricelli");
			return buildQuestion(context, bernoulliContinuity, {
				suffix: "torricelli",
				title: "Efflux speed from a tank",
				prompt: `A large open tank is filled with water to a depth of ${fmt(height)} m above a small hole in its side. The hole is open to the atmosphere. Assume the flow is steady, incompressible, and nonviscous, and that the surface area is much larger than the hole. What is the initial speed of the water leaving the hole? Take g = 9.8 m/s².`,
				format: "numeric",
				answer: { type: "numeric", value: result.speed, unit: "m/s", toleranceRelative: 0.02, sigFigs: 3 },
				hints: ["Apply Bernoulli's equation from the free surface to the hole.", "The pressure at both the surface and the hole is atmospheric.", "The surface area is much larger, so the surface speed is negligible."],
				steps: [
					{ id: "bernoulli", title: "Apply Bernoulli's equation", explanation: "The surface and the hole are both at atmospheric pressure, and the surface speed is negligible.", latex: "\\rho gh=\\tfrac{1}{2}\\rho v^2" },
					{ id: "solve", title: "Solve for the efflux speed", explanation: `v = √(2gh) = ${fmt(result.speed)} m/s.`, latex: "v=\\sqrt{2gh}" },
					{ id: "check", title: "Check the assumptions", explanation: "The result assumes a large tank, an ideal fluid, and a small hole so the surface speed can be neglected." }
				],
				finalAnswer: `${fmt(result.speed)} m/s`,
				misconceptions: [
					{ statement: "The efflux speed depends on the water's density.", correction: "Density cancels from both sides of Bernoulli's equation, so the speed depends only on depth and g." },
					{ statement: "The efflux speed is proportional to the depth.", correction: "The speed is proportional to the square root of the depth." }
				],
				verification: `Squaring ${fmt(result.speed)} m/s and dividing by 2g gives approximately ${fmt(height)} m.`,
				difficulty: 0.55,
				parameters: { height, speed: result.speed },
				validation: ["torricelli", "bernoulli-assumptions"],
				tags: ["fluids", "bernoulli", "efflux", "numeric"]
			});
		}
		const area = rng.pick([0.01, 0.02, 0.03, 0.04]);
		const velocity = rng.pick([1, 1.5, 2, 2.5, 3]);
		const solution = flowRate({ area, velocity });
		const result = requireValidSolution(solution, "flow-rate");
		return buildQuestion(context, bernoulliContinuity, {
			suffix: "flow-rate",
			title: "Volume flow rate through a pipe",
			prompt: `Water flows through a full pipe of cross-sectional area ${fmt(area)} m² at a speed of ${fmt(velocity)} m/s. Assume the flow is steady and incompressible. What is the volume flow rate?`,
			format: "numeric",
			answer: { type: "numeric", value: result.flowRate, unit: "m^3/s", toleranceRelative: 0.02, sigFigs: 3 },
			hints: ["Volume flow rate is the volume crossing a section per unit time.", "It equals the cross-sectional area times the fluid speed.", "Use Q = Av."],
			steps: [
				{ id: "definition", title: "Use the volume-flow-rate definition", explanation: "The volume crossing a section each second is the area times the speed.", latex: "Q=Av" },
				{ id: "substitute", title: "Substitute the values", explanation: `Q = ${fmt(area)} × ${fmt(velocity)} = ${fmt(result.flowRate)} m³/s.` },
				{ id: "units", title: "Check the units", explanation: "m² × m/s gives m³/s, the volume flow rate." }
			],
			finalAnswer: `${fmt(result.flowRate)} m^3/s`,
			misconceptions: [
				{ statement: "Volume flow rate is area divided by speed.", correction: "The flow rate is area times speed; a larger area or faster flow carries more volume per second." },
				{ statement: "Volume flow rate is measured in m/s.", correction: "Volume flow rate is measured in m³/s; m/s is a speed." }
			],
			verification: `The flow rate ${fmt(result.flowRate)} m³/s corresponds to ${fmt(result.flowRate * 1000)} liters per second.`,
			difficulty: 0.3,
			parameters: { area, velocity, flowRate: result.flowRate },
			validation: ["volume-flow-rate", "unit-consistency"],
			tags: ["fluids", "flow-rate", "numeric"]
		});
	}
};
export const fluidFamilies: readonly QuestionFamily[] = [pressureDepth, buoyancyFamily, bernoulliContinuity];
