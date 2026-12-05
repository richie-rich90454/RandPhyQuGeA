import { describe, expect, it } from "vitest";
import {
	addVectors,
	cross,
	determinant,
	dot,
	eigenvalues2x2,
	inverse,
	limit,
	multiplyMatrices,
	parseMath,
	norm,
	normalize,
	toPolar
} from "../../src/math";

function parse(text: string) {
	const result = parseMath(text);
	if (!result.ok) throw new Error(result.error.message);
	return result.value;
}

describe("limits", () => {
	it("evaluates a continuous limit by substitution", () => {
		const result = limit(parse("x^2 + 2x"), "x", 3);
		expect(result.ok && result.value).toBeCloseTo(15, 10);
	});

	it("resolves a removable singularity with L'Hopital's rule", () => {
		const result = limit(parse("sin(x)/x"), "x", 0);
		expect(result.ok && result.value).toBeCloseTo(1, 8);
	});

	it("resolves a rational removable singularity", () => {
		const result = limit(parse("(x^2 - 1)/(x - 1)"), "x", 1);
		expect(result.ok && result.value).toBeCloseTo(2, 8);
	});

	it("evaluates a limit at infinity", () => {
		const result = limit(parse("(3x^2 + 1)/(x^2 - 2)"), "x", "infinity");
		expect(result.ok && result.value).toBeCloseTo(3, 4);
	});
});

describe("vectors and matrices", () => {
	it("performs vector algebra", () => {
		const sum = addVectors([3, 4], [1, 2]);
		expect(sum).toEqual([4, 6]);
		expect(dot([3, 4], [1, 2])).toBe(11);
		expect(norm([3, 4])).toBe(5);
		expect(normalize([3, 4])[0]).toBeCloseTo(0.6, 12);
	});

	it("computes a cross product", () => {
		expect(cross([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
	});

	it("converts to polar form", () => {
		const polar = toPolar([0, 2]);
		expect(polar.magnitude).toBe(2);
		expect(polar.angleRadians).toBeCloseTo(Math.PI / 2, 12);
	});

	it("multiplies matrices and inverts them", () => {
		const a = [
			[2, 1],
			[1, 1]
		];
		const product = multiplyMatrices(a, [
			[1, 0],
			[0, 1]
		]);
		expect(product).toEqual(a);
		const inv = inverse(a);
		expect(inv[0]![0]).toBeCloseTo(1, 12);
		expect(determinant(a)).toBe(1);
	});

	it("computes 2x2 eigenvalues", () => {
		const result = eigenvalues2x2([
			[2, 0],
			[0, 3]
		]);
		expect([...result.values].sort()).toEqual([2, 3]);
	});
});
