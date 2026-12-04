export type Vector = readonly number[];

export function vector(...components: number[]): Vector {
	return components;
}

export function dimensionOf(a: Vector, b: Vector): void {
	if (a.length !== b.length) throw new Error(`Vector dimensions differ: ${a.length} and ${b.length}.`);
}

export function addVectors(a: Vector, b: Vector): number[] {
	dimensionOf(a, b);
	return a.map((value, index) => value + b[index]!);
}

export function subtractVectors(a: Vector, b: Vector): number[] {
	dimensionOf(a, b);
	return a.map((value, index) => value - b[index]!);
}

export function scaleVector(a: Vector, scale: number): number[] {
	return a.map((value) => value * scale);
}

export function dot(a: Vector, b: Vector): number {
	dimensionOf(a, b);
	return a.reduce((total, value, index) => total + value * b[index]!, 0);
}

export function cross(a: Vector, b: Vector): number[] {
	if (a.length !== 3 || b.length !== 3) throw new Error("The cross product is defined for three-dimensional vectors.");
	return [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
}

export function norm(a: Vector): number {
	return Math.sqrt(dot(a, a));
}

export function normalize(a: Vector): number[] {
	const length = norm(a);
	if (length === 0) throw new Error("The zero vector has no direction.");
	return scaleVector(a, 1 / length);
}

export function angleBetween(a: Vector, b: Vector): number {
	const denominator = norm(a) * norm(b);
	if (denominator === 0) throw new Error("The angle is undefined for a zero vector.");
	const ratio = Math.max(-1, Math.min(1, dot(a, b) / denominator));
	return Math.acos(ratio);
}

export function fromPolar(magnitude: number, angleRadians: number): number[] {
	return [magnitude * Math.cos(angleRadians), magnitude * Math.sin(angleRadians)];
}

export function toPolar(a: Vector): { magnitude: number; angleRadians: number } {
	if (a.length !== 2) throw new Error("Polar conversion is defined for two-dimensional vectors.");
	return { magnitude: Math.hypot(a[0]!, a[1]!), angleRadians: Math.atan2(a[1]!, a[0]!) };
}

export function projectOnto(a: Vector, b: Vector): number[] {
	const lengthSquared = dot(b, b);
	if (lengthSquared === 0) throw new Error("Cannot project onto the zero vector.");
	return scaleVector(b, dot(a, b) / lengthSquared);
}

export function isZeroVector(a: Vector, tolerance = 1e-12): boolean {
	return a.every((value) => Math.abs(value) <= tolerance);
}
