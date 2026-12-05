import { Rational, formatNumber } from "../core/rational";
import { fail, ok, type Result } from "../core/result";
import { describeDimension, sameDimension } from "./dimension";
import { divideUnits, multiplyUnits, powerUnit, preferredUnit, UNITS, type Unit } from "./units";

export type Magnitude = Rational | number;

export interface Uncertainty {
	readonly absolute?: number;
	readonly relative?: number;
}

export interface Quantity {
	readonly value: Magnitude;
	readonly unit: Unit;
	readonly exact: boolean;
	readonly uncertainty?: Uncertainty;
}

export function quantity(value: Magnitude, unit: Unit, uncertainty?: Uncertainty): Quantity {
	return {
		value,
		unit,
		exact: value instanceof Rational,
		uncertainty
	};
}

export function quantityNumber(value: number, unit: Unit, uncertainty?: Uncertainty): Quantity {
	return { value, unit, exact: false, uncertainty };
}

export function magnitudeAsNumber(value: Magnitude): number {
	return value instanceof Rational ? value.toNumber() : value;
}

export function absoluteUncertainty(value: Quantity): number | undefined {
	if (!value.uncertainty) return undefined;
	if (value.uncertainty.absolute !== undefined) return value.uncertainty.absolute;
	if (value.uncertainty.relative !== undefined) return Math.abs(magnitudeAsNumber(value.value) * value.uncertainty.relative);
	return undefined;
}

export function toSI(value: Quantity): number {
	return magnitudeAsNumber(value.value) * value.unit.factor + value.unit.offset;
}

export function fromSI(value: number, unit: Unit): number {
	return (value - unit.offset) / unit.factor;
}

export function convert(value: Quantity, target: Unit): Result<Quantity> {
	if (!sameDimension(value.unit.dimension, target.dimension)) {
		return fail(
			"UNITS_INCOMPATIBLE",
			"dimensions",
			`Cannot convert ${value.unit.symbol} to ${target.symbol}.`,
			`${value.unit.symbol} measures ${describeDimension(value.unit.dimension)}; ${target.symbol} measures ${describeDimension(target.dimension)}.`
		);
	}
	if (value.unit.id === target.id) return ok(value);
	const converted = fromSI(toSI(value), target);
	const factorRatio = value.unit.factor / target.factor;
	const approximate = !value.unit.exactConversion || !target.exactConversion || value.unit.offset !== 0 || target.offset !== 0;
	const exactValue =
		!approximate && value.value instanceof Rational ? value.value.mul(Rational.parse(factorRatio.toString()) ?? Rational.of(1)) : null;
	const uncertainty = value.uncertainty
		? {
				absolute: value.uncertainty.absolute !== undefined ? value.uncertainty.absolute * Math.abs(factorRatio) : undefined,
				relative: value.uncertainty.relative
			}
		: undefined;
	return ok({
		value: exactValue ?? converted,
		unit: target,
		exact: value.exact && !approximate,
		uncertainty
	});
}

export function addQuantities(a: Quantity, b: Quantity): Result<Quantity> {
	if (!sameDimension(a.unit.dimension, b.unit.dimension)) {
		return fail(
			"UNITS_ADD_INCOMPATIBLE",
			"dimensions",
			`Cannot add ${a.unit.symbol} and ${b.unit.symbol}.`,
			`The dimensions are ${describeDimension(a.unit.dimension)} and ${describeDimension(b.unit.dimension)}.`
		);
	}
	const converted = convert(b, a.unit);
	if (!converted.ok) return converted;
	const first = a.value;
	const second = converted.value.value;
	const value =
		first instanceof Rational && second instanceof Rational ? first.add(second) : magnitudeAsNumber(first) + magnitudeAsNumber(second);
	const uncertaintyA = absoluteUncertainty(a) ?? 0;
	const uncertaintyB = absoluteUncertainty(b) ?? 0;
	const hasUncertainty = a.uncertainty !== undefined || b.uncertainty !== undefined;
	return ok({
		value,
		unit: a.unit,
		exact: a.exact && converted.value.exact,
		uncertainty: hasUncertainty ? { absolute: Math.hypot(uncertaintyA, uncertaintyB) } : undefined
	});
}

export function subtractQuantities(a: Quantity, b: Quantity): Result<Quantity> {
	const negative: Quantity = { ...b, value: b.value instanceof Rational ? b.value.neg() : -b.value };
	return addQuantities(a, negative);
}

