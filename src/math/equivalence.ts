import { add, sub, symbolsIn, type Expr } from "./ast";
import { evaluate } from "./evaluate";
import { expand, simplify } from "./simplify";

export type EquivalenceStatus = "equivalent" | "not-equivalent" | "undetermined";

export interface EquivalenceResult {
	readonly status: EquivalenceStatus;
	readonly method: "symbolic" | "expansion" | "sampling" | "none";
	readonly detail?: string;
}

export function checkEquivalence(left: Expr, right: Expr): EquivalenceResult {
	const difference = sub(left, right);
	if (isZeroExpression(simplify(difference))) {
		return { status: "equivalent", method: "symbolic" };
	}
	if (isZeroExpression(simplify(expand(difference)))) {
		return { status: "equivalent", method: "expansion" };
	}

	const variables = [...new Set([...symbolsIn(left), ...symbolsIn(right)])];
	if (variables.length === 0) {
		const a = evaluate(left);
		const b = evaluate(right);
		if (a.ok && b.ok) {
			return {
				status: Math.abs(a.value - b.value) < 1e-9 * Math.max(1, Math.abs(a.value), Math.abs(b.value)) ? "equivalent" : "not-equivalent",
				method: "sampling"
			};
		}
		return { status: "undetermined", method: "none", detail: "One side is not numerically defined." };
	}
	if (variables.length > 6) {
		return { status: "undetermined", method: "none", detail: "Too many free symbols for a safe equivalence check." };
	}

	const points = samplePoints(variables.length);
	let compared = 0;
	for (const point of points) {
		const scope = Object.fromEntries(variables.map((variable, index) => [variable, point[index]!]));
		const a = evaluate(left, scope);
		const b = evaluate(right, scope);
		if (!a.ok || !b.ok) continue;
		compared++;
		const scale = Math.max(1, Math.abs(a.value), Math.abs(b.value));
		if (Math.abs(a.value - b.value) > 1e-8 * scale) {
			return { status: "not-equivalent", method: "sampling", detail: `Values differ near the sample point ${formatPoint(variables, point)}.` };
		}
	}
	if (compared >= 6) {
		return {
			status: "undetermined",
			method: "sampling",
			detail: "The expressions agree at sampled points, but a symbolic proof was not established."
		};
	}
	return { status: "undetermined", method: "none", detail: "Not enough defined sample points were available." };
}

function isZeroExpression(expr: Expr): boolean {
	return expr.kind === "num" && expr.value.isZero();
}

function samplePoints(count: number): number[][] {
	const base = [0.31, 0.77, 1.29, 1.93, 2.57, 3.11];
	const points: number[][] = [];
	for (let row = 0; row < 12; row++) {
		const point: number[] = [];
		for (let column = 0; column < count; column++) {
			point.push(base[(row + column * 2) % base.length]! + row * 0.37);
		}
		points.push(point);
	}
	return points;
}

function formatPoint(variables: readonly string[], point: readonly number[]): string {
	return variables.map((variable, index) => `${variable}=${point[index]!.toFixed(3)}`).join(", ");
}

export const equivalenceUtilities = { add };
