export interface IntegrationOptions {
	readonly tolerance?: number;
	readonly maxDepth?: number;
}

export function adaptiveSimpson(
	f: (x: number) => number,
	a: number,
	b: number,
	options: IntegrationOptions = {}
): number {
	const tolerance = options.tolerance ?? 1e-10;
	const maxDepth = options.maxDepth ?? 24;
	const fa = f(a);
	const fb = f(b);
	const middle = (a + b) / 2;
	const fm = f(middle);
	const whole = ((b - a) / 6) * (fa + 4 * fm + fb);

	const recurse = (left: number, right: number, fLeft: number, fMiddle: number, fRight: number, estimate: number, depth: number): number => {
		const center = (left + right) / 2;
		const leftMiddle = (left + center) / 2;
		const rightMiddle = (center + right) / 2;
		const fLeftMiddle = f(leftMiddle);
		const fRightMiddle = f(rightMiddle);
		const leftEstimate = ((center - left) / 6) * (fLeft + 4 * fLeftMiddle + fMiddle);
		const rightEstimate = ((right - center) / 6) * (fMiddle + 4 * fRightMiddle + fRight);
		const combined = leftEstimate + rightEstimate;
		if (depth <= 0 || Math.abs(combined - estimate) <= 15 * tolerance) {
			return combined + (combined - estimate) / 15;
		}
		return (
			recurse(left, center, fLeft, fLeftMiddle, fMiddle, leftEstimate, depth - 1) +
			recurse(center, right, fMiddle, fRightMiddle, fRight, rightEstimate, depth - 1)
		);
	};

	return recurse(a, b, fa, fm, fb, whole, maxDepth);
}

export interface RootResult {
	readonly root: number | null;
	readonly iterations: number;
	readonly converged: boolean;
	readonly residual?: number;
}

export function bisect(
	f: (x: number) => number,
	lower: number,
	upper: number,
	tolerance = 1e-12,
	maxIterations = 200
): RootResult {
	let a = lower;
	let b = upper;
	let fa = f(a);
	let fb = f(b);
	if (!Number.isFinite(fa) || !Number.isFinite(fb)) return { root: null, iterations: 0, converged: false };
	if (fa === 0) return { root: a, iterations: 0, converged: true, residual: 0 };
	if (fb === 0) return { root: b, iterations: 0, converged: true, residual: 0 };
	if (fa * fb > 0) return { root: null, iterations: 0, converged: false };
	for (let iteration = 1; iteration <= maxIterations; iteration++) {
		const middle = (a + b) / 2;
		const fm = f(middle);
		if (!Number.isFinite(fm)) return { root: null, iterations: iteration, converged: false };
		if (Math.abs(fm) < tolerance || (b - a) / 2 < tolerance) {
			return { root: middle, iterations: iteration, converged: true, residual: fm };
		}
		if (fa * fm < 0) {
			b = middle;
			fb = fm;
		} else {
			a = middle;
			fa = fm;
		}
	}
	const root = (a + b) / 2;
	return { root, iterations: maxIterations, converged: false, residual: f(root) };
}

export function newton(
	f: (x: number) => number,
	df: (x: number) => number,
	initial: number,
	tolerance = 1e-12,
	maxIterations = 80
): RootResult {
	let x = initial;
	for (let iteration = 1; iteration <= maxIterations; iteration++) {
		const fx = f(x);
		const dfx = df(x);
		if (!Number.isFinite(fx) || !Number.isFinite(dfx) || dfx === 0) {
			return { root: null, iterations: iteration, converged: false };
		}
		const next = x - fx / dfx;
		if (Math.abs(next - x) < tolerance || Math.abs(fx) < tolerance) {
			return { root: next, iterations: iteration, converged: true, residual: f(next) };
		}
		x = next;
	}
	return { root: x, iterations: maxIterations, converged: false, residual: f(x) };
}

export interface DerivativeStep {
	readonly state: readonly number[];
}

export type DerivativeFunction = (state: readonly number[], time: number) => readonly number[];

