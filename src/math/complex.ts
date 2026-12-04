export class Complex {
	static readonly ZERO = new Complex(0, 0);
	static readonly ONE = new Complex(1, 0);
	static readonly I = new Complex(0, 1);

	constructor(
		readonly re: number,
		readonly im = 0
	) {}

	static of(re: number, im = 0): Complex {
		return new Complex(re, im);
	}

	add(other: Complex): Complex {
		return new Complex(this.re + other.re, this.im + other.im);
	}

	sub(other: Complex): Complex {
		return new Complex(this.re - other.re, this.im - other.im);
	}

	mul(other: Complex): Complex {
		return new Complex(this.re * other.re - this.im * other.im, this.re * other.im + this.im * other.re);
	}

	div(other: Complex): Complex {
		const denominator = other.re * other.re + other.im * other.im;
		if (denominator === 0) throw new Error("Division by zero in complex arithmetic.");
		return new Complex(
			(this.re * other.re + this.im * other.im) / denominator,
			(this.im * other.re - this.re * other.im) / denominator
		);
	}

	scale(value: number): Complex {
		return new Complex(this.re * value, this.im * value);
	}

	neg(): Complex {
		return new Complex(-this.re, -this.im);
	}

	conjugate(): Complex {
		return new Complex(this.re, -this.im);
	}

	abs(): number {
		return Math.hypot(this.re, this.im);
	}

	arg(): number {
		return Math.atan2(this.im, this.re);
	}

	pow(exponent: Complex): Complex {
		if (this.re === 0 && this.im === 0) {
			if (exponent.re === 0 && exponent.im === 0) return Complex.ONE;
			return Complex.ZERO;
		}
		return Complex.exp(exponent.mul(this.log()));
	}

	sqrt(): Complex {
		if (this.im === 0 && this.re >= 0) return new Complex(Math.sqrt(this.re), 0);
		if (this.im === 0) return new Complex(0, Math.sqrt(-this.re));
		const magnitude = this.abs();
		const real = Math.sqrt((magnitude + this.re) / 2);
		const imaginary = Math.sign(this.im) * Math.sqrt((magnitude - this.re) / 2);
		return new Complex(real, imaginary);
	}

	static exp(value: Complex): Complex {
		const scale = Math.exp(value.re);
		return new Complex(scale * Math.cos(value.im), scale * Math.sin(value.im));
	}

	log(): Complex {
		if (this.re === 0 && this.im === 0) throw new Error("The logarithm of zero is undefined.");
		return new Complex(Math.log(this.abs()), this.arg());
	}

	static log(value: Complex, base?: Complex): Complex {
		const natural = value.log();
		return base ? natural.div(base.log()) : natural;
	}

	sin(): Complex {
		return new Complex(Math.sin(this.re) * Math.cosh(this.im), Math.cos(this.re) * Math.sinh(this.im));
	}

	cos(): Complex {
		return new Complex(Math.cos(this.re) * Math.cosh(this.im), -Math.sin(this.re) * Math.sinh(this.im));
	}

	tan(): Complex {
		return this.sin().div(this.cos());
	}

	sinh(): Complex {
		return new Complex(Math.sinh(this.re) * Math.cos(this.im), Math.cosh(this.re) * Math.sin(this.im));
	}

	cosh(): Complex {
		return new Complex(Math.cosh(this.re) * Math.cos(this.im), Math.sinh(this.re) * Math.sin(this.im));
	}

	tanh(): Complex {
		return this.sinh().div(this.cosh());
	}

	equals(other: Complex, tolerance = 1e-12): boolean {
		return Math.abs(this.re - other.re) <= tolerance && Math.abs(this.im - other.im) <= tolerance;
	}

	toString(): string {
		if (Math.abs(this.im) < 1e-14) return formatReal(this.re);
		if (Math.abs(this.re) < 1e-14) return `${formatReal(this.im)}i`;
		return `${formatReal(this.re)} ${this.im < 0 ? "-" : "+"} ${formatReal(Math.abs(this.im))}i`;
	}

	toPolar(): { magnitude: number; angle: number } {
		return { magnitude: this.abs(), angle: this.arg() };
	}

	static fromPolar(magnitude: number, angle: number): Complex {
		return new Complex(magnitude * Math.cos(angle), magnitude * Math.sin(angle));
	}

	static nthRoots(value: Complex, n: number): Complex[] {
		if (!Number.isInteger(n) || n < 1) throw new Error("The root index must be a positive integer.");
		if (value.re === 0 && value.im === 0) return Array.from({ length: n }, () => Complex.ZERO);
		const { magnitude, angle } = value.toPolar();
		const rootMagnitude = magnitude ** (1 / n);
		return Array.from({ length: n }, (_, index) => Complex.fromPolar(rootMagnitude, (angle + 2 * Math.PI * index) / n));
	}
}

function formatReal(value: number): string {
	return Math.abs(value - Math.round(value)) < 1e-10 ? String(Math.round(value)) : value.toPrecision(6).replace(/\.?0+$/, "");
}
