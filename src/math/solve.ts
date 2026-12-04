import { Rational } from "../core/rational";
import { add, div, eq, mul, neg, num, ONE, pow, sub, ZERO, type Expr } from "./ast";
import { evaluate } from "./evaluate";
import { polynomialCoefficients, simplify } from "./simplify";

export type SolveStatus = "unique" | "none" | "infinite" | "unsupported";

export interface SolveResult {
	readonly status: SolveStatus;
	readonly solutions: readonly Expr[];
	readonly detail?: string;
}

export function solveForEquation(equation: Expr, variable: string): SolveResult {
	if (equation.kind !== "eq") {
		return { status: "unsupported", solutions: [], detail: "An equation is required." };
	}
	const difference = simplify(sub(equation.left, equation.right));
	const coefficients = polynomialCoefficients(difference, variable);
	if (!coefficients) {
		return { status: "unsupported", solutions: [], detail: "The equation is not polynomial in the requested variable." };
	}
	let degree = 0;
	for (const [power, coefficient] of coefficients) {
		if (!(coefficient.kind === "num" && coefficient.value.isZero())) degree = Math.max(degree, power);
	}
	const constant = coefficients.get(0) ?? ZERO;
	if (degree === 0) {
		if (constant.kind === "num" && constant.value.isZero()) {
			return { status: "infinite", solutions: [], detail: "The equation holds for every value." };
		}
		return { status: "none", solutions: [], detail: "The equation is a contradiction." };
	}
	if (degree === 1) {
		const a = coefficients.get(1) ?? ZERO;
		return { status: "unique", solutions: [simplify(div(neg(constant), a))] };
	}
	if (degree === 2) {
		const a = coefficients.get(2) ?? ZERO;
		const b = coefficients.get(1) ?? ZERO;
		const c = constant;
		const discriminant = simplify(sub(mul(b, b), mul(num(4), a, c)));
		if (discriminant.kind === "num") {
			if (discriminant.value.sign() < 0) {
				return { status: "none", solutions: [], detail: "The discriminant is negative, so there are no real solutions." };
			}
			if (discriminant.value.isZero()) {
				return { status: "unique", solutions: [simplify(div(neg(b), mul(num(2), a)))] };
			}
		}
		const root = pow(discriminant, num(Rational.HALF));
		const denominator = simplify(mul(num(2), a));
		return {
			status: "unique",
			solutions: [simplify(div(add(neg(b), root), denominator)), simplify(div(sub(neg(b), root), denominator))]
		};
	}
	return {
		status: "unsupported",
		solutions: [],
		detail: `Polynomial equations of degree ${degree} are not solved by the symbolic engine yet.`
	};
}

export function solveForValue(equation: Expr, variable: string): SolveResult {
	const result = solveForEquation(equation, variable);
	if (result.status !== "unique") return result;
	const numeric = result.solutions
		.map((solution) => evaluate(solution, {}))
		.filter((value) => value.ok)
		.map((value) => value.value);
	if (numeric.length !== result.solutions.length) {
		return { ...result, detail: "The symbolic solutions could not all be evaluated numerically." };
	}
	return result;
}

export type LinearStatus = "unique" | "none" | "infinite" | "unsupported";

export interface LinearSystemResult {
	readonly status: LinearStatus;
	readonly values?: Readonly<Record<string, Rational>>;
	readonly detail?: string;
}

export function solveLinearSystem(
	equations: readonly { left: Expr; right: Expr }[],
	variables: readonly string[]
): LinearSystemResult {
	const rows: Rational[][] = [];
	for (const equation of equations) {
		const difference = simplify(sub(equation.left, equation.right));
		const row: Rational[] = [];
		for (const variable of variables) {
			const coefficients = polynomialCoefficients(difference, variable);
			if (!coefficients) return { status: "unsupported", detail: "The system is not linear in the requested variables." };
			for (const [degree, coefficient] of coefficients) {
				if (degree > 1) return { status: "unsupported", detail: "The system contains nonlinear terms." };
				if (degree === 1 && coefficient.kind !== "num") {
					return { status: "unsupported", detail: "The system contains products between different variables." };
				}
			}
			const linear = coefficients.get(1);
			row.push(linear && linear.kind === "num" ? linear.value : Rational.ZERO);
		}
		const evaluated = evaluate(difference, Object.fromEntries(variables.map((name) => [name, 0])));
		if (!evaluated.ok) return { status: "unsupported", detail: "The constant term could not be evaluated." };
		row.push(Rational.of(evaluated.value).neg());
		rows.push(row);
	}

	const n = variables.length;
	if (rows.length === 0) return { status: "infinite", detail: "No equations were provided." };
	if (rows.length < n) return { status: "infinite", detail: "There are fewer equations than variables." };

	for (let column = 0; column < n; column++) {
		let pivot = -1;
		for (let row = column; row < rows.length; row++) {
			if (!rows[row]![column]!.isZero()) {
				pivot = row;
				break;
			}
		}
		if (pivot < 0) continue;
		const temporary = rows[column]!;
		rows[column] = rows[pivot]!;
		rows[pivot] = temporary;
		const pivotValue = rows[column]![column]!;
		rows[column] = rows[column]!.map((value) => value.div(pivotValue));
		for (let row = 0; row < rows.length; row++) {
			if (row === column) continue;
			const factor = rows[row]![column]!;
			if (factor.isZero()) continue;
			rows[row] = rows[row]!.map((value, index) => value.sub(factor.mul(rows[column]![index]!)));
		}
	}

	const values: Record<string, Rational> = {};
	for (let row = 0; row < rows.length; row++) {
		let pivotColumn = -1;
		for (let column = 0; column < n; column++) {
			if (!rows[row]![column]!.isZero()) {
				pivotColumn = column;
				break;
			}
		}
		if (pivotColumn < 0) {
			if (!rows[row]![n]!.isZero()) return { status: "none", detail: "The system is inconsistent." };
			continue;
		}
		if (!rows[row]![pivotColumn]!.eq(Rational.ONE)) {
			return { status: "unsupported", detail: "The system could not be reduced cleanly." };
		}
		values[variables[pivotColumn]!] = rows[row]![n]!;
	}
	if (Object.keys(values).length < n) {
		return { status: "infinite", detail: "The system has free variables." };
	}
	return { status: "unique", values };
}

export function solve(equation: string, variable: string, parse: (text: string) => Expr): SolveResult {
	return solveForEquation(parse(equation), variable);
}

export const solveUtilities = { eq, ONE };