export function rk4Step(state: readonly number[], time: number, dt: number, derivative: DerivativeFunction): number[] {
	const k1 = derivative(state, time);
	const k2 = derivative(addScaled(state, k1, dt / 2), time + dt / 2);
	const k3 = derivative(addScaled(state, k2, dt / 2), time + dt / 2);
	const k4 = derivative(addScaled(state, k3, dt), time + dt);
	return state.map((value, index) => value + (dt / 6) * (k1[index]! + 2 * k2[index]! + 2 * k3[index]! + k4[index]!));
}

function addScaled(state: readonly number[], delta: readonly number[], scale: number): number[] {
	return state.map((value, index) => value + (delta[index] ?? 0) * scale);
}

export function mean(values: readonly number[]): number {
	if (values.length === 0) return 0;
	return values.reduce((total, value) => total + value, 0) / values.length;
}

export function variance(values: readonly number[], sample = true): number {
	if (values.length < 2) return 0;
	const average = mean(values);
	const sum = values.reduce((total, value) => total + (value - average) ** 2, 0);
	return sum / (values.length - (sample ? 1 : 0));
}

export function standardDeviation(values: readonly number[], sample = true): number {
	return Math.sqrt(variance(values, sample));
}

export function standardError(values: readonly number[]): number {
	return standardDeviation(values) / Math.sqrt(Math.max(1, values.length));
}

export interface RegressionResult {
	readonly slope: number;
	readonly intercept: number;
	readonly slopeUncertainty: number;
	readonly interceptUncertainty: number;
	readonly rSquared: number;
	readonly residuals: readonly number[];
	readonly n: number;
}

export function linearRegression(xs: readonly number[], ys: readonly number[]): RegressionResult | null {
	if (xs.length !== ys.length || xs.length < 2) return null;
	const n = xs.length;
	const xMean = mean(xs);
	const yMean = mean(ys);
	let sxx = 0;
	let sxy = 0;
	let syy = 0;
	for (let i = 0; i < n; i++) {
		const dx = xs[i]! - xMean;
		const dy = ys[i]! - yMean;
		sxx += dx * dx;
		sxy += dx * dy;
		syy += dy * dy;
	}
	if (sxx === 0) return null;
	const slope = sxy / sxx;
	const intercept = yMean - slope * xMean;
	const residuals = xs.map((x, index) => ys[index]! - (slope * x + intercept));
	const sumSquaredResiduals = residuals.reduce((total, residual) => total + residual * residual, 0);
	const degreesOfFreedom = n - 2;
	const residualVariance = degreesOfFreedom > 0 ? sumSquaredResiduals / degreesOfFreedom : 0;
	const slopeUncertainty = Math.sqrt(residualVariance / sxx);
	const interceptUncertainty = Math.sqrt(residualVariance * (1 / n + (xMean * xMean) / sxx));
	const rSquared = syy === 0 ? 1 : 1 - sumSquaredResiduals / syy;
	return { slope, intercept, slopeUncertainty, interceptUncertainty, rSquared, residuals, n };
}

export function propagateUncertainty(
	evaluate: (values: Record<string, number>) => number,
	values: Record<string, number>,
	uncertainties: Record<string, number>
): number | null {
	const sum = Object.keys(uncertainties).reduce((total, key) => {
		const base = values[key];
		const sigma = uncertainties[key];
		if (base === undefined || sigma === undefined) return total;
		const step = Math.max(Math.abs(base) * 1e-6, 1e-8);
		const plus = evaluate({ ...values, [key]: base + step });
		const minus = evaluate({ ...values, [key]: base - step });
		if (!Number.isFinite(plus) || !Number.isFinite(minus)) return Number.NaN;
		const derivative = (plus - minus) / (2 * step);
		return total + (derivative * sigma) ** 2;
	}, 0);
	return Number.isFinite(sum) ? Math.sqrt(sum) : null;
}

export function formatUncertainty(value: number, uncertainty: number, digits = 2): string {
	if (!Number.isFinite(value)) return "undefined";
	if (!Number.isFinite(uncertainty) || uncertainty <= 0) return value.toString();
	const exponent = Math.floor(Math.log10(uncertainty));
	const scale = 10 ** exponent;
	const roundedUncertainty = Math.round(uncertainty / scale * 10 ** (digits - 1)) / 10 ** (digits - 1);
	const decimals = Math.max(0, -(exponent - (digits - 1)));
	return `${value.toFixed(decimals)} ± ${(roundedUncertainty * scale).toFixed(decimals)}`;
}
