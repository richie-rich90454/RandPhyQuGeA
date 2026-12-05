import { dimension, dimensionKey, DIMENSIONLESS, formatDimension, sameDimension, type Dimension } from "./dimension";

export interface Unit {
	readonly id: string;
	readonly symbol: string;
	readonly dimension: Dimension;
	readonly factor: number;
	readonly offset: number;
	readonly exactConversion: boolean;
	readonly kind: "base" | "derived" | "prefixed" | "compound";
}

function unit(
	id: string,
	symbol: string,
	dim: Dimension,
	factor = 1,
	offset = 0,
	kind: Unit["kind"] = "derived",
	exactConversion = true
): Unit {
	return { id, symbol, dimension: dim, factor, offset, exactConversion, kind };
}

const LENGTH = dimension({ L: 1 });
const MASS = dimension({ M: 1 });
const TIME = dimension({ T: 1 });
const CURRENT = dimension({ I: 1 });
const TEMPERATURE = dimension({ K: 1 });
const AMOUNT = dimension({ N: 1 });
const LUMINOUS = dimension({ J: 1 });

export const BASE_UNITS: ReadonlyArray<Unit> = [
	unit("meter", "m", LENGTH, 1, 0, "base"),
	unit("kilogram", "kg", MASS, 1, 0, "base"),
	unit("second", "s", TIME, 1, 0, "base"),
	unit("ampere", "A", CURRENT, 1, 0, "base"),
	unit("kelvin", "K", TEMPERATURE, 1, 0, "base"),
	unit("mole", "mol", AMOUNT, 1, 0, "base"),
	unit("candela", "cd", LUMINOUS, 1, 0, "base")
];

export const DERIVED_UNITS: ReadonlyArray<Unit> = [
	unit("newton", "N", dimension({ L: 1, M: 1, T: -2 })),
	unit("joule", "J", dimension({ L: 2, M: 1, T: -2 })),
	unit("watt", "W", dimension({ L: 2, M: 1, T: -3 })),
	unit("pascal", "Pa", dimension({ L: -1, M: 1, T: -2 })),
	unit("hertz", "Hz", dimension({ T: -1 })),
	unit("coulomb", "C", dimension({ T: 1, I: 1 })),
	unit("volt", "V", dimension({ L: 2, M: 1, T: -3, I: -1 })),
	unit("ohm", "Ω", dimension({ L: 2, M: 1, T: -3, I: -2 })),
	unit("radian", "rad", DIMENSIONLESS),
	unit("steradian", "sr", DIMENSIONLESS),
	unit("degree", "deg", DIMENSIONLESS, Math.PI / 180, 0, "derived", false),
	unit("liter", "L", dimension({ L: 3 }), 0.001, 0, "derived", true),
	unit("milliliter", "mL", dimension({ L: 3 }), 0.000001, 0, "prefixed", true)
];

export const PREFIXED_UNITS: ReadonlyArray<Unit> = [
	unit("kilometer", "km", LENGTH, 1000),
	unit("centimeter", "cm", LENGTH, 0.01),
	unit("millimeter", "mm", LENGTH, 0.001),
	unit("micrometer", "μm", LENGTH, 1e-6),
	unit("nanometer", "nm", LENGTH, 1e-9),
	unit("gram", "g", MASS, 0.001),
	unit("milligram", "mg", MASS, 1e-6),
	unit("millisecond", "ms", TIME, 0.001),
	unit("microsecond", "μs", TIME, 1e-6),
	unit("minute", "min", TIME, 60, 0, "derived", true),
	unit("hour", "h", TIME, 3600, 0, "derived", true),
	unit("day", "day", TIME, 86400, 0, "derived", true),
	unit("kilonewton", "kN", dimension({ L: 1, M: 1, T: -2 }), 1000),
	unit("kilojoule", "kJ", dimension({ L: 2, M: 1, T: -2 }), 1000),
	unit("kilowatt", "kW", dimension({ L: 2, M: 1, T: -3 }), 1000),
	unit("kilopascal", "kPa", dimension({ L: -1, M: 1, T: -2 }), 1000),
	unit("kilometer-per-hour", "km/h", dimension({ L: 1, T: -1 }), 1000 / 3600),
	unit("kilogram-per-cubic-meter", "kg/m^3", dimension({ L: -3, M: 1 }), 1),
	unit("celsius", "°C", TEMPERATURE, 1, 273.15),
	unit("millimeter-of-mercury", "mmHg", dimension({ L: -1, M: 1, T: -2 }), 133.322387415),
	unit("atmosphere", "atm", dimension({ L: -1, M: 1, T: -2 }), 101325),
	unit("gravity", "g₀", dimension({ L: 1, T: -2 }), 9.80665)
];

const ALL_UNITS: ReadonlyArray<Unit> = [...BASE_UNITS, ...DERIVED_UNITS, ...PREFIXED_UNITS];
const BY_ID = new Map(ALL_UNITS.map((entry) => [entry.id, entry]));
const BY_SYMBOL = new Map<string, Unit>();
for (const entry of ALL_UNITS) {
	if (!BY_SYMBOL.has(entry.symbol)) BY_SYMBOL.set(entry.symbol, entry);
}
const degreeAlias = BY_ID.get("degree");
if (degreeAlias) BY_SYMBOL.set("°", degreeAlias);

