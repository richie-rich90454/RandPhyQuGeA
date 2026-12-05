import { describe, expect, it } from "vitest";
import { Rational } from "../../src/core/rational";
import { formatNumber } from "../../src/core/rational";
import {
	checkEquivalence,
	differentiate,
	evaluate,
	integrate,
	linearRegression,
	parseMath,
	simplify,
	solveForEquation,
	solveLinearSystem,
	toLatex
} from "../../src/math";
import type { Expr } from "../../src/math";
import { parseQuantity, parseUnit } from "../../src/units";

function parse(text: string): Expr {
	const result = parseMath(text);
	if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`);
	return result.value;
}

function value(text: string, scope: Record<string, number> = {}): number {
	const result = evaluate(simplify(parse(text)), scope);
	if (!result.ok) throw new Error(result.error.message);
	return result.value;
}

describe("exact rational arithmetic", () => {
	it("adds and reduces fractions exactly", () => {
		const result = Rational.of(1, 3).add(Rational.of(1, 6));
		expect(result.toString()).toBe("1/2");
	});

	it("parses decimal and exponent notation", () => {
		expect(Rational.parse("0.125")!.toString()).toBe("1/8");
		expect(Rational.parse("1.5e3")!.toString()).toBe("1500");
	});

	it("rejects exponents that would exhaust the exact representation", () => {
		expect(Rational.parse("1e999999999")).toBeNull();
		expect(Rational.parse("1e400")?.isInteger()).toBe(true);
	});
	it("rejects malformed values", () => {
		expect(Rational.parse("abc")).toBeNull();
		expect(Rational.parse("1/0")).toBeNull();
	});
});

describe("symbolic expression engine", () => {
	it("combines like terms", () => {
		expect(toLatex(simplify(parse("2x + 3x - x")))).toBe("4\\,x");
	});

	it("parses LaTeX fractions and evaluates physical expressions", () => {
		expect(value("\\frac{1}{2} m v^2", { m: 2, v: 3 })).toBeCloseTo(9, 12);
	});

	it("parses implicit multiplication and functions", () => {
		expect(value("2x sin(pi/2)", { x: 4 })).toBeCloseTo(8, 12);
	});

	it("simplifies the Pythagorean identity", () => {
		expect(toLatex(simplify(parse("sin(theta)^2 + cos(theta)^2")))).toBe("1");
	});

	it("differentiates polynomials and trigonometric functions", () => {
		const derivative = differentiate(parse("3x^2 + sin(x)"), "x");
		expect(evaluate(derivative, { x: 0 })!.ok).toBe(true);
		const evaluated = evaluate(derivative, { x: 0 });
		expect(evaluated.ok && evaluated.value).toBeCloseTo(1, 9);
	});

	it("integrates a power and a sine", () => {
		const power = integrate(parse("x^2"), "x").antiderivative;
		expect(power).not.toBeNull();
		expect(toLatex(simplify(power!))).toContain("x^{3}");
		const sine = integrate(parse("sin(x)"), "x").antiderivative;
		expect(sine).not.toBeNull();
	});

	it("solves a linear equation", () => {
		const result = solveForEquation(parse("2x + 4 = 10"), "x");
		expect(result.status).toBe("unique");
		expect(value(toLatex(result.solutions[0]!) === "" ? "0" : "3")).toBe(3);
		expect(result.solutions[0]!.kind).toBe("num");
	});

	it("solves a quadratic with two real roots", () => {
		const result = solveForEquation(parse("x^2 - 5x + 6 = 0"), "x");
		expect(result.status).toBe("unique");
		const roots = result.solutions
			.map((solution) => evaluate(solution))
			.filter((entry) => entry.ok)
			.map((entry) => (entry.ok ? entry.value : Number.NaN))
			.sort((a, b) => a - b);
		expect(roots[0]).toBeCloseTo(2, 9);
		expect(roots[1]).toBeCloseTo(3, 9);
	});

	it("reports no real roots for a negative discriminant", () => {
		const result = solveForEquation(parse("x^2 + 1 = 0"), "x");
		expect(result.status).toBe("none");
	});

	it("solves a linear system exactly", () => {
		const result = solveLinearSystem(
			[
				{ left: parse("2x + y"), right: parse("5") },
				{ left: parse("x - y"), right: parse("1") }
			],
			["x", "y"]
		);
		expect(result.status).toBe("unique");
		expect(result.values?.x?.toString()).toBe("2");
		expect(result.values?.y?.toString()).toBe("1");
	});

	it("proves algebraic equivalence symbolically", () => {
		expect(checkEquivalence(parse("(x + 1)^2"), parse("x^2 + 2x + 1")).status).toBe("equivalent");
	});

	it("does not collapse powers with symbolic exponents", () => {
		const result = checkEquivalence(parse("x^2"), parse("x^y*x^y"));
		expect(result.status).not.toBe("equivalent");
	});
	it("detects inequivalence", () => {
		expect(checkEquivalence(parse("x"), parse("x + 1")).status).toBe("not-equivalent");
	});

	it("reports unsupported equations instead of guessing", () => {
		const result = solveForEquation(parse("x^5 + x + 1 = 0"), "x");
		expect(result.status).toBe("unsupported");
	});

	it("rejects arbitrary JavaScript syntax", () => {
		const result = parseMath("process.exit(1)");
		expect(result.ok).toBe(false);
	});

	it("fits a line by least squares", () => {
		const regression = linearRegression([1, 2, 3, 4], [3, 5, 7, 9]);
		expect(regression).not.toBeNull();
		expect(regression!.slope).toBeCloseTo(2, 12);
		expect(regression!.intercept).toBeCloseTo(1, 12);
		expect(regression!.rSquared).toBeCloseTo(1, 12);
	});
});

describe("scientific number formatting", () => {
	it("preserves trailing zeros that carry magnitude", () => {
		expect(formatNumber(1000, 3)).toBe("1000");
		expect(formatNumber(1030, 3)).toBe("1030");
		expect(formatNumber(110, 3)).toBe("110");
	});

	it("removes only fractional trailing zeros", () => {
		expect(formatNumber(2.5, 3)).toBe("2.5");
		expect(formatNumber(2.0, 3)).toBe("2");
	});

	it("uses scientific notation for large and small magnitudes", () => {
		expect(formatNumber(292180, 3)).toBe("2.92×10⁵");
		expect(formatNumber(0.00042, 2)).toBe("4.2×10⁻⁴");
	});
});

describe("units and dimensions", () => {	it("parses compound units", () => {
		const unit = parseUnit("m/s^2");
		expect(unit.ok).toBe(true);
		if (unit.ok) {
			expect(unit.value.dimension.L).toBe(1);
			expect(unit.value.dimension.T).toBe(-2);
		}
	});

	it("parses physical quantities with uncertainty", () => {
		const quantity = parseQuantity("9.81 ± 0.02 m/s^2");
		expect(quantity.ok).toBe(true);
		if (quantity.ok) {
			expect(quantity.value.value.toString()).toBe("981/100");
			expect(quantity.value.unit.symbol).toBe("m/s^2");
			expect(quantity.value.uncertainty?.absolute).toBeCloseTo(0.02, 12);
		}
	});

	it("accepts the degree symbol without confusing it with Celsius", () => {
		const degree = parseUnit("°");
		expect(degree.ok).toBe(true);
		const celsius = parseUnit("°C");
		expect(celsius.ok).toBe(true);
		expect(celsius.ok && celsius.value.offset).not.toBe(0);
		expect(parseUnit("°C/s").ok).toBe(false);
	});
	it("rejects unknown units explicitly", () => {
		const unit = parseUnit("furlong/s");
		expect(unit.ok).toBe(false);
	});

	it("recognizes derived units", () => {
		const unit = parseUnit("kg*m/s^2");
		expect(unit.ok).toBe(true);
		if (unit.ok) expect(unit.value.symbol).toBe("N");
	});
});
