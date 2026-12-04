export interface Interval {
	readonly low: number;
	readonly high: number;
}

export function interval(low: number, high: number): Interval {
	if (!Number.isFinite(low) || !Number.isFinite(high)) throw new Error("Interval endpoints must be finite.");
	if (low > high) throw new Error("Interval lower endpoint must not exceed the upper endpoint.");
	return { low, high };
}

export function pointInterval(value: number): Interval {
	return interval(value, value);
}

export function addIntervals(a: Interval, b: Interval): Interval {
	return interval(a.low + b.low, a.high + b.high);
}

export function subtractIntervals(a: Interval, b: Interval): Interval {
	return interval(a.low - b.high, a.high - b.low);
}

export function multiplyIntervals(a: Interval, b: Interval): Interval {
	const candidates = [a.low * b.low, a.low * b.high, a.high * b.low, a.high * b.high];
	return interval(Math.min(...candidates), Math.max(...candidates));
}

export function divideIntervals(a: Interval, b: Interval): Interval | null {
	if (b.low <= 0 && b.high >= 0) return null;
	const candidates = [a.low / b.low, a.low / b.high, a.high / b.low, a.high / b.high];
	return interval(Math.min(...candidates), Math.max(...candidates));
}

export function scaleInterval(a: Interval, scale: number): Interval {
	const first = a.low * scale;
	const second = a.high * scale;
	return interval(Math.min(first, second), Math.max(first, second));
}

export function powerInterval(a: Interval, exponent: number): Interval | null {
	if (!Number.isFinite(exponent)) return null;
	if (Number.isInteger(exponent)) {
		if (exponent === 0) return pointInterval(1);
		if (exponent > 0) {
			const candidates = [a.low ** exponent, a.high ** exponent];
			if (exponent % 2 === 0 && a.low <= 0 && a.high >= 0) candidates.push(0);
			return interval(Math.min(...candidates), Math.max(...candidates));
		}
		const denominator = powerInterval(a, -exponent);
		if (!denominator) return null;
		return divideIntervals(pointInterval(1), denominator);
	}
	if (a.low < 0) return null;
	const candidates = [a.low ** exponent, a.high ** exponent];
	return interval(Math.min(...candidates), Math.max(...candidates));
}

export function sqrtInterval(a: Interval): Interval | null {
	if (a.high < 0) return null;
	return interval(Math.sqrt(Math.max(0, a.low)), Math.sqrt(a.high));
}

export function expInterval(a: Interval): Interval {
	return interval(Math.exp(a.low), Math.exp(a.high));
}

export function lnInterval(a: Interval): Interval | null {
	if (a.low <= 0) return null;
	return interval(Math.log(a.low), Math.log(a.high));
}

export function absInterval(a: Interval): Interval {
	if (a.low >= 0) return a;
	if (a.high <= 0) return interval(Math.abs(a.high), Math.abs(a.low));
	return interval(0, Math.max(Math.abs(a.low), Math.abs(a.high)));
}

export function intersection(a: Interval, b: Interval): Interval | null {
	const low = Math.max(a.low, b.low);
	const high = Math.min(a.high, b.high);
	return low <= high ? interval(low, high) : null;
}

export function hull(a: Interval, b: Interval): Interval {
	return interval(Math.min(a.low, b.low), Math.max(a.high, b.high));
}

export function contains(a: Interval, value: number, tolerance = 0): boolean {
	return value >= a.low - tolerance && value <= a.high + tolerance;
}

export function width(a: Interval): number {
	return a.high - a.low;
}

export function midpoint(a: Interval): number {
	return (a.low + a.high) / 2;
}

export function toString(a: Interval): string {
	return `[${a.low}, ${a.high}]`;
}
