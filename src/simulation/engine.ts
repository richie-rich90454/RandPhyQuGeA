import { rk4Step } from "../math/numerical";
import type {
	SimulationEvent,
	SimulationModel,
	SimulationSnapshot,
	SimulationState
} from "./types";
export interface SimulationControllerOptions {
	readonly fixedDt?: number;
	readonly dt?: number;
	readonly speed?: number;
	readonly maxSubsteps?: number;
	readonly maxTime?: number;
}
export interface SimulationRunOptions {
	readonly duration: number;
	readonly dt?: number;
	readonly sampleInterval?: number;
	readonly maxSteps?: number;
}
export interface SimulationSample {
	readonly time: number;
	readonly state: SimulationState;
}
export interface SimulationRunResult {
	readonly samples: readonly SimulationSample[];
	readonly finalState: SimulationState;
	readonly finalTime: number;
	readonly steps: number;
	readonly event: SimulationEvent | null;
}
export interface ConservationCheck {
	readonly initial: number;
	readonly final: number;
	readonly finalDrift: number;
	readonly maxDrift: number;
	readonly relativeDrift: number;
	readonly tolerance: number;
	readonly conserved: boolean;
}
const DEFAULT_FIXED_DT = 1 / 240;
const DEFAULT_SPEED = 1;
const DEFAULT_MAX_SUBSTEPS = 2400;
const DEFAULT_MAX_TIME = 3600;
function assertPositive(value: number, name: string): void {
	if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive finite number.`);
}
function describeFailure(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}
export class SimulationController {
	readonly model: SimulationModel;
	readonly fixedDt: number;
	private currentState: number[];
	private currentTime = 0;
	private isRunning = false;
	private currentSpeed: number;
	private accumulator = 0;
	private completedSteps = 0;
	private lastEvent: SimulationEvent | null = null;
	private readonly maxSubsteps: number;
	private readonly maxTime: number;
	constructor(model: SimulationModel, options: SimulationControllerOptions = {}) {
		const fixedDt = options.fixedDt ?? options.dt ?? DEFAULT_FIXED_DT;
		const speed = options.speed ?? DEFAULT_SPEED;
		const maxSubsteps = options.maxSubsteps ?? DEFAULT_MAX_SUBSTEPS;
		const maxTime = options.maxTime ?? DEFAULT_MAX_TIME;
		assertPositive(fixedDt, "fixedDt");
		if (fixedDt > 0.25) throw new RangeError("fixedDt must be at most 0.25 s for stable integration.");
		assertPositive(speed, "speed");
		if (!Number.isInteger(maxSubsteps) || maxSubsteps < 1) throw new RangeError("maxSubsteps must be a positive integer.");
		if (!(maxTime > 0)) throw new RangeError("maxTime must be positive.");
		const initialValidation = model.validate(model.initialState, 0);
		if (!initialValidation.valid) {
			const messages = initialValidation.issues.filter((issue) => issue.severity === "error").map((issue) => issue.message);
			throw new Error(`Cannot start simulation: ${messages.join(" ")}`);
		}
		this.model = model;
		this.fixedDt = fixedDt;
		this.currentSpeed = speed;
		this.maxSubsteps = maxSubsteps;
		this.maxTime = maxTime;
		this.currentState = model.initialState.slice();
	}
	get state(): SimulationState {
		return this.currentState.slice();
	}
	get time(): number {
		return this.currentTime;
	}
	get running(): boolean {
		return this.isRunning;
	}
	get speed(): number {
		return this.currentSpeed;
	}
	get steps(): number {
		return this.completedSteps;
	}
	get stepCount(): number {
		return this.completedSteps;
	}
	get event(): SimulationEvent | null {
		return this.lastEvent;
	}
	get canStart(): boolean {
		return this.lastEvent === null;
	}
	start(): boolean {
		if (this.lastEvent) return false;
		this.isRunning = true;
		return true;
	}
	pause(): void {
		this.isRunning = false;
	}
	setSpeed(value: number): void {
		assertPositive(value, "speed");
		if (value > 50) throw new RangeError("speed must be at most 50.");
		this.currentSpeed = value;
	}
	reset(state?: SimulationState): void {
		const nextState = state ? state.slice() : this.model.initialState.slice();
		const validation = this.model.validate(nextState, 0);
		if (!validation.valid) {
			const messages = validation.issues.filter((issue) => issue.severity === "error").map((issue) => issue.message);
			throw new Error(`Cannot reset simulation: ${messages.join(" ")}`);
		}
		this.currentState = nextState;
		this.currentTime = 0;
		this.accumulator = 0;
		this.completedSteps = 0;
		this.lastEvent = null;
		this.isRunning = false;
	}
	step(count = 1): SimulationSnapshot {
		const requested = Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 1;
		for (let index = 0; index < requested; index++) {
			if (this.lastEvent) break;
			this.performStep();
		}
		return this.snapshot();
	}
	singleStep(count = 1): SimulationSnapshot {
		return this.step(count);
	}
	advance(realSeconds: number): number {
		if (!this.isRunning || this.lastEvent) return 0;
		if (!Number.isFinite(realSeconds) || realSeconds <= 0) return 0;
		const budget = Math.min(realSeconds, (this.maxSubsteps * this.fixedDt) / this.currentSpeed);
		this.accumulator += budget * this.currentSpeed;
		let steps = 0;
		while (this.accumulator + 1e-12 >= this.fixedDt && steps < this.maxSubsteps) {
			this.accumulator -= this.fixedDt;
			this.performStep();
			steps++;
			if (this.lastEvent) {
				this.accumulator = 0;
				break;
			}
		}
		if (steps >= this.maxSubsteps) this.accumulator = 0;
		return steps;
	}
	snapshot(): SimulationSnapshot {
		return {
			state: this.state,
			time: this.currentTime,
			running: this.isRunning,
			speed: this.currentSpeed,
			fixedDt: this.fixedDt,
			stepCount: this.completedSteps,
			event: this.lastEvent,
			energy: this.model.energy(this.currentState),
			observables: this.model.observables(this.currentState, this.currentTime),
			validation: this.model.validate(this.currentState, this.currentTime)
		};
	}
	private performStep(): void {
		const previous = this.currentState;
		let next: number[];
		try {
			next = rk4Step(previous, this.currentTime, this.fixedDt, (state, time) => this.model.derivative(state, time));
		} catch (error) {
			this.fail("numerical-error", `The integrator failed: ${describeFailure(error)}`, previous, this.currentTime);
			return;
		}
		if (next.length !== previous.length || !next.every((value) => Number.isFinite(value))) {
			this.fail("numerical-error", "The integrator produced a non-finite state.", previous, this.currentTime);
			return;
		}
		const event = this.model.detectEvent?.(previous, next, this.currentTime, this.fixedDt) ?? null;
		if (event) {
			this.currentState = event.state.slice();
			this.currentTime = event.time;
			this.completedSteps++;
			this.lastEvent = event;
			this.isRunning = false;
			return;
		}
		const nextTime = this.currentTime + this.fixedDt;
		this.currentState = next;
		this.currentTime = nextTime;
		this.completedSteps++;
		const validation = this.model.validate(next, nextTime);
		if (!validation.valid) {
			const messages = validation.issues.filter((issue) => issue.severity === "error").map((issue) => issue.message);
			this.lastEvent = {
				kind: "invalid-state",
				message: messages.length > 0 ? messages.join(" ") : "The model reported an invalid state.",
				time: nextTime,
				state: next.slice()
			};
			this.isRunning = false;
			return;
		}
		if (nextTime >= this.maxTime) {
			this.lastEvent = {
				kind: "time-limit",
				message: `The simulation reached its ${this.maxTime.toFixed(1)} s time limit.`,
				time: nextTime,
				state: next.slice()
			};
			this.isRunning = false;
		}
	}
	private fail(kind: SimulationEvent["kind"], message: string, state: SimulationState, time: number): void {
		this.lastEvent = { kind, message, time, state: state.slice() };
		this.isRunning = false;
		this.accumulator = 0;
	}
}
export function simulate(model: SimulationModel, options: SimulationRunOptions): SimulationRunResult {
	const dt = options.dt ?? 1 / 240;
	const duration = options.duration;
	if (!Number.isFinite(duration) || duration < 0) throw new RangeError("duration must be a non-negative finite number.");
	assertPositive(dt, "dt");
	if (dt > 0.25) throw new RangeError("dt must be at most 0.25 s for stable integration.");
	const requestedSteps = Math.max(0, Math.ceil(duration / dt - 1e-12));
	const stepLimit = options.maxSteps ?? requestedSteps;
	if (!Number.isInteger(stepLimit) || stepLimit < 0) throw new RangeError("maxSteps must be a non-negative integer.");
	const sampleInterval = options.sampleInterval ?? dt;
	assertPositive(sampleInterval, "sampleInterval");
	const sampleEvery = Math.max(1, Math.round(sampleInterval / dt));
	const controller = new SimulationController(model, {
		fixedDt: dt,
		maxSubsteps: Math.max(1, Math.min(stepLimit, 1000000)),
		maxTime: Number.POSITIVE_INFINITY
	});
	controller.start();
	const samples: SimulationSample[] = [{ time: 0, state: model.initialState.slice() }];
	const steps = Math.min(requestedSteps, stepLimit);
	for (let index = 0; index < steps; index++) {
		controller.step();
		if ((index + 1) % sampleEvery === 0 || index === steps - 1 || controller.event) {
			samples.push({ time: controller.time, state: controller.state });
		}
		if (controller.event) break;
	}
	return {
		samples,
		finalState: controller.state,
		finalTime: controller.time,
		steps: controller.steps,
		event: controller.event
	};
}
export function checkEnergyConservation(model: SimulationModel, states: readonly SimulationState[], tolerance = 1e-6): ConservationCheck | null {
	if (model.energyUnit === null || states.length < 2) return null;
	const energies: number[] = [];
	for (const state of states) {
		const energy = model.energy(state);
		if (energy === null || !Number.isFinite(energy)) return null;
		energies.push(energy);
	}
	const initial = energies[0]!;
	const final = energies[energies.length - 1]!;
	const scale = Math.max(Math.abs(initial), Math.abs(final), 1e-12);
	const finalDrift = Math.abs(final - initial);
	const maxDrift = energies.reduce((maximum, energy) => Math.max(maximum, Math.abs(energy - initial)), 0);
	const relativeDrift = maxDrift / scale;
	return {
		initial,
		final,
		finalDrift,
		maxDrift,
		relativeDrift,
		tolerance,
		conserved: relativeDrift <= tolerance
	};
}
