import type { Quantity } from "../units/quantity";

export type ModelKind =
	| "kinematics-1d"
	| "projectile"
	| "inclined-plane"
	| "connected-blocks"
	| "uniform-circular"
	| "mass-spring"
	| "pendulum"
	| "collision-1d"
	| "collision-2d"
	| "rolling-body"
	| "rotating-rigid-body"
	| "fluid-static"
	| "fluid-flow"
	| "energy-system";

export interface ReferenceFrame {
	readonly id: string;
	readonly name: string;
	readonly description: string;
	readonly orientation: string;
	readonly inertial: boolean;
}

export interface CoordinateFrame {
	readonly id: string;
	readonly axes: readonly { readonly name: string; readonly unit: string; readonly positiveDirection: string }[];
	readonly origin: string;
}

export interface Assumption {
	readonly id: string;
	readonly statement: string;
	readonly material: boolean;
}

export interface PhysicalObject {
	readonly id: string;
	readonly label: string;
	readonly kind: "particle" | "rigid-body" | "fluid" | "spring" | "pulley";
	readonly mass?: Quantity;
	readonly position?: Quantity;
	readonly velocity?: Quantity;
	readonly acceleration?: Quantity;
	readonly properties: Readonly<Record<string, Quantity>>;
}

export interface Interaction {
	readonly id: string;
	readonly kind:
		| "contact"
		| "tension"
		| "static-friction"
		| "kinetic-friction"
		| "gravity"
		| "spring"
		| "collision"
		| "normal"
		| "buoyancy"
		| "pressure"
		| "drag";
	readonly between: readonly string[];
	readonly parameters: Readonly<Record<string, Quantity>>;
}

export interface PhysicalSystem {
	readonly id: string;
	readonly title: string;
	readonly modelKind: ModelKind;
	readonly objects: readonly PhysicalObject[];
	readonly interactions: readonly Interaction[];
	readonly assumptions: readonly Assumption[];
	readonly referenceFrame: ReferenceFrame;
	readonly coordinateFrame: CoordinateFrame;
	readonly parameters: Readonly<Record<string, Quantity>>;
	readonly modelDescription: string;
}

export interface ValidationFinding {
	readonly severity: "error" | "warning";
	readonly code: string;
	readonly message: string;
}

export interface ModelEvaluation {
	readonly valid: boolean;
	readonly findings: readonly ValidationFinding[];
	readonly assumptions: readonly string[];
}

export interface Vector2 {
	readonly x: number;
	readonly y: number;
}

export function vector2(x: number, y: number): Vector2 {
	return { x, y };
}

export function magnitude(v: Vector2): number {
	return Math.hypot(v.x, v.y);
}

export function angleOf(v: Vector2): number {
	return Math.atan2(v.y, v.x);
}

export function addVectors(a: Vector2, b: Vector2): Vector2 {
	return { x: a.x + b.x, y: a.y + b.y };
}

export function scaleVector(v: Vector2, scale: number): Vector2 {
	return { x: v.x * scale, y: v.y * scale };
}

export const GRAVITY = 9.8;
