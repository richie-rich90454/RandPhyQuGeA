import { Complex } from "./complex";

export interface PolynomialRootResult {
	readonly roots: readonly Complex[];
	readonly converged: boolean;
	readonly iterations: number;
	readonly degree: number;
	readonly residual: number;
}

export function evaluatePolynomial(coefficients: readonly number[], value: Complex): Complex {
	let result = Complex.ZERO;
	for (const coefficient of coefficients) {
		result = result.mul(value).add(new Complex(coefficient, 0));
	}
	return result;
}

export function polynomialRoots(
	coefficients: readonly number[],
	options: { tolerance?: number; maxIterations?: number } = {}
): PolynomialRootResult {
	const tolerance = options.tolerance ?? 1e-12;
	const maxIterations = options.maxIterations ?? 2000;
	const normalized = stripLeadingZeros(coefficients);
	const degree = normalized.length - 1;
	if (degree <= 0) {
		return { roots: [], converged: true, iterations: 0, degree: 0, residual: 0 };
	}
	const leading = normalized[0]!;
	const monic = normalized.map((coefficient) => coefficient / leading);
	if (degree === 1) {
		return { roots: [new Complex(-monic[1]!, 0)], converged: true, iterations: 0, degree: 1, residual: 0 };
	}
	if (degree === 2) {
		const b = monic[1]!;
		const c = monic[2]!;
		const discriminant = new Complex(b * b - 4 * c, 0);
		const root = discriminant.sqrt();
		return {
			roots: [root.sub(new Complex(b, 0)).scale(0.5), root.neg().sub(new Complex(b, 0)).scale(0.5)],
			converged: true,
			iterations: 0,
			degree: 2,
			residual: 0
		};
	}

	let seed = new Complex(0.4, 0.9);
	const roots: Complex[] = Array.from({ length: degree }, (_, index) => {
		const value = seed.pow(new Complex(index, 0));
		return value;
	});
	seed = new Complex(0.4, 0.9);

	let converged = false;
	let iterations = 0;
	for (; iterations < maxIterations; iterations++) {
		let maximumDelta = 0;
		const next = roots.slice();
		for (let index = 0; index < degree; index++) {
			const root = roots[index]!;
			const denominator = roots.reduce((product, other, otherIndex) => {
				if (otherIndex === index) return product;
				return product.mul(root.sub(other));
			}, Complex.ONE);
			if (denominator.abs() < 1e-300) continue;
			const correction = evaluatePolynomial(monic, root).div(denominator);
			const updated = root.sub(correction);
			maximumDelta = Math.max(maximumDelta, correction.abs());
			next[index] = updated;
		}
		for (let index = 0; index < degree; index++) roots[index] = next[index]!;
		if (maximumDelta < tolerance) {
			converged = true;
			iterations++;
			break;
		}
	}
	const residual = Math.max(...roots.map((root) => evaluatePolynomial(monic, root).abs()));
	return { roots, converged, iterations, degree, residual };
}

export function realPolynomialRoots(
	coefficients: readonly number[],
	tolerance = 1e-8
): { readonly roots: readonly number[]; readonly converged: boolean } {
	const result = polynomialRoots(coefficients);
	const real = result.roots
		.filter((root) => Math.abs(root.im) < tolerance)
		.map((root) => root.re)
		.sort((left, right) => left - right);
	return { roots: real, converged: result.converged };
}

function stripLeadingZeros(coefficients: readonly number[]): number[] {
	const result = coefficients.slice();
	while (result.length > 1 && Math.abs(result[0]!) < 1e-300) result.shift();
	if (result.some((coefficient) => !Number.isFinite(coefficient))) throw new Error("Polynomial coefficients must be finite.");
	return result;
}
