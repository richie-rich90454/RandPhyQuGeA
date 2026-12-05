import { describe, expect, it } from "vitest";
import {
	Complex,
	addIntervals,
	contains,
	divideIntervals,
	interval,
	lnInterval,
	multiplyIntervals,
	polynomialRoots,
	powerInterval,
	realPolynomialRoots,
	sqrtInterval
} from "../../src/math";

describe("complex arithmetic", () => {
	it("multiplies and divides complex numbers", () => {
		const product = new Complex(3, 4).mul(new Complex(1, -2));
		expect(product.re).toBe(11);
		expect(product.im).toBe(-2);
		const quotient = product.div(new Complex(1, -2));
		expect(quotient.re).toBeCloseTo(3, 12);
		expect(quotient.im).toBeCloseTo(4, 12);
	});

	it("computes roots of negative and complex values", () => {
		expect(new Complex(-4, 0).sqrt().equals(new Complex(0, 2))).toBe(true);
		const roots = Complex.nthRoots(new Complex(-1, 0), 2);
		expect(roots.some((root) => root.equals(new Complex(0, 1)))).toBe(true);
		expect(roots.some((root) => root.equals(new Complex(0, -1)))).toBe(true);
	});

	it("satisfies Euler's identity within numerical tolerance", () => {
		const value = Complex.exp(new Complex(0, Math.PI));
		expect(value.re).toBeCloseTo(-1, 12);
		expect(value.im).toBeCloseTo(0, 12);
	});

	it("computes complex logarithms and powers", () => {
		const value = new Complex(0, 1).pow(new Complex(2, 0));
		expect(value.re).toBeCloseTo(-1, 12);
		expect(value.im).toBeCloseTo(0, 12);
	});
});

describe("interval arithmetic", () => {
	it("adds, multiplies, and divides intervals", () => {
		expect(addIntervals(interval(-2, 3), interval(1, 4))).toEqual({ low: -1, high: 7 });
		expect(multiplyIntervals(interval(-2, 3), interval(1, 4))).toEqual({ low: -8, high: 12 });
		expect(divideIntervals(interval(1, 2), interval(2, 4))).toEqual({ low: 0.25, high: 1 });
		expect(divideIntervals(interval(1, 2), interval(-1, 1))).toBeNull();
	});

	it("handles powers, square roots, and logarithms", () => {
		expect(powerInterval(interval(-2, 3), 2)).toEqual({ low: 0, high: 9 });
		expect(sqrtInterval(interval(4, 9))).toEqual({ low: 2, high: 3 });
		expect(lnInterval(interval(0, 1))).toBeNull();
		expect(contains(interval(1, 2), 1.5)).toBe(true);
	});
});

describe("polynomial roots", () => {
	it("finds all roots of a cubic with real roots", () => {
		const result = realPolynomialRoots([1, -6, 11, -6]);
		expect(result.converged).toBe(true);
		expect(result.roots.map((root) => Math.round(root))).toEqual([1, 2, 3]);
	});

	it("finds complex roots and reports residuals", () => {
		const result = polynomialRoots([1, 0, 0, 1]);
		expect(result.degree).toBe(3);
		expect(result.converged).toBe(true);
		expect(result.roots.length).toBe(3);
		expect(result.residual).toBeLessThan(1e-6);
	});
});