export function multiplyQuantities(a: Quantity, b: Quantity): Result<Quantity> {
	try {
		const unit = multiplyUnits(a.unit, b.unit);
		const value =
			a.value instanceof Rational && b.value instanceof Rational
				? a.value.mul(b.value)
				: magnitudeAsNumber(a.value) * magnitudeAsNumber(b.value);
		const relativeA = relativeUncertainty(a);
		const relativeB = relativeUncertainty(b);
		const uncertainty =
			relativeA !== undefined || relativeB !== undefined
				? { relative: Math.hypot(relativeA ?? 0, relativeB ?? 0) }
				: undefined;
		return ok({ value, unit, exact: a.exact && b.exact, uncertainty });
	} catch (error) {
		return fail("UNITS_MULTIPLY_FAILED", "dimensions", "The units could not be multiplied.", String(error));
	}
}

export function divideQuantities(a: Quantity, b: Quantity): Result<Quantity> {
	try {
		const unit = divideUnits(a.unit, b.unit);
		const bValue = magnitudeAsNumber(b.value);
		if (bValue === 0) return fail("MATH_DIVISION_BY_ZERO", "mathematics", "Division by zero.");
		let value: Magnitude;
		if (a.value instanceof Rational && b.value instanceof Rational) {
			value = a.value.div(b.value);
		} else {
			value = magnitudeAsNumber(a.value) / bValue;
		}
		const relativeA = relativeUncertainty(a);
		const relativeB = relativeUncertainty(b);
		const uncertainty =
			relativeA !== undefined || relativeB !== undefined
				? { relative: Math.hypot(relativeA ?? 0, relativeB ?? 0) }
				: undefined;
		return ok({ value, unit, exact: a.exact && b.exact, uncertainty });
	} catch (error) {
		return fail("UNITS_DIVIDE_FAILED", "dimensions", "The units could not be divided.", String(error));
	}
}

export function powerQuantity(a: Quantity, exponent: number): Result<Quantity> {
	if (a.unit.offset !== 0) return fail("UNITS_AFFINE_POWER", "dimensions", "An affine unit cannot be raised to a power.");
	try {
		const unit = powerUnit(a.unit, exponent);
		const value =
			a.value instanceof Rational && Number.isInteger(exponent) ? a.value.pow(exponent) : magnitudeAsNumber(a.value) ** exponent;
		const relative = relativeUncertainty(a);
		return ok({
			value,
			unit,
			exact: a.exact && Number.isInteger(exponent),
			uncertainty: relative !== undefined ? { relative: Math.abs(exponent) * relative } : undefined
		});
	} catch (error) {
		return fail("UNITS_POWER_FAILED", "dimensions", "The unit could not be exponentiated.", String(error));
	}
}

export function relativeUncertainty(value: Quantity): number | undefined {
	if (!value.uncertainty) return undefined;
	if (value.uncertainty.relative !== undefined) return value.uncertainty.relative;
	if (value.uncertainty.absolute !== undefined) {
		const magnitude = Math.abs(magnitudeAsNumber(value.value));
		if (magnitude === 0) return undefined;
		return value.uncertainty.absolute / magnitude;
	}
	return undefined;
}

export function quantityWithUnit(value: number, unit: Unit): Quantity {
	return quantityNumber(value, unit);
}

export function formatQuantity(value: Quantity, sigFigs = 3, options: { withUncertainty?: boolean } = {}): string {
	const magnitude = magnitudeAsNumber(value.value);
	let text: string;
	if (value.value instanceof Rational && value.value.d === 1n && Math.abs(Number(value.value.n)) < 1e6) {
		text = value.value.n.toString();
	} else {
		text = formatNumber(magnitude, sigFigs);
	}
	const uncertainty = absoluteUncertainty(value);
	if (options.withUncertainty && uncertainty !== undefined) {
		text = `${text} ± ${formatNumber(uncertainty, Math.max(1, sigFigs - 1))}`;
	}
	return `${text} ${value.unit.symbol}`.trim();
}

export function quantityFromNumber(value: number, dim: { L: number; M: number; T: number; I: number; K: number; N: number; J: number }): Quantity {
	return quantityNumber(value, preferredUnit(dim));
}

export const SI = {
	meter: UNITS.meter,
	second: UNITS.second,
	kilogram: UNITS.kilogram,
	newton: UNITS.newton,
	joule: UNITS.joule,
	watt: UNITS.watt,
	pascal: UNITS.pascal,
	hertz: UNITS.hertz,
	radian: UNITS.radian,
	degree: UNITS.degree
};
