import { GRAVITY } from "../physics/types";
import type { ExperimentDefinition, ExperimentId, ExperimentVariable } from "./types";
function variable(
	id: string,
	name: string,
	symbol: string,
	role: ExperimentVariable["role"],
	unit: string,
	description: string
): ExperimentVariable {
	return { id, name, symbol, role, unit, description };
}
const ACCELERATION = 1.8;
const SPRING_CONSTANT = 25;
const KINETIC_FRICTION = 0.32;
const FLUID_DENSITY = 1000;
export const EXPERIMENTS: readonly ExperimentDefinition[] = [
	{
		id: "constant-acceleration",
		title: "Constant Acceleration on a Ramp",
		researchQuestion: "How does the distance travelled by a cart released from rest depend on elapsed time?",
		hypothesis: "If the acceleration is constant, distance is proportional to time squared, so a graph of distance against time squared is linear with slope equal to half the acceleration.",
		variables: [
			variable("time", "Elapsed time", "t", "independent", "s", "Time measured from release."),
			variable("distance", "Distance travelled", "s", "dependent", "m", "Distance along the ramp."),
			variable("acceleration", "Acceleration", "a", "controlled", "m/s²", "Set by the ramp angle and held fixed."),
			variable("initialVelocity", "Initial velocity", "v₀", "controlled", "m/s", "The cart is released from rest.")
		],
		procedure: [
			"Level the track and set the ramp to a fixed angle.",
			"Release the cart from rest at the marked start position.",
			"Record the distance travelled at each selected time using a motion sensor or video frame timestamps.",
			"Repeat each time setting several times without changing the ramp angle or cart.",
			"Plot distance against time squared and fit a straight line through the origin."
		],
		apparatus: ["Low-friction ramp", "Cart", "Motion sensor or video camera", "Metre rule", "Level", "Stopwatch or frame timer"],
		analysis: {
			method: "Linearize the constant-acceleration relation by plotting distance s against t². The slope is a/2; compare twice the slope with the acceleration obtained from the ramp angle.",
			expectedRelation: "s = ½ a t²",
			slopeMeaning: "Half the acceleration",
			linearization: { x: "t²", y: "s", note: "A straight line through the origin is expected when acceleration is constant." }
		},
		design: {
			settings: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
			settingLabel: "Selected time",
			settingUnit: "s",
			trialsPerSetting: 4,
			resolution: { independent: 0.01, dependent: 0.001 },
			noise: {
				distribution: "gaussian",
				independentSigma: 0,
				dependentSigma: 0.0015,
				note: "Distance carries Gaussian noise with σ = 1.5 mm. Time is recorded at 0.01 s resolution without added random error."
			},
			trueValues: { acceleration: ACCELERATION, initialVelocity: 0, slope: ACCELERATION / 2 },
			theorySlope: ACCELERATION / 2,
			slopeUnit: "m/s²",
			model: `s = 0.5 a t² with a = ${ACCELERATION} m/s² and v₀ = 0.`,
			limitations: [
				"Rolling friction and air resistance are omitted.",
				"The cart is treated as a particle and the ramp angle is assumed constant.",
				"Timing resolution and distance noise are simplified as Gaussian and independent."
			]
		}
	},
	{
		id: "hookes-law",
		title: "Hooke's Law",
		researchQuestion: "How does the extension of a spring depend on the applied force?",
		hypothesis: "For an ideal spring within its elastic limit, extension is proportional to applied force, so a graph of extension against force is linear with slope 1/k.",
		variables: [
			variable("force", "Applied force", "F", "independent", "N", "Weight hung from the spring."),
			variable("extension", "Extension", "x", "dependent", "m", "Increase in spring length from equilibrium."),
			variable("springConstant", "Spring constant", "k", "controlled", "N/m", "Property of the selected spring."),
			variable("equilibriumLength", "Equilibrium length", "L₀", "controlled", "m", "Unloaded length of the spring.")
		],
		procedure: [
			"Hang the spring vertically and record its unloaded equilibrium length.",
			"Add known masses one at a time and wait for the spring to settle.",
			"Measure the new length with a ruler and subtract the equilibrium length to obtain extension.",
			"Repeat each load several times, removing and reapplying the mass.",
			"Plot extension against applied force and fit a straight line."
		],
		apparatus: ["Spring", "Mass set", "Ruler or vernier scale", "Retort stand and clamp", "Balance"],
		analysis: {
			method: "Plot extension x against applied force F. The slope is 1/k, so invert the fitted slope to obtain the spring constant and compare it with the accepted value.",
			expectedRelation: "x = F/k",
			slopeMeaning: "Inverse spring constant",
			linearization: null
		},
		design: {
			settings: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5],
			settingLabel: "Applied force",
			settingUnit: "N",
			trialsPerSetting: 3,
			resolution: { independent: 0.01, dependent: 0.0001 },
			noise: {
				distribution: "gaussian",
				independentSigma: 0,
				dependentSigma: 0.0006,
				note: "Extension carries Gaussian noise with σ = 0.6 mm. Force is set by known masses and recorded at 0.01 N resolution."
			},
			trueValues: { springConstant: SPRING_CONSTANT, slope: 1 / SPRING_CONSTANT },
			theorySlope: 1 / SPRING_CONSTANT,
			slopeUnit: "m/N",
			model: `x = F/k with k = ${SPRING_CONSTANT} N/m.`,
			limitations: [
				"The spring is assumed to obey Hooke's law and remain within its elastic limit.",
				"Spring mass and torsional effects are ignored.",
				"Force is treated as an exact controlled variable; only extension carries Gaussian noise."
			]
		}
	},
	{
		id: "pendulum-period",
		title: "Period of a Simple Pendulum",
		researchQuestion: "How does the period of a simple pendulum depend on its length?",
		hypothesis: "For small angular amplitudes, the period is T = 2π√(L/g), so a graph of T² against L is linear with slope 4π²/g.",
		variables: [
			variable("length", "Pendulum length", "L", "independent", "m", "Distance from pivot to the center of the bob."),
			variable("period", "Period", "T", "dependent", "s", "Time for one complete oscillation."),
			variable("mass", "Bob mass", "m", "controlled", "kg", "Held fixed across trials."),
			variable("amplitude", "Angular amplitude", "θ₀", "controlled", "°", "Kept below 5° so the small-angle approximation applies.")
		],
		procedure: [
			"Attach the bob to the string and measure the length from the pivot to the bob center.",
			"Displace the bob by less than 5° and release it from rest.",
			"Time at least ten complete oscillations and divide by the number of oscillations.",
			"Repeat for several lengths, keeping the bob and amplitude unchanged.",
			"Plot T² against L and fit a straight line through the origin."
		],
		apparatus: ["String", "Bob", "Retort stand and clamp", "Metre rule", "Stopwatch", "Protractor"],
		analysis: {
			method: "Linearize T = 2π√(L/g) by plotting T² against L. The slope is 4π²/g; solve the fitted slope for g and compare with the accepted value.",
			expectedRelation: "T² = (4π²/g) L",
			slopeMeaning: "4π²/g",
			linearization: { x: "L", y: "T²", note: "The small-angle approximation removes amplitude dependence from the leading term." }
		},
		design: {
			settings: [0.2, 0.35, 0.5, 0.65, 0.8, 0.95, 1.1, 1.25, 1.4],
			settingLabel: "Pendulum length",
			settingUnit: "m",
			trialsPerSetting: 4,
			resolution: { independent: 0.001, dependent: 0.001 },
			noise: {
				distribution: "gaussian",
				independentSigma: 0,
				dependentSigma: 0.003,
				note: "Period carries Gaussian noise with σ = 3 ms. Length is recorded at 1 mm resolution without added random error."
			},
			trueValues: { gravity: GRAVITY, slope: (4 * Math.PI ** 2) / GRAVITY },
			theorySlope: (4 * Math.PI ** 2) / GRAVITY,
			slopeUnit: "s²/m",
			model: `T = 2π√(L/g) in the small-angle limit with g = ${GRAVITY} m/s².`,
			limitations: [
				"The small-angle approximation is used; finite amplitude would increase the measured period slightly.",
				"String mass, air resistance, and pivot friction are ignored.",
				"Periods are assumed to be measured with independent Gaussian timing errors."
			]
		}
	},
	{
		id: "friction-coefficient",
		title: "Kinetic Friction Coefficient",
		researchQuestion: "How does the kinetic friction force depend on the normal force?",
		hypothesis: "For a given pair of surfaces, kinetic friction is proportional to the normal force, so a graph of friction force against normal force is linear with slope equal to the coefficient of kinetic friction.",
		variables: [
			variable("normalForce", "Normal force", "N", "independent", "N", "Force pressing the block onto the track."),
			variable("frictionForce", "Kinetic friction force", "f", "dependent", "N", "Force opposing steady sliding."),
			variable("surfacePair", "Surface pair", "—", "controlled", "", "The same block and track are used throughout."),
			variable("slidingSpeed", "Sliding speed", "v", "controlled", "m/s", "Approximately constant during each measurement.")
		],
		procedure: [
			"Place the block on the track and add masses to set the normal force.",
			"Pull the block with a force sensor at an approximately constant speed.",
			"Record the average friction force while the block slides steadily.",
			"Repeat each normal force several times, cleaning the surfaces between trials.",
			"Plot friction force against normal force and fit a straight line through the origin."
		],
		apparatus: ["Friction block", "Track", "Force sensor", "Mass set", "Balance", "String and pulley"],
		analysis: {
			method: "Plot kinetic friction f against normal force N. The slope is μk. Compare the fitted slope with the accepted coefficient and inspect residuals for speed-dependent systematic effects.",
			expectedRelation: "f = μk N",
			slopeMeaning: "Coefficient of kinetic friction",
			linearization: null
		},
		design: {
			settings: [2, 4, 6, 8, 10, 12, 14, 16],
			settingLabel: "Normal force",
			settingUnit: "N",
			trialsPerSetting: 3,
			resolution: { independent: 0.1, dependent: 0.01 },
			noise: {
				distribution: "gaussian",
				independentSigma: 0,
				dependentSigma: 0.05,
				note: "Friction force carries Gaussian noise with σ = 0.05 N. Normal force is set by known masses and recorded at 0.1 N resolution."
			},
			trueValues: { coefficient: KINETIC_FRICTION, slope: KINETIC_FRICTION },
			theorySlope: KINETIC_FRICTION,
			slopeUnit: "dimensionless",
			model: `f = μk N with μk = ${KINETIC_FRICTION}.`,
			limitations: [
				"Static friction and surface wear are not modeled.",
				"The coefficient is assumed independent of normal force and sliding speed.",
				"Normal force is treated as an exact controlled variable."
			]
		}
	},
	{
		id: "collision-momentum",
		title: "Momentum in a Perfectly Inelastic Collision",
		researchQuestion: "Is total momentum conserved when two carts stick together?",
		hypothesis: "If horizontal external forces are negligible, the total momentum after a perfectly inelastic collision equals the total momentum before it, so a graph of final momentum against initial momentum has slope one.",
		variables: [
			variable("initialMomentum", "Initial total momentum", "pᵢ", "independent", "kg·m/s", "Momentum of the moving cart before collision."),
			variable("finalMomentum", "Final total momentum", "p_f", "dependent", "kg·m/s", "Momentum of the joined carts after collision."),
			variable("trackLevel", "Track level", "—", "controlled", "", "The track is level so external horizontal forces are negligible."),
			variable("masses", "Cart masses", "m₁, m₂", "controlled", "kg", "Cart masses are measured and held fixed across trials.")
		],
		procedure: [
			"Level the track and measure the mass of each cart.",
			"Give one cart a measured velocity toward the stationary second cart.",
			"Record both velocities immediately before and after the carts stick together.",
			"Compute initial and final total momentum from the measured masses and velocities.",
			"Repeat with different initial speeds and plot final momentum against initial momentum."
		],
		apparatus: ["Dynamics track", "Two carts with Velcro", "Motion sensors", "Balance", "Level"],
		analysis: {
			method: "Plot final total momentum against initial total momentum. A slope of one is consistent with momentum conservation; the intercept should be consistent with zero within its uncertainty.",
			expectedRelation: "p_f = pᵢ",
			slopeMeaning: "Momentum transfer ratio",
			linearization: null
		},
		design: {
			settings: [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1],
			settingLabel: "Initial momentum",
			settingUnit: "kg·m/s",
			trialsPerSetting: 3,
			resolution: { independent: 0.01, dependent: 0.01 },
			noise: {
				distribution: "gaussian",
				independentSigma: 0,
				dependentSigma: 0.02,
				note: "Final momentum carries Gaussian noise with σ = 0.02 kg·m/s. Initial momentum is set by the cart speed and recorded at 0.01 kg·m/s resolution."
			},
			trueValues: { slope: 1, movingCartMass: 0.5, targetCartMass: 0.5 },
			theorySlope: 1,
			slopeUnit: "dimensionless",
			model: "Perfectly inelastic collision of two 0.5 kg carts with the target cart initially at rest; p_f = pᵢ.",
			limitations: [
				"Track friction and air resistance are ignored during the short collision.",
				"The collision is assumed perfectly inelastic with no rotation or deformation energy analysis.",
				"Velocities are treated as measured without random error; final momentum carries the Gaussian noise."
			]
		}
	},
	{
		id: "fluid-pressure",
		title: "Hydrostatic Pressure and Depth",
		researchQuestion: "How does the gauge pressure in a stationary fluid depend on depth?",
		hypothesis: "Gauge pressure increases linearly with depth according to P_gauge = ρgh, so the slope of a pressure-depth graph equals ρg.",
		variables: [
			variable("depth", "Depth", "h", "independent", "m", "Vertical distance below the free surface."),
			variable("gaugePressure", "Gauge pressure", "P_gauge", "dependent", "Pa", "Pressure above atmospheric pressure."),
			variable("density", "Fluid density", "ρ", "controlled", "kg/m³", "Property of the fluid, held constant."),
			variable("gravity", "Gravitational field strength", "g", "controlled", "m/s²", "Local value, treated as constant.")
		],
		procedure: [
			"Fill the column with the chosen fluid and let it settle.",
			"Zero the pressure sensor at the free surface to read gauge pressure.",
			"Lower the sensor to each marked depth and wait for a stable reading.",
			"Record the gauge pressure at each depth and repeat several times.",
			"Plot gauge pressure against depth and fit a straight line through the origin."
		],
		apparatus: ["Transparent fluid column", "Pressure sensor", "Depth scale", "Fluid sample", "Thermometer"],
		analysis: {
			method: "Plot gauge pressure against depth. The slope is ρg; divide by the accepted value of g to estimate the fluid density and compare it with the accepted density.",
			expectedRelation: "P_gauge = ρgh",
			slopeMeaning: "ρg",
			linearization: null
		},
		design: {
			settings: [0.1, 0.3, 0.5, 0.7, 0.9, 1.1, 1.3, 1.5],
			settingLabel: "Depth",
			settingUnit: "m",
			trialsPerSetting: 3,
			resolution: { independent: 0.01, dependent: 10 },
			noise: {
				distribution: "gaussian",
				independentSigma: 0,
				dependentSigma: 30,
				note: "Gauge pressure carries Gaussian noise with σ = 30 Pa. Depth is recorded at 0.01 m resolution without added random error."
			},
			trueValues: { density: FLUID_DENSITY, gravity: GRAVITY, slope: FLUID_DENSITY * GRAVITY },
			theorySlope: FLUID_DENSITY * GRAVITY,
			slopeUnit: "Pa/m",
			model: `P_gauge = ρgh with ρ = ${FLUID_DENSITY} kg/m³ and g = ${GRAVITY} m/s².`,
			limitations: [
				"The fluid is assumed static, incompressible, and uniform in density.",
				"Atmospheric pressure fluctuations and sensor drift are not modeled.",
				"Depth is treated as an exact controlled variable; pressure carries Gaussian noise."
			]
		}
	}
];
export const EXPERIMENT_IDS: readonly ExperimentId[] = EXPERIMENTS.map((experiment) => experiment.id);
export function getExperiment(id: ExperimentId): ExperimentDefinition | null {
	return EXPERIMENTS.find((experiment) => experiment.id === id) ?? null;
}
