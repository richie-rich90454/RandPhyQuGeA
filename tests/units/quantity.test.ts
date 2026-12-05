import { describe, expect, it } from "vitest";
import { Rational } from "../../src/core/rational";
import { parseUnit } from "../../src/units/parse";
import {
	SI,
	absoluteUncertainty,
	addQuantities,
	convert,
	divideQuantities,
	formatQuantity,
	fromSI,
	magnitudeAsNumber,
	multiplyQuantities,
	powerQuantity,
	quantity,
	quantityFromNumber,
	quantityNumber,
	quantityWithUnit,
	relativeUncertainty,
	subtractQuantities,
	toSI
} from "../../src/units/quantity";
import { UNITS, unitBySymbol } from "../../src/units/units";

const kelvin = unitBySymbol("K")!;

describe("quantity arithmetic", () => {
	it("constructs exact and measured quantities", () => {
		const exact = quantity(Rational.of(1, 2), UNITS.meter, { absolute: 0.1 });
		expect(exact.exact).toBe(true);
		expect(magnitudeAsNumber(exact.value)).toBe(0.5);
		const measured = quantityNumber(2.5, UNITS.second, { relative: 0.02 });
		expect(measured.exact).toBe(false);
		expect(quantityWithUnit(3, UNITS.kilogram).value).toBe(3);
		expect(SI.meter.symbol).toBe("m");
	});

	it("derives absolute and relative uncertainty", () => {
		expect(absoluteUncertainty(quantityNumber(2, UNITS.meter))).toBeUndefined();
		expect(absoluteUncertainty(quantityNumber(2, UNITS.meter, { absolute: 0.2 }))).toBe(0.2);
		expect(absoluteUncertainty(quantityNumber(2, UNITS.meter, { relative: 0.1 }))).toBeCloseTo(0.2, 12);
		expect(relativeUncertainty(quantityNumber(2, UNITS.meter))).toBeUndefined();
		expect(relativeUncertainty(quantityNumber(2, UNITS.meter, { relative: 0.1 }))).toBe(0.1);
		expect(relativeUncertainty(quantityNumber(2, UNITS.meter, { absolute: 0.5 }))).toBe(0.25);
		expect(relativeUncertainty(quantityNumber(0, UNITS.meter, { absolute: 0.5 }))).toBeUndefined();
	});

	it("converts through SI, including affine units", () => {
		expect(toSI(quantityNumber(2, UNITS.kilometer))).toBe(2000);
		expect(fromSI(2000, UNITS.kilometer)).toBe(2);
		expect(toSI(quantityNumber(0, UNITS.celsius))).toBeCloseTo(273.15, 9);
		const converted = convert(quantity(Rational.of(1, 2), UNITS.meter), UNITS.centimeter);
		expect(converted.ok).toBe(true);
		if (converted.ok) {
			expect(converted.value.unit.symbol).toBe("cm");
			expect(magnitudeAsNumber(converted.value.value)).toBe(50);
			expect(converted.value.uncertainty).toBeUndefined();
		}
		const same = convert(quantityNumber(1, UNITS.meter), UNITS.meter);
		expect(same.ok && same.value.value).toBe(1);
		const approximate = convert(quantityNumber(Math.PI, UNITS.radian), UNITS.degree);
		expect(approximate.ok).toBe(true);
		if (approximate.ok) expect(magnitudeAsNumber(approximate.value.value)).toBeCloseTo(180, 9);
		const incompatible = convert(quantityNumber(1, UNITS.meter), UNITS.second);
		expect(incompatible.ok).toBe(false);
		if (!incompatible.ok) expect(incompatible.error.code).toBe("UNITS_INCOMPATIBLE");
		const uncertain = convert(quantityNumber(1, UNITS.meter, { absolute: 0.1 }), UNITS.centimeter);
		expect(uncertain.ok && uncertain.value.uncertainty?.absolute).toBeCloseTo(10, 9);
	});

	it("adds and subtracts compatible quantities", () => {
		const sum = addQuantities(quantity(Rational.of(1, 2), UNITS.meter), quantity(Rational.of(1, 4), UNITS.meter));
		expect(sum.ok).toBe(true);
		if (sum.ok) {
			expect(sum.value.value instanceof Rational && sum.value.value.toNumber()).toBe(0.75);
			expect(sum.value.exact).toBe(true);
		}
		const measured = addQuantities(quantityNumber(1, UNITS.meter, { absolute: 0.3 }), quantityNumber(100, UNITS.centimeter, { absolute: 0.4 }));
		expect(measured.ok).toBe(true);
		if (measured.ok) {
			expect(magnitudeAsNumber(measured.value.value)).toBeCloseTo(2, 9);
			expect(measured.value.uncertainty?.absolute).toBeCloseTo(0.5, 9);
		}
		const difference = subtractQuantities(quantityNumber(5, UNITS.meter), quantityNumber(200, UNITS.centimeter));
		expect(difference.ok && magnitudeAsNumber(difference.value.value)).toBeCloseTo(3, 9);
		const incompatible = addQuantities(quantityNumber(1, UNITS.meter), quantityNumber(1, UNITS.second));
		expect(incompatible.ok).toBe(false);
	});

	it("multiplies, divides, and raises quantities", () => {
		const product = multiplyQuantities(quantity(Rational.of(2, 1), UNITS.meter), quantityNumber(3, UNITS.second, { relative: 0.1 }));
		expect(product.ok).toBe(true);
		if (product.ok) {
			expect(magnitudeAsNumber(product.value.value)).toBe(6);
			expect(product.value.unit.symbol).toContain("m");
			expect(product.value.uncertainty?.relative).toBeCloseTo(0.1, 9);
		}
		const affineProduct = multiplyQuantities(quantityNumber(1, UNITS.celsius), quantityNumber(1, UNITS.meter));
		expect(affineProduct.ok).toBe(false);
		const quotient = divideQuantities(quantity(Rational.of(6, 1), UNITS.meter), quantity(Rational.of(3, 1), UNITS.second));
		expect(quotient.ok).toBe(true);
		if (quotient.ok) {
			expect(magnitudeAsNumber(quotient.value.value)).toBe(2);
			expect(quotient.value.exact).toBe(true);
		}
		const measuredQuotient = divideQuantities(quantityNumber(6, UNITS.meter, { relative: 0.2 }), quantityNumber(3, UNITS.second, { absolute: 0.1 }));
		expect(measuredQuotient.ok && measuredQuotient.value.uncertainty?.relative).toBeGreaterThan(0.2);
		const zero = divideQuantities(quantityNumber(1, UNITS.meter), quantityNumber(0, UNITS.second));
		expect(zero.ok).toBe(false);
		if (!zero.ok) expect(zero.error.code).toBe("MATH_DIVISION_BY_ZERO");
		const affineQuotient = divideQuantities(quantityNumber(1, UNITS.meter), quantityNumber(1, UNITS.celsius));
		expect(affineQuotient.ok).toBe(false);
		const squared = powerQuantity(quantity(Rational.of(3, 1), UNITS.meter, { relative: 0.1 }), 2);
		expect(squared.ok).toBe(true);
		if (squared.ok) {
			expect(magnitudeAsNumber(squared.value.value)).toBe(9);
			expect(squared.value.unit.symbol).toContain("m");
			expect(squared.value.uncertainty?.relative).toBeCloseTo(0.2, 9);
		}
		const root = powerQuantity(quantityNumber(9, UNITS.meter), 0.5);
		expect(root.ok && magnitudeAsNumber(root.value.value)).toBe(3);
		const affinePower = powerQuantity(quantityNumber(1, UNITS.celsius), 2);
		expect(affinePower.ok).toBe(false);
	});

	it("formats quantities with units and uncertainty", () => {
		expect(formatQuantity(quantity(Rational.of(2, 1), UNITS.meter))).toBe("2 m");
		expect(formatQuantity(quantity(Rational.of(1, 3), UNITS.meter), 3)).toContain("m");
		expect(formatQuantity(quantityNumber(1.2345, UNITS.meter), 3)).toBe("1.23 m");
		expect(formatQuantity(quantityNumber(1.2345, UNITS.meter, { absolute: 0.05 }), 3, { withUncertainty: true })).toContain("±");
		expect(formatQuantity(quantityNumber(1, UNITS.kilogram, { relative: 0.1 }), 3)).toBe("1 kg");
		expect(quantityFromNumber(3, { L: 1, M: 0, T: 0, I: 0, K: 0, N: 0, J: 0 }).unit.symbol).toBe("m");
		expect(parseUnit("K").ok).toBe(true);
		expect(kelvin.symbol).toBe("K");
	});
});
