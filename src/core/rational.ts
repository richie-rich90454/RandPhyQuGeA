export class Rational {
	readonly n: bigint;
	readonly d: bigint;

	private constructor(n: bigint, d: bigint) {
		this.n = n;
		this.d = d;
	}

	static of(n: number | bigint, d: number | bigint = 1n): Rational {
		let num = typeof n === "bigint" ? n : BigInt(Math.trunc(n));
		let den = typeof d === "bigint" ? d : BigInt(Math.trunc(d));
		if (den === 0n) throw new Error("Division by zero in rational.");
		if (den < 0n) {
			num = -num;
			den = -den;
		}
		const g = gcd(abs(num), den);
		return new Rational(num / g, den / g);
	}

	static readonly ZERO = Rational.of(0);
	static readonly ONE = Rational.of(1);
	static readonly TWO = Rational.of(2);
	static readonly HALF = Rational.of(1, 2);
	static readonly NEG_ONE = Rational.of(-1);

	static parse(text: string): Rational | null {
		const trimmed = text.trim();
		const fraction = /^([+-]?\d+)\s*\/\s*(\d+)$/.exec(trimmed);
		if (fraction) {
			const den = BigInt(fraction[2]!);
			if (den === 0n) return null;
			return Rational.of(BigInt(fraction[1]!), den);
		}
		const decimal = /^([+-]?)(\d*)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(trimmed);
		if (!decimal) return null;
		const sign = decimal[1] === "-" ? -1n : 1n;
		const whole = decimal[2] || "0";
		const frac = decimal[3] || "";
		const exponent = Number(decimal[4] || "0");
		if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 400) return null;
		let num = sign * BigInt(whole + frac);
		let den = 10n ** BigInt(frac.length);
		if (exponent > 0) num *= 10n ** BigInt(exponent);
		if (exponent < 0) den *= 10n ** BigInt(-exponent);
		return Rational.of(num, den);
	}

	add(other: Rational): Rational {
		return Rational.of(this.n * other.d + other.n * this.d, this.d * other.d);
	}

	sub(other: Rational): Rational {
		return Rational.of(this.n * other.d - other.n * this.d, this.d * other.d);
	}

	mul(other: Rational): Rational {
		return Rational.of(this.n * other.n, this.d * other.d);
	}

	div(other: Rational): Rational {
		if (other.n === 0n) throw new Error("Division by zero.");
		return Rational.of(this.n * other.d, this.d * other.n);
	}

	neg(): Rational {
		return new Rational(-this.n, this.d);
	}

	abs(): Rational {
		return this.n < 0n ? this.neg() : this;
	}

	pow(exponent: number): Rational {
		if (!Number.isInteger(exponent)) throw new Error("Rational exponent must be an integer.");
		if (exponent === 0) return Rational.ONE;
		if (exponent < 0) return Rational.ONE.div(this.pow(-exponent));
		return Rational.of(this.n ** BigInt(exponent), this.d ** BigInt(exponent));
	}

	compare(other: Rational): number {
		const left = this.n * other.d;
		const right = other.n * this.d;
		return left < right ? -1 : left > right ? 1 : 0;
	}

	eq(other: Rational): boolean {
		return this.n === other.n && this.d === other.d;
	}

	isZero(): boolean {
		return this.n === 0n;
	}

	isInteger(): boolean {
		return this.d === 1n;
	}

	sign(): number {
		return this.n < 0n ? -1 : this.n > 0n ? 1 : 0;
	}

	toNumber(): number {
		return Number(this.n) / Number(this.d);
	}

	toString(): string {
		return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`;
	}

	toDecimal(maxFractionDigits = 10): string {
		if (this.isInteger()) return this.n.toString();
		const negative = this.n < 0n;
		const num = abs(this.n);
		const scaled = num * 10n ** BigInt(maxFractionDigits);
		let digits = (scaled / this.d).toString().padStart(maxFractionDigits + 1, "0");
		const whole = digits.slice(0, digits.length - maxFractionDigits);
		let frac = digits.slice(digits.length - maxFractionDigits).replace(/0+$/, "");
		if (frac.length > 0) frac = `.${frac}`;
		return `${negative ? "-" : ""}${whole}${frac}`;
	}
}

function abs(value: bigint): bigint {
	return value < 0n ? -value : value;
}

function gcd(a: bigint, b: bigint): bigint {
	let x = a;
	let y = b;
	while (y !== 0n) {
		const t = x % y;
		x = y;
		y = t;
	}
	return x === 0n ? 1n : x;
}

export function roundToSignificant(value: number, sigFigs: number): number {
	if (!Number.isFinite(value) || value === 0) return value;
	const magnitude = Math.floor(Math.log10(Math.abs(value)));
	const factor = 10 ** (sigFigs - 1 - magnitude);
	return Math.round(value * factor) / factor;
}

const SUPERSCRIPT_DIGITS: Readonly<Record<string, string>> = {
	"0": "⁰",
	"1": "¹",
	"2": "²",
	"3": "³",
	"4": "⁴",
	"5": "⁵",
	"6": "⁶",
	"7": "⁷",
	"8": "⁸",
	"9": "⁹",
	"-": "⁻",
	"+": ""
};

function superscript(text: string): string {
	return [...text].map((character) => SUPERSCRIPT_DIGITS[character] ?? character).join("");
}

export function formatNumber(value: number, sigFigs = 3): string {
	if (!Number.isFinite(value)) return Number.isNaN(value) ? "undefined" : value > 0 ? "∞" : "-∞";
	if (value === 0) return "0";
	const rounded = roundToSignificant(value, sigFigs);
	const magnitude = Math.floor(Math.log10(Math.abs(rounded)));
	if (magnitude >= 5 || magnitude <= -4) {
		const [mantissa, exponent] = rounded.toExponential(Math.max(0, sigFigs - 1)).split("e");
		return `${mantissa}×10${superscript(exponent ?? "0")}`;
	}
	const decimals = Math.max(0, sigFigs - 1 - magnitude);
	const text = rounded.toFixed(Math.min(decimals, 12));
	return text.includes(".") ? text.replace(/0+$/, "").replace(/\.$/, "") : text;
}

export function sameNumber(a: number, b: number, relativeTolerance = 1e-9, absoluteTolerance = 1e-12): boolean {
	const diff = Math.abs(a - b);
	return diff <= absoluteTolerance || diff <= relativeTolerance * Math.max(Math.abs(a), Math.abs(b));
}
