import { fail, ok, type Result } from "../core/result";
import { GRAVITY } from "../physics/types";
import type {
	SimulationId,
	SimulationIssue,
	SimulationModel,
	SimulationObservable,
	SimulationParameter,
	SimulationParameterValues,
	SimulationState,
	SimulationValidation
} from "./types";
interface ParameterDefinition {
	readonly id: string;
	readonly label: string;
	readonly value: number;
	readonly min: number;
	readonly max: number;
	readonly step: number;
	readonly unit: string;
	readonly description?: string;
}
const DEG = Math.PI / 180;
function resolveParameters(definitions: readonly ParameterDefinition[], overrides: SimulationParameterValues): Result<readonly SimulationParameter[]> {
	const known = new Set(definitions.map((definition) => definition.id));
	const unknown = Object.keys(overrides).filter((key) => !known.has(key));
	if (unknown.length > 0) {
		return fail(
			"SIM_UNKNOWN_PARAMETER",
			"simulation",
			`Unknown parameter${unknown.length === 1 ? "" : "s"}: ${unknown.join(", ")}.`,
			undefined,
			`Available parameters: ${Array.from(known).join(", ")}.`
		);
	}
	const resolved: SimulationParameter[] = [];
	for (const definition of definitions) {
		const value = overrides[definition.id] ?? definition.value;
		if (typeof value !== "number" || !Number.isFinite(value)) {
			return fail("SIM_PARAMETER_NONFINITE", "simulation", `${definition.label} must be a finite number.`);
		}
		if (value < definition.min || value > definition.max) {
			return fail(
				"SIM_PARAMETER_RANGE",
				"simulation",
				`${definition.label} must be between ${definition.min} and ${definition.max} ${definition.unit}.`,
				`Received ${value} ${definition.unit}.`
			);
		}
		resolved.push({ ...definition, value });
	}
	return ok(resolved);
}
function parameterValue(parameters: readonly SimulationParameter[], id: string): number {
	const parameter = parameters.find((candidate) => candidate.id === id);
	if (!parameter) throw new Error(`Missing simulation parameter "${id}".`);
	return parameter.value;
}
function observable(id: string, label: string, value: number, unit: string, digits = 2): SimulationObservable {
	return { id, label, value, unit, digits };
}
function validationOf(issues: readonly SimulationIssue[]): SimulationValidation {
	return { valid: !issues.some((entry) => entry.severity === "error"), issues };
}
function validateCommon(parameters: readonly SimulationParameter[], state: SimulationState, labels: readonly string[], time = 0): SimulationIssue[] {
	const issues: SimulationIssue[] = [];
	for (const parameter of parameters) {
		if (!Number.isFinite(parameter.value)) {
			issues.push({ severity: "error", code: "SIM_PARAMETER_NONFINITE", message: `${parameter.label} is not finite.` });
		} else if (parameter.value < parameter.min || parameter.value > parameter.max) {
			issues.push({
				severity: "error",
				code: "SIM_PARAMETER_RANGE",
				message: `${parameter.label} is outside [${parameter.min}, ${parameter.max}] ${parameter.unit}.`
			});
		}
	}
	if (state.length !== labels.length) {
		issues.push({
			severity: "error",
			code: "SIM_STATE_LENGTH",
			message: `Expected ${labels.length} state components, received ${state.length}.`
		});
	}
	state.forEach((value, index) => {
		if (!Number.isFinite(value)) {
			issues.push({ severity: "error", code: "SIM_STATE_NONFINITE", message: `State component ${labels[index] ?? index} is not finite.` });
		}
	});
	if (!Number.isFinite(time)) {
		issues.push({ severity: "error", code: "SIM_TIME_NONFINITE", message: "Simulation time is not finite." });
	}
	return issues;
}
function interpolateEvent(previous: SimulationState, next: SimulationState, fraction: number): number[] {
	const clamped = Math.min(1, Math.max(0, fraction));
	return previous.map((value, index) => value + ((next[index] ?? value) - value) * clamped);
}
function createProjectile(overrides: SimulationParameterValues): Result<SimulationModel> {
	const resolved = resolveParameters(
		[
			{ id: "speed", label: "Launch speed", value: 20, min: 0, max: 200, step: 0.5, unit: "m/s" },
			{ id: "angleDeg", label: "Launch angle", value: 45, min: -89, max: 89, step: 1, unit: "°" },
			{ id: "height", label: "Launch height", value: 0, min: 0, max: 100, step: 0.1, unit: "m" },
			{ id: "gravity", label: "Gravity", value: GRAVITY, min: 0.1, max: 30, step: 0.1, unit: "m/s²" },
			{ id: "mass", label: "Mass", value: 1, min: 0.01, max: 100, step: 0.01, unit: "kg" },
			{
				id: "dragCoefficient",
				label: "Linear drag coefficient",
				value: 0,
				min: 0,
				max: 5,
				step: 0.01,
				unit: "1/s",
				description: "Drag acceleration is -b v. Zero disables drag."
			}
		],
		overrides
	);
	if (!resolved.ok) return resolved;
	const parameters = resolved.value;
	const speed = parameterValue(parameters, "speed");
	const angle = parameterValue(parameters, "angleDeg") * DEG;
	const height = parameterValue(parameters, "height");
	const gravity = parameterValue(parameters, "gravity");
	const mass = parameterValue(parameters, "mass");
	const drag = parameterValue(parameters, "dragCoefficient");
	const initialState: SimulationState = [0, height, speed * Math.cos(angle), speed * Math.sin(angle)];
	return ok({
		id: "projectile",
		title: "Projectile motion",
		description: "A point mass launched over level ground. Quadratic drag is approximated by a linear drag rate; drag is zero by default.",
		parameters,
		initialState,
		stateLabels: ["x", "y", "vx", "vy"],
		stateUnits: ["m", "m", "m/s", "m/s"],
		energyLabel: "Mechanical energy",
		energyUnit: "J",
		derivative(state) {
			const vx = state[2]!;
			const vy = state[3]!;
			return [vx, vy, -drag * vx, -gravity - drag * vy];
		},
		observables(state) {
			const vx = state[2]!;
			const vy = state[3]!;
			return [
				observable("x", "Horizontal position", state[0]!, "m"),
				observable("y", "Height", state[1]!, "m"),
				observable("speed", "Speed", Math.hypot(vx, vy), "m/s"),
				observable("vx", "Horizontal velocity", vx, "m/s"),
				observable("vy", "Vertical velocity", vy, "m/s")
			];
		},
		energy(state) {
			return 0.5 * mass * (state[2]! ** 2 + state[3]! ** 2) + mass * gravity * state[1]!;
		},
		validate(state = initialState, time = 0) {
			const issues = validateCommon(parameters, state, ["x", "y", "vx", "vy"], time);
			if (Number.isFinite(state[1] ?? Number.NaN) && state[1]! < -1e-6) {
				issues.push({ severity: "error", code: "SIM_PROJECTILE_BELOW_GROUND", message: "The projectile is below the ground line." });
			}
			return validationOf(issues);
		},
		detectEvent(previous, next, time, dt) {
			const nextY = next[1]!;
			const nextVy = next[3]!;
			if (!Number.isFinite(nextY) || !Number.isFinite(nextVy)) return null;
			if (nextY > 0 || nextVy >= 0) return null;
			const previousY = previous[1]!;
			const denominator = previousY - nextY;
			const fraction = denominator > 0 ? previousY / denominator : 1;
			const eventState = interpolateEvent(previous, next, fraction);
			eventState[1] = 0;
			const eventTime = time + Math.min(1, Math.max(0, fraction)) * dt;
			return {
				kind: "ground-impact",
				message: `Ground impact at x = ${eventState[0]!.toFixed(2)} m after ${eventTime.toFixed(3)} s.`,
				time: eventTime,
				state: eventState
			};
		}
	});
}
function createIncline(overrides: SimulationParameterValues): Result<SimulationModel> {
	const resolved = resolveParameters(
		[
			{ id: "angleDeg", label: "Incline angle", value: 25, min: 1, max: 80, step: 1, unit: "°" },
			{ id: "length", label: "Incline length", value: 4, min: 0.5, max: 50, step: 0.1, unit: "m" },
			{ id: "mass", label: "Block mass", value: 2, min: 0.1, max: 100, step: 0.1, unit: "kg" },
			{ id: "frictionCoefficient", label: "Kinetic friction coefficient", value: 0.15, min: 0, max: 1.5, step: 0.01, unit: "" },
			{ id: "staticFrictionCoefficient", label: "Static friction coefficient", value: 0.2, min: 0, max: 1.5, step: 0.01, unit: "" },
			{ id: "initialSpeed", label: "Initial speed up the slope", value: 0, min: -50, max: 50, step: 0.1, unit: "m/s" },
			{ id: "gravity", label: "Gravity", value: GRAVITY, min: 0.1, max: 30, step: 0.1, unit: "m/s²" }
		],
		overrides
	);
	if (!resolved.ok) return resolved;
	const parameters = resolved.value;
	const angle = parameterValue(parameters, "angleDeg") * DEG;
	const length = parameterValue(parameters, "length");
	const mass = parameterValue(parameters, "mass");
	const kinetic = parameterValue(parameters, "frictionCoefficient");
	const staticFriction = parameterValue(parameters, "staticFrictionCoefficient");
	const initialSpeed = parameterValue(parameters, "initialSpeed");
	const gravity = parameterValue(parameters, "gravity");
	const alongGravity = -gravity * Math.sin(angle);
	const kineticFriction = kinetic * gravity * Math.cos(angle);
	const staticHolds = Math.tan(angle) <= staticFriction;
	const initialState: SimulationState = [length, initialSpeed];
	const accelerationOf = (state: SimulationState): number => {
		const velocity = state[1]!;
		if (Math.abs(velocity) < 1e-6) {
			if (staticHolds) return 0;
			return alongGravity + Math.min(kineticFriction, -alongGravity);
		}
		return alongGravity - Math.sign(velocity) * kineticFriction;
	};
	const frictionForceOf = (state: SimulationState): number => {
		const velocity = state[1]!;
		if (Math.abs(velocity) < 1e-6) {
			if (staticHolds) return mass * gravity * Math.sin(angle);
			return mass * kineticFriction;
		}
		return mass * kineticFriction;
	};
	return ok({
		id: "incline",
		title: "Block on an incline",
		description: "A block sliding along a rough incline. The coordinate s is measured up the slope from the bottom end.",
		parameters,
		initialState,
		stateLabels: ["s", "v"],
		stateUnits: ["m", "m/s"],
		energyLabel: "Mechanical energy",
		energyUnit: "J",
		derivative(state) {
			return [state[1]!, accelerationOf(state)];
		},
		observables(state) {
			return [
				observable("s", "Position along slope", state[0]!, "m"),
				observable("v", "Speed along slope", state[1]!, "m/s"),
				observable("height", "Height above bottom", state[0]! * Math.sin(angle), "m"),
				observable("acceleration", "Acceleration along slope", accelerationOf(state), "m/s²"),
				observable("normal", "Normal force", mass * gravity * Math.cos(angle), "N"),
				observable("friction", "Friction force", frictionForceOf(state), "N"),
				observable("energy", "Mechanical energy", mass * gravity * state[0]! * Math.sin(angle) + 0.5 * mass * state[1]! ** 2, "J")
			];
		},
		energy(state) {
			return mass * gravity * state[0]! * Math.sin(angle) + 0.5 * mass * state[1]! ** 2;
		},
		validate(state = initialState, time = 0) {
			const issues = validateCommon(parameters, state, ["s", "v"], time);
			if (Number.isFinite(state[0] ?? Number.NaN) && (state[0]! < -1e-6 || state[0]! > length + 1e-6)) {
				issues.push({
					severity: "error",
					code: "SIM_INCLINE_OUT_OF_TRACK",
					message: "The block is outside the incline."
				});
			}
			if (staticFriction < kinetic) {
				issues.push({
					severity: "warning",
					code: "SIM_STATIC_BELOW_KINETIC",
					message: "The static friction coefficient is lower than the kinetic coefficient, which is unusual."
				});
			}
			return validationOf(issues);
		},
		detectEvent(previous, next, time, dt) {
			const previousS = previous[0]!;
			const nextS = next[0]!;
			const nextV = next[1]!;
			if (nextS <= 0 && nextV < 0) {
				const denominator = previousS - nextS;
				const fraction = denominator > 0 ? previousS / denominator : 1;
				const eventState = interpolateEvent(previous, next, fraction);
				eventState[0] = 0;
				const eventTime = time + Math.min(1, Math.max(0, fraction)) * dt;
				return {
					kind: "incline-end",
					message: `The block reaches the bottom of the incline after ${eventTime.toFixed(3)} s.`,
					time: eventTime,
					state: eventState
				};
			}
			if (nextS >= length && nextV > 0) {
				const denominator = nextS - previousS;
				const fraction = denominator > 0 ? (length - previousS) / denominator : 1;
				const eventState = interpolateEvent(previous, next, fraction);
				eventState[0] = length;
				const eventTime = time + Math.min(1, Math.max(0, fraction)) * dt;
				return {
					kind: "incline-end",
					message: `The block reaches the top end of the incline after ${eventTime.toFixed(3)} s.`,
					time: eventTime,
					state: eventState
				};
			}
			const previousV = previous[1]!;
			if (staticHolds && previousV !== 0 && previousV * nextV < 0) {
				const denominator = previousV - nextV;
				const fraction = denominator > 0 ? previousV / denominator : 1;
				const eventState = interpolateEvent(previous, next, fraction);
				eventState[1] = 0;
				const eventTime = time + Math.min(1, Math.max(0, fraction)) * dt;
				return {
					kind: "incline-rest",
					message: `The block comes to rest on the incline after ${eventTime.toFixed(3)} s.`,
					time: eventTime,
					state: eventState
				};
			}
			return null;
		}
	});
}
function createSpringOscillator(overrides: SimulationParameterValues): Result<SimulationModel> {
	const resolved = resolveParameters(
		[
			{ id: "mass", label: "Mass", value: 1, min: 0.01, max: 100, step: 0.01, unit: "kg" },
			{ id: "stiffness", label: "Spring constant", value: 10, min: 0.01, max: 1000, step: 0.01, unit: "N/m" },
			{ id: "initialPosition", label: "Initial displacement", value: 1, min: -10, max: 10, step: 0.01, unit: "m" },
			{ id: "initialVelocity", label: "Initial velocity", value: 0, min: -20, max: 20, step: 0.01, unit: "m/s" },
			{ id: "damping", label: "Damping coefficient", value: 0, min: 0, max: 50, step: 0.01, unit: "kg/s" }
		],
		overrides
	);
	if (!resolved.ok) return resolved;
	const parameters = resolved.value;
	const mass = parameterValue(parameters, "mass");
	const stiffness = parameterValue(parameters, "stiffness");
	const damping = parameterValue(parameters, "damping");
	const initialState: SimulationState = [parameterValue(parameters, "initialPosition"), parameterValue(parameters, "initialVelocity")];
	const period = 2 * Math.PI * Math.sqrt(mass / stiffness);
	return ok({
		id: "spring-oscillator",
		title: "Mass-spring oscillator",
		description: "A mass on an ideal spring, optionally damped. With zero damping the mechanical energy is conserved.",
		parameters,
		initialState,
		stateLabels: ["x", "v"],
		stateUnits: ["m", "m/s"],
		energyLabel: "Mechanical energy",
		energyUnit: "J",
		derivative(state) {
			return [state[1]!, -(stiffness / mass) * state[0]! - (damping / mass) * state[1]!];
		},
		observables(state) {
			return [
				observable("x", "Displacement", state[0]!, "m"),
				observable("v", "Velocity", state[1]!, "m/s"),
				observable("a", "Acceleration", -(stiffness / mass) * state[0]! - (damping / mass) * state[1]!, "m/s²"),
				observable("period", "Natural period", period, "s"),
				observable("energy", "Mechanical energy", 0.5 * stiffness * state[0]! ** 2 + 0.5 * mass * state[1]! ** 2, "J")
			];
		},
		energy(state) {
			return 0.5 * stiffness * state[0]! ** 2 + 0.5 * mass * state[1]! ** 2;
		},
		validate(state = initialState, time = 0) {
			const issues = validateCommon(parameters, state, ["x", "v"], time);
			if (stiffness <= 0) issues.push({ severity: "error", code: "SIM_SPRING_STIFFNESS", message: "The spring constant must be positive." });
			if (mass <= 0) issues.push({ severity: "error", code: "SIM_SPRING_MASS", message: "The mass must be positive." });
			return validationOf(issues);
		}
	});
}
function createPendulum(overrides: SimulationParameterValues): Result<SimulationModel> {
	const resolved = resolveParameters(
		[
			{ id: "length", label: "Length", value: 1, min: 0.05, max: 20, step: 0.01, unit: "m" },
			{ id: "gravity", label: "Gravity", value: GRAVITY, min: 0.1, max: 30, step: 0.1, unit: "m/s²" },
			{ id: "initialAngleDeg", label: "Initial angle", value: 20, min: -170, max: 170, step: 1, unit: "°" },
			{ id: "initialAngularVelocity", label: "Initial angular velocity", value: 0, min: -20, max: 20, step: 0.01, unit: "rad/s" },
			{ id: "damping", label: "Damping coefficient", value: 0, min: 0, max: 10, step: 0.01, unit: "1/s" },
			{ id: "mass", label: "Bob mass", value: 0.5, min: 0.01, max: 100, step: 0.01, unit: "kg" }
		],
		overrides
	);
	if (!resolved.ok) return resolved;
	const parameters = resolved.value;
	const length = parameterValue(parameters, "length");
	const gravity = parameterValue(parameters, "gravity");
	const damping = parameterValue(parameters, "damping");
	const mass = parameterValue(parameters, "mass");
	const initialState: SimulationState = [
		parameterValue(parameters, "initialAngleDeg") * DEG,
		parameterValue(parameters, "initialAngularVelocity")
	];
	const smallAnglePeriod = 2 * Math.PI * Math.sqrt(length / gravity);
	return ok({
		id: "pendulum",
		title: "Simple pendulum",
		description: "A nonlinear simple pendulum. The small-angle period is reported for comparison; damping is an angular damping rate.",
		parameters,
		initialState,
		stateLabels: ["θ", "ω"],
		stateUnits: ["rad", "rad/s"],
		energyLabel: "Mechanical energy",
		energyUnit: "J",
		derivative(state) {
			return [state[1]!, -(gravity / length) * Math.sin(state[0]!) - damping * state[1]!];
		},
		observables(state) {
			return [
				observable("theta", "Angle", state[0]! / DEG, "°"),
				observable("omega", "Angular velocity", state[1]!, "rad/s"),
				observable("period", "Small-angle period", smallAnglePeriod, "s"),
				observable("energy", "Mechanical energy", mass * gravity * length * (1 - Math.cos(state[0]!)) + 0.5 * mass * length ** 2 * state[1]! ** 2, "J")
			];
		},
		energy(state) {
			return mass * gravity * length * (1 - Math.cos(state[0]!)) + 0.5 * mass * length ** 2 * state[1]! ** 2;
		},
		validate(state = initialState, time = 0) {
			const issues = validateCommon(parameters, state, ["θ", "ω"], time);
			if (length <= 0) issues.push({ severity: "error", code: "SIM_PENDULUM_LENGTH", message: "The pendulum length must be positive." });
			if (gravity <= 0) issues.push({ severity: "error", code: "SIM_PENDULUM_GRAVITY", message: "Gravity must be positive." });
			return validationOf(issues);
		}
	});
}
function createCircularMotion(overrides: SimulationParameterValues): Result<SimulationModel> {
	const resolved = resolveParameters(
		[
			{ id: "radius", label: "Radius", value: 2, min: 0.01, max: 50, step: 0.01, unit: "m" },
			{ id: "speed", label: "Speed", value: 4, min: 0.01, max: 100, step: 0.01, unit: "m/s" },
			{ id: "mass", label: "Mass", value: 0.5, min: 0.01, max: 100, step: 0.01, unit: "kg" },
			{ id: "initialAngleDeg", label: "Initial angle", value: 0, min: -360, max: 360, step: 1, unit: "°" }
		],
		overrides
	);
	if (!resolved.ok) return resolved;
	const parameters = resolved.value;
	const radius = parameterValue(parameters, "radius");
	const speed = parameterValue(parameters, "speed");
	const mass = parameterValue(parameters, "mass");
	const omega = speed / radius;
	const initialState: SimulationState = [parameterValue(parameters, "initialAngleDeg") * DEG, omega];
	const period = (2 * Math.PI * radius) / speed;
	return ok({
		id: "circular-motion",
		title: "Uniform circular motion",
		description: "A particle moving at constant speed on a circle. The centripetal acceleration points toward the center.",
		parameters,
		initialState,
		stateLabels: ["θ", "ω"],
		stateUnits: ["rad", "rad/s"],
		energyLabel: "Kinetic energy",
		energyUnit: "J",
		derivative(state) {
			return [state[1]!, 0];
		},
		observables(state) {
			const theta = state[0]!;
			const currentOmega = state[1]!;
			const currentSpeed = Math.abs(currentOmega) * radius;
			return [
				observable("x", "x position", radius * Math.cos(theta), "m"),
				observable("y", "y position", radius * Math.sin(theta), "m"),
				observable("vx", "x velocity", -radius * currentOmega * Math.sin(theta), "m/s"),
				observable("vy", "y velocity", radius * currentOmega * Math.cos(theta), "m/s"),
				observable("speed", "Speed", currentSpeed, "m/s"),
				observable("period", "Period", currentSpeed > 0 ? (2 * Math.PI * radius) / currentSpeed : period, "s"),
				observable("centripetal", "Centripetal acceleration", (currentSpeed * currentSpeed) / radius, "m/s²"),
				observable("force", "Centripetal force", (mass * currentSpeed * currentSpeed) / radius, "N")
			];
		},
		energy(state) {
			return 0.5 * mass * (radius * state[1]!) ** 2;
		},
		validate(state = initialState, time = 0) {
			const issues = validateCommon(parameters, state, ["θ", "ω"], time);
			if (radius <= 0) issues.push({ severity: "error", code: "SIM_CIRCULAR_RADIUS", message: "The radius must be positive." });
			if (speed <= 0) issues.push({ severity: "error", code: "SIM_CIRCULAR_SPEED", message: "The speed must be positive." });
			return validationOf(issues);
		}
	});
}
function createSpin(overrides: SimulationParameterValues): Result<SimulationModel> {
	const resolved = resolveParameters(
		[
			{ id: "momentOfInertia", label: "Moment of inertia", value: 0.5, min: 0.001, max: 100, step: 0.001, unit: "kg m²" },
			{ id: "torque", label: "Applied torque", value: 0.5, min: -50, max: 50, step: 0.05, unit: "N m" },
			{ id: "damping", label: "Angular damping", value: 0, min: 0, max: 20, step: 0.01, unit: "N m s" },
			{ id: "initialAngularVelocity", label: "Initial angular velocity", value: 0, min: -50, max: 50, step: 0.01, unit: "rad/s" }
		],
		overrides
	);
	if (!resolved.ok) return resolved;
	const parameters = resolved.value;
	const inertia = parameterValue(parameters, "momentOfInertia");
	const torque = parameterValue(parameters, "torque");
	const damping = parameterValue(parameters, "damping");
	const initialState: SimulationState = [0, parameterValue(parameters, "initialAngularVelocity")];
	const angularAcceleration = (state: SimulationState): number => (torque - damping * state[1]!) / inertia;
	return ok({
		id: "spin",
		title: "Rotating rigid body",
		description: "A rigid body with a fixed moment of inertia. A constant torque and linear angular damping are optional; set torque to zero for uniform rotation.",
		parameters,
		initialState,
		stateLabels: ["θ", "ω"],
		stateUnits: ["rad", "rad/s"],
		energyLabel: "Rotational kinetic energy",
		energyUnit: "J",
		derivative(state) {
			return [state[1]!, angularAcceleration(state)];
		},
		observables(state) {
			return [
				observable("theta", "Angle", state[0]! / DEG, "°"),
				observable("omega", "Angular velocity", state[1]!, "rad/s"),
				observable("alpha", "Angular acceleration", angularAcceleration(state), "rad/s²"),
				observable("momentum", "Angular momentum", inertia * state[1]!, "kg m²/s"),
				observable("energy", "Rotational kinetic energy", 0.5 * inertia * state[1]! ** 2, "J")
			];
		},
		energy(state) {
			return 0.5 * inertia * state[1]! ** 2;
		},
		validate(state = initialState, time = 0) {
			const issues = validateCommon(parameters, state, ["θ", "ω"], time);
			if (inertia <= 0) issues.push({ severity: "error", code: "SIM_SPIN_INERTIA", message: "The moment of inertia must be positive." });
			return validationOf(issues);
		}
	});
}
function createFluidColumn(overrides: SimulationParameterValues): Result<SimulationModel> {
	const resolved = resolveParameters(
		[
			{ id: "depth", label: "Depth", value: 2, min: 0, max: 100, step: 0.01, unit: "m" },
			{ id: "density", label: "Density", value: 1000, min: 0, max: 20000, step: 1, unit: "kg/m³" },
			{ id: "gravity", label: "Gravity", value: GRAVITY, min: 0.1, max: 30, step: 0.1, unit: "m/s²" },
			{ id: "surfacePressure", label: "Surface pressure", value: 101325, min: 0, max: 2000000, step: 1, unit: "Pa" }
		],
		overrides
	);
	if (!resolved.ok) return resolved;
	const parameters = resolved.value;
	const density = parameterValue(parameters, "density");
	const gravity = parameterValue(parameters, "gravity");
	const surfacePressure = parameterValue(parameters, "surfacePressure");
	const initialState: SimulationState = [parameterValue(parameters, "depth")];
	return ok({
		id: "fluid-column",
		title: "Fluid column pressure",
		description: "Hydrostatic pressure in a stationary fluid. The state is the depth below the free surface; the model is static.",
		parameters,
		initialState,
		stateLabels: ["h"],
		stateUnits: ["m"],
		energyLabel: null,
		energyUnit: null,
		derivative() {
			return [0];
		},
		observables(state) {
			const depth = state[0]!;
			return [
				observable("depth", "Depth", depth, "m"),
				observable("gauge", "Gauge pressure", density * gravity * depth, "Pa", 0),
				observable("pressure", "Absolute pressure", surfacePressure + density * gravity * depth, "Pa", 0)
			];
		},
		energy() {
			return null;
		},
		validate(state = initialState, time = 0) {
			const issues = validateCommon(parameters, state, ["h"], time);
			if (Number.isFinite(state[0] ?? Number.NaN) && state[0]! < 0) {
				issues.push({ severity: "error", code: "SIM_FLUID_DEPTH_NEGATIVE", message: "Depth cannot be negative." });
			}
			if (density < 0) issues.push({ severity: "error", code: "SIM_FLUID_DENSITY", message: "Density cannot be negative." });
			return validationOf(issues);
		}
	});
}
export function createSimulationModel(id: SimulationId, overrides: SimulationParameterValues = {}): Result<SimulationModel> {
	switch (id) {
		case "projectile":
			return createProjectile(overrides);
		case "incline":
			return createIncline(overrides);
		case "spring-oscillator":
			return createSpringOscillator(overrides);
		case "pendulum":
			return createPendulum(overrides);
		case "circular-motion":
			return createCircularMotion(overrides);
		case "spin":
			return createSpin(overrides);
		case "fluid-column":
			return createFluidColumn(overrides);
		default:
			return fail("SIM_UNKNOWN_MODEL", "simulation", `Unknown simulation model "${String(id)}".`);
	}
}
export const SIMULATION_IDS: readonly SimulationId[] = [
	"projectile",
	"incline",
	"spring-oscillator",
	"pendulum",
	"circular-motion",
	"spin",
	"fluid-column"
];
export function listSimulationModels(): readonly SimulationModel[] {
	return SIMULATION_IDS.map((id) => {
		const result = createSimulationModel(id);
		if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`);
		return result.value;
	});
}
