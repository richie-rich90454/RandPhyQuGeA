import { Rational } from "../core/rational";
import { fail, ok, type Result } from "../core/result";
import { add, mul, type Expr } from "./ast";
import { differentiate } from "./calculus";
import { evaluate } from "./evaluate";
import { simplify, simplifyPow, substitute } from "./simplify";

export type LimitPoint = number | "infinity" | "-infinity";

export function limit(expr: Expr, variable: string, point: LimitPoint): Result<number> {
	if (point === "infinity" || point === "-infinity") return limitAtInfinity(expr, variable, point === "infinity" ? 1 : -1);
	const simplified = simplify(expr);
	const direct = evaluate(simplified, { [variable]: point });
	if (direct.ok && Number.isFinite(direct.value)) return direct;

	const fraction = asFraction(simplified);
	if (fraction) {
		let numerator = fraction.numerator;
		let denominator = fraction.denominator;
		for (let iteration = 0; iteration < 5; iteration++) {
			const numeratorValue = evaluate(numerator, { [variable]: point });
			const denominatorValue = evaluate(denominator, { [variable]: point });
			if (denominatorValue.ok && Math.abs(denominatorValue.value) > 1e-14) {
				const value = numeratorValue.ok ? numeratorValue.value / denominatorValue.value : Number.NaN;
				if (Number.isFinite(value)) return ok(value);
			}
			if (!numeratorValue.ok || !denominatorValue.ok || Math.abs(numeratorValue.value) > 1e-9 || Math.abs(denominatorValue.value) > 1e-9) {
				break;
			}
			numerator = simplify(differentiate(numerator, variable));
			denominator = simplify(differentiate(denominator, variable));
		}
	}

	const fromLeft = approach(expr, variable, point, -1);
	const fromRight = approach(expr, variable, point, 1);
	if (fromLeft === null || fromRight === null) {
		return fail(
			"MATH_LIMIT_UNDETERMINED",
			"mathematics",
			"The limit could not be determined by symbolic or two-sided numerical analysis.",
			"Numeric sampling did not converge from both sides."
		);
	}
	const scale = Math.max(1, Math.abs(fromLeft), Math.abs(fromRight));
	if (Math.abs(fromLeft - fromRight) > 1e-6 * scale) {
		return fail(
			"MATH_LIMIT_DISCONTINUITY",
			"mathematics",
			"The left and right limits differ, so the two-sided limit does not exist.",
			`Left: ${fromLeft}. Right: ${fromRight}.`
		);
	}
	return ok((fromLeft + fromRight) / 2);
}

function approach(expr: Expr, variable: string, point: number, direction: 1 | -1): number | null {
	let previous: number | null = null;
	for (const distance of [1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7]) {
		const value = substitute(expr, variable, { kind: "num", value: Rational.parse(String(point + direction * distance))! });
		const evaluated = evaluate(value);
		if (!evaluated.ok || !Number.isFinite(evaluated.value)) return null;
		if (previous !== null) {
			const difference = Math.abs(evaluated.value - previous);
			const scale = Math.max(1, Math.abs(evaluated.value));
			if (difference < 1e-6 * scale) return evaluated.value;
		}
		previous = evaluated.value;
	}
	return previous;
}

function limitAtInfinity(expr: Expr, variable: string, sign: 1 | -1): Result<number> {
	const values: number[] = [];
	for (const magnitude of [1e4, 1e5, 1e6, 1e7]) {
		const evaluated = evaluate(expr, { [variable]: sign * magnitude });
		if (!evaluated.ok) continue;
		values.push(evaluated.value);
	}
	if (values.length < 2) {
		return fail("MATH_LIMIT_UNDETERMINED", "mathematics", "The limit at infinity could not be evaluated.");
	}
	const last = values[values.length - 1]!;
	const previous = values[values.length - 2]!;
	if (!Number.isFinite(last) && last > 0) return ok(Number.POSITIVE_INFINITY);
	if (!Number.isFinite(last) && last < 0) return ok(Number.NEGATIVE_INFINITY);
	const scale = Math.max(1, Math.abs(last));
	if (Math.abs(last - previous) < 1e-5 * scale) return ok(last);
	return fail(
		"MATH_LIMIT_DIVERGES",
		"mathematics",
		"The expression does not appear to approach a finite limit.",
		`Successive values were ${previous} and ${last}.`
	);
}

export function asFraction(expr: Expr): { numerator: Expr; denominator: Expr } | null {
	switch (expr.kind) {
		case "num":
		case "sym":
			return { numerator: expr, denominator: { kind: "num", value: Rational.ONE } };
		case "add": {
			let numerator: Expr = { kind: "num", value: Rational.ZERO };
			let denominator: Expr = { kind: "num", value: Rational.ONE };
			for (const term of expr.terms) {
				const part = asFraction(term);
				if (!part) return null;
				numerator = simplify(add(mul(numerator, part.denominator), mul(part.numerator, denominator)));
				denominator = simplify(mul(denominator, part.denominator));
			}
			return { numerator, denominator };
		}
		case "mul": {
			let numerator: Expr = { kind: "num", value: Rational.ONE };
			let denominator: Expr = { kind: "num", value: Rational.ONE };
			for (const factor of expr.factors) {
				const part = asFraction(factor);
				if (!part) return null;
				numerator = simplify(mul(numerator, part.numerator));
				denominator = simplify(mul(denominator, part.denominator));
			}
			return { numerator, denominator };
		}
		case "pow": {
			if (expr.exp.kind === "num" && expr.exp.value.isInteger() && expr.exp.value.sign() < 0) {
				const positive = expr.exp.value.neg();
				const denominator = simplifyPow(expr.base, { kind: "num", value: positive });
				return { numerator: { kind: "num", value: Rational.ONE }, denominator };
			}
			const inner = asFraction(expr.base);
			if (!inner) return null;
			if (expr.exp.kind === "num" && expr.exp.value.isInteger() && expr.exp.value.n >= 0n && expr.exp.value.n <= 12n) {
				return {
					numerator: simplifyPow(inner.numerator, expr.exp),
					denominator: simplifyPow(inner.denominator, expr.exp)
				};
			}
			return null;
		}
		case "fn":
			return { numerator: expr, denominator: { kind: "num", value: Rational.ONE } };
		case "eq":
		case "piecewise":
			return null;
	}
}


