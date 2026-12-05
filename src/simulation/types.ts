export type SimulationId =
	| "projectile"
	| "incline"
	| "spring-oscillator"
	| "pendulum"
	| "circular-motion"
	| "spin"
	| "fluid-column";
export interface SimulationParameter {
	readonly id: string;
	readonly label: string;
	readonly value: number;
	readonly min: number;
	readonly max: number;
	readonly step: number;
	readonly unit: string;
	readonly description?: string;
}
export type SimulationParameterValues = Readonly<Record<string, number>>;
export interface SimulationIssue {
	readonly severity: "error" | "warning";
	readonly code: string;
	readonly message: string;
}
export interface SimulationValidation {
	readonly valid: boolean;
	readonly issues: readonly SimulationIssue[];
}
export interface SimulationObservable {
	readonly id: string;
	readonly label: string;
	readonly value: number;
	readonly unit: string;
	readonly digits: number;
}
export type SimulationObservables = readonly SimulationObservable[];
export type SimulationState = readonly number[];
export type SimulationEventKind =
	| "ground-impact"
	| "incline-end"
	| "incline-rest"
	| "numerical-error"
	| "invalid-state"
	| "time-limit";
export interface SimulationEvent {
	readonly kind: SimulationEventKind;
	readonly message: string;
	readonly time: number;
	readonly state: SimulationState;
}
export interface SimulationModel {
	readonly id: SimulationId;
	readonly title: string;
	readonly description: string;
	readonly parameters: readonly SimulationParameter[];
	readonly initialState: SimulationState;
	readonly stateLabels: readonly string[];
	readonly stateUnits: readonly string[];
	readonly energyLabel: string | null;
	readonly energyUnit: string | null;
	derivative(state: SimulationState, time: number): SimulationState;
	observables(state: SimulationState, time?: number): SimulationObservables;
	energy(state: SimulationState): number | null;
	validate(state?: SimulationState, time?: number): SimulationValidation;
	detectEvent?(previous: SimulationState, next: SimulationState, time: number, dt: number): SimulationEvent | null;
}
export interface SimulationSnapshot {
	readonly state: SimulationState;
	readonly time: number;
	readonly running: boolean;
	readonly speed: number;
	readonly fixedDt: number;
	readonly stepCount: number;
	readonly event: SimulationEvent | null;
	readonly energy: number | null;
	readonly observables: SimulationObservables;
	readonly validation: SimulationValidation;
}
