export interface Dimension {
	readonly L: number;
	readonly M: number;
	readonly T: number;
	readonly I: number;
	readonly K: number;
	readonly N: number;
	readonly J: number;
}

export const DIMENSIONLESS: Dimension = { L: 0, M: 0, T: 0, I: 0, K: 0, N: 0, J: 0 };

export function dimension(partial: Partial<Dimension>): Dimension {
	return {
		L: partial.L ?? 0,
		M: partial.M ?? 0,
		T: partial.T ?? 0,
		I: partial.I ?? 0,
		K: partial.K ?? 0,
		N: partial.N ?? 0,
		J: partial.J ?? 0
	};
}

export function multiplyDimensions(a: Dimension, b: Dimension, power = 1): Dimension {
	return {
		L: a.L + b.L * power,
		M: a.M + b.M * power,
		T: a.T + b.T * power,
		I: a.I + b.I * power,
		K: a.K + b.K * power,
		N: a.N + b.N * power,
		J: a.J + b.J * power
	};
}

export function divideDimensions(a: Dimension, b: Dimension): Dimension {
	return multiplyDimensions(a, b, -1);
}

export function powerDimension(a: Dimension, exponent: number): Dimension {
	return {
		L: a.L * exponent,
		M: a.M * exponent,
		T: a.T * exponent,
		I: a.I * exponent,
		K: a.K * exponent,
		N: a.N * exponent,
		J: a.J * exponent
	};
}

export function sameDimension(a: Dimension, b: Dimension): boolean {
	return a.L === b.L && a.M === b.M && a.T === b.T && a.I === b.I && a.K === b.K && a.N === b.N && a.J === b.J;
}

export function dimensionKey(dim: Dimension): string {
	return `${dim.L},${dim.M},${dim.T},${dim.I},${dim.K},${dim.N},${dim.J}`;
}

const BASE_SYMBOLS: ReadonlyArray<[keyof Dimension, string]> = [
	["L", "m"],
	["M", "kg"],
	["T", "s"],
	["I", "A"],
	["K", "K"],
	["N", "mol"],
	["J", "cd"]
];

export function formatDimension(dim: Dimension): string {
	const numerator: string[] = [];
	const denominator: string[] = [];
	for (const [key, symbol] of BASE_SYMBOLS) {
		const exponent = dim[key];
		if (exponent === 0) continue;
		const target = exponent > 0 ? numerator : denominator;
		const magnitude = Math.abs(exponent);
		target.push(magnitude === 1 ? symbol : `${symbol}^${magnitude}`);
	}
	const top = numerator.length > 0 ? numerator.join("·") : "1";
	return denominator.length === 0 ? top : `${top}/${denominator.join("·")}`;
}

export function describeDimension(dim: Dimension): string {
	const parts: string[] = [];
	const labels: ReadonlyArray<[keyof Dimension, string]> = [
		["L", "length"],
		["M", "mass"],
		["T", "time"],
		["I", "electric current"],
		["K", "temperature"],
		["N", "amount of substance"],
		["J", "luminous intensity"]
	];
	for (const [key, label] of labels) {
		const exponent = dim[key];
		if (exponent === 0) continue;
		parts.push(exponent === 1 ? label : `${label}^${exponent}`);
	}
	return parts.length === 0 ? "dimensionless" : parts.join(" · ");
}