export function unitById(id: string): Unit | undefined {
	return BY_ID.get(id);
}

export function unitBySymbol(symbol: string): Unit | undefined {
	return BY_SYMBOL.get(symbol);
}

export function allUnits(): ReadonlyArray<Unit> {
	return ALL_UNITS;
}

const DERIVED_BY_DIMENSION = new Map<string, Unit>();
for (const entry of DERIVED_UNITS) {
	if (entry.factor === 1 && entry.offset === 0 && !DERIVED_BY_DIMENSION.has(dimensionKey(entry.dimension))) {
		DERIVED_BY_DIMENSION.set(dimensionKey(entry.dimension), entry);
	}
}

export function preferredUnit(dim: Dimension): Unit {
	const derived = DERIVED_BY_DIMENSION.get(dimensionKey(dim));
	if (derived) return derived;
	for (const entry of BASE_UNITS) {
		if (sameDimension(entry.dimension, dim)) return entry;
	}
	return compoundUnit(dim);
}

export function compoundUnit(dim: Dimension, symbol?: string): Unit {
	return {
		id: `compound:${dimensionKey(dim)}`,
		symbol: symbol ?? formatDimension(dim),
		dimension: dim,
		factor: 1,
		offset: 0,
		exactConversion: true,
		kind: "compound"
	};
}

export function multiplyUnits(a: Unit, b: Unit): Unit {
	if (a.offset !== 0 || b.offset !== 0) {
		throw new Error("Affine units cannot be multiplied.");
	}
	const dim = {
		L: a.dimension.L + b.dimension.L,
		M: a.dimension.M + b.dimension.M,
		T: a.dimension.T + b.dimension.T,
		I: a.dimension.I + b.dimension.I,
		K: a.dimension.K + b.dimension.K,
		N: a.dimension.N + b.dimension.N,
		J: a.dimension.J + b.dimension.J
	};
	const factor = a.factor * b.factor;
	const preferred = preferredUnit(dim);
	if (Math.abs(preferred.factor - factor) < 1e-12 * Math.max(1, Math.abs(factor))) return preferred;
	return {
		id: `compound:${dimensionKey(dim)}:${factor}`,
		symbol: `${a.symbol} ${b.symbol}`,
		dimension: dim,
		factor,
		offset: 0,
		exactConversion: a.exactConversion && b.exactConversion,
		kind: "compound"
	};
}

export function divideUnits(a: Unit, b: Unit): Unit {
	if (a.offset !== 0 || b.offset !== 0) throw new Error("Affine units cannot be divided.");
	const dim = {
		L: a.dimension.L - b.dimension.L,
		M: a.dimension.M - b.dimension.M,
		T: a.dimension.T - b.dimension.T,
		I: a.dimension.I - b.dimension.I,
		K: a.dimension.K - b.dimension.K,
		N: a.dimension.N - b.dimension.N,
		J: a.dimension.J - b.dimension.J
	};
	const factor = a.factor / b.factor;
	const preferred = preferredUnit(dim);
	if (Math.abs(preferred.factor - factor) < 1e-12 * Math.max(1, Math.abs(factor))) return preferred;
	return {
		id: `compound:${dimensionKey(dim)}:${factor}`,
		symbol: `${a.symbol}/${b.symbol}`,
		dimension: dim,
		factor,
		offset: 0,
		exactConversion: a.exactConversion && b.exactConversion,
		kind: "compound"
	};
}

export function powerUnit(a: Unit, exponent: number): Unit {
	if (a.offset !== 0) throw new Error("Affine units cannot be exponentiated.");
	const dim = {
		L: a.dimension.L * exponent,
		M: a.dimension.M * exponent,
		T: a.dimension.T * exponent,
		I: a.dimension.I * exponent,
		K: a.dimension.K * exponent,
		N: a.dimension.N * exponent,
		J: a.dimension.J * exponent
	};
	const factor = a.factor ** exponent;
	const preferred = preferredUnit(dim);
	if (Math.abs(preferred.factor - factor) < 1e-12 * Math.max(1, Math.abs(factor))) return preferred;
	return {
		id: `compound:${dimensionKey(dim)}:${factor}`,
		symbol: exponent === 1 ? a.symbol : `${a.symbol}^${exponent}`,
		dimension: dim,
		factor,
		offset: 0,
		exactConversion: a.exactConversion,
		kind: "compound"
	};
}

export const UNITS = {
	meter: unitById("meter")!,
	kilogram: unitById("kilogram")!,
	second: unitById("second")!,
	newton: unitById("newton")!,
	joule: unitById("joule")!,
	watt: unitById("watt")!,
	pascal: unitById("pascal")!,
	hertz: unitById("hertz")!,
	radian: unitById("radian")!,
	degree: unitById("degree")!,
	liter: unitById("liter")!,
	kilometer: unitById("kilometer")!,
	centimeter: unitById("centimeter")!,
	gram: unitById("gram")!,
	minute: unitById("minute")!,
	hour: unitById("hour")!,
	kilometerPerHour: unitById("kilometer-per-hour")!,
	celsius: unitById("celsius")!,
	atmosphere: unitById("atmosphere")!
} as const;
