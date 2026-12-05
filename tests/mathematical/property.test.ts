import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { allFamilies, generateQuestion } from "../../src/generation/api";
import { addVectors, dot, normalize, norm, scaleVector } from "../../src/math";
import { differentiate, evaluate, parseMath, simplify } from "../../src/math";
import { convert, magnitudeAsNumber, parseQuantity, quantity, toSI } from "../../src/units";
import { UNITS } from "../../src/units/units";

function parseExpression(text: string) {
	const result = parseMath(text);
	if (!result.ok) throw new Error(result.error.message);
	return result.value;
}

describe("property-based invariants", () => {
	it("simplification preserves polynomial value at random points", () => {
		const expression = fc
			.tuple(fc.integer({ min: -5, max: 5 }), fc.integer({ min: -5, max: 5 }), fc.integer({ min: -9, max: 9 }))
			.map(([a, b, c]) => ({ text: `(${a})x^2 + (${b})x + (${c})`, a, b, c }));
		fc.assert(
			fc.property(expression, fc.double({ min: -2, max: 2, noNaN: true }), (polynomial, x) => {
				const parsed = parseExpression(polynomial.text);
				const before = evaluate(parsed, { x });
				const after = evaluate(simplify(parsed), { x });
				expect(before.ok && after.ok).toBe(true);
				if (before.ok && after.ok) {
					expect(Math.abs(before.value - after.value)).toBeLessThan(1e-9 * Math.max(1, Math.abs(before.value)));
				}
			}),
			{ numRuns: 40 }
		);
	});

	it("differentiation agrees with a central difference for polynomials", () => {
		const polynomial = fc
			.tuple(fc.integer({ min: -4, max: 4 }), fc.integer({ min: -6, max: 6 }), fc.integer({ min: -9, max: 9 }))
			.map(([a, b, c]) => `(${a})x^3 + (${b})x + (${c})`);
		fc.assert(
			fc.property(polynomial, fc.double({ min: -1.5, max: 1.5, noNaN: true }), (text, x) => {
				const parsed = parseExpression(text);
				const derivative = differentiate(parsed, "x");
				const analytic = evaluate(derivative, { x });
				const step = 1e-5;
				const left = evaluate(parsed, { x: x - step });
				const right = evaluate(parsed, { x: x + step });
				expect(analytic.ok && left.ok && right.ok).toBe(true);
				if (analytic.ok && left.ok && right.ok) {
					const numeric = (right.value - left.value) / (2 * step);
					expect(Math.abs(analytic.value - numeric)).toBeLessThan(1e-5 * Math.max(1, Math.abs(numeric)));
				}
			}),
			{ numRuns: 30 }
		);
	});

	it("unit conversion preserves the SI quantity", () => {
		const pairs = [
			[UNITS.meter, UNITS.kilometer],
			[UNITS.meter, UNITS.centimeter],
			[UNITS.kilogram, UNITS.gram],
			[UNITS.second, UNITS.minute]
		] as const;
		fc.assert(
			fc.property(fc.double({ min: 0.001, max: 10000, noNaN: true }), fc.constantFrom(...pairs), (value, [from, to]) => {
				const source = quantity(value, from);
				const converted = convert(source, to);
				expect(converted.ok).toBe(true);
				if (converted.ok) expect(Math.abs(toSI(converted.value) - toSI(source))).toBeLessThan(1e-6 * Math.max(1, toSI(source)));
			}),
			{ numRuns: 40 }
		);
	});

	it("parsed quantities round-trip through their stated unit", () => {
		fc.assert(
			fc.property(fc.double({ min: 0.01, max: 5000, noNaN: true }), fc.constantFrom("m", "kg", "s", "N", "m/s^2"), (value, unit) => {
				const parsed = parseQuantity(`${value} ${unit}`);
				expect(parsed.ok).toBe(true);
				if (parsed.ok) expect(Math.abs(magnitudeAsNumber(parsed.value.value) - value)).toBeLessThan(1e-9 * Math.max(1, value));
			}),
			{ numRuns: 30 }
		);
	});

	it("vector operations are linear and homogeneous", () => {
		fc.assert(
			fc.property(
				fc.array(fc.double({ min: -10, max: 10, noNaN: true }), { minLength: 2, maxLength: 4 }),
				fc.array(fc.double({ min: -10, max: 10, noNaN: true }), { minLength: 2, maxLength: 4 }),
				fc.double({ min: -2, max: 2, noNaN: true }),
				(a, b, scale) => {
					if (a.length !== b.length) return;
					const sum = addVectors(a, b).map((value) => value * scale);
					const scaled = addVectors(scaleVector(a, scale), scaleVector(b, scale));
					sum.forEach((value, index) => expect(value).toBeCloseTo(scaled[index]!, 10));
					expect(dot(scaleVector(a, scale), b)).toBeCloseTo(scale * dot(a, b), 9);
					if (norm(a) > 1e-8) expect(norm(normalize(a))).toBeCloseTo(1, 9);
				}
			),
			{ numRuns: 30 }
		);
	});

	it("generation is reproducible for arbitrary valid seeds", () => {
		const families = allFamilies();
		fc.assert(
			fc.property(fc.stringMatching(/^[a-zA-Z0-9-]{4,24}$/), fc.integer({ min: 0, max: families.length - 1 }), (seed, index) => {
				const family = families[index]!;
				const first = generateQuestion({ familyId: family.id, seed, difficulty: 0.5 });
				const second = generateQuestion({ familyId: family.id, seed, difficulty: 0.5 });
				expect(second).toEqual(first);
			}),
			{ numRuns: 25 }
		);
	});
});
