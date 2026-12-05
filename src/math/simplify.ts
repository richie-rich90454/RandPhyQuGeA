import { Rational } from "../core/rational";
import {
	add,
	div,
	fn,
	mul,
	num,
	ONE,
	pow,
	ZERO,
	type Expr,
	type MathFunction
} from "./ast";

const MAX_TERMS = 2000;

export function exprKey(expr: Expr): string {
	switch (expr.kind) {
		case "num":
			return `n:${expr.value.toString()}`;
		case "sym":
			return `s:${expr.name}`;
		case "add":
			return `a(${expr.terms.map(exprKey).join("|")})`;
		case "mul":
			return `m(${expr.factors.map(exprKey).join("|")})`;
		case "pow":
			return `p(${exprKey(expr.base)},${exprKey(expr.exp)})`;
		case "fn":
			return `f:${expr.name}(${expr.args.map(exprKey).join("|")})`;
		case "eq":
			return `e(${exprKey(expr.left)},${exprKey(expr.right)})`;
		case "piecewise":
			return `w(${expr.branches.map((b) => `${exprKey(b.condition)}:${exprKey(b.value)}`).join("|")})`;
	}
}

function rank(expr: Expr): number {
	switch (expr.kind) {
		case "num":
			return 0;
		case "sym":
			return 1;
		case "pow":
			return 2;
		case "fn":
			return 3;
		case "mul":
			return 4;
		case "add":
			return 5;
		case "eq":
			return 6;
		case "piecewise":
			return 7;
	}
}

export function compareExprs(a: Expr, b: Expr): number {
	const rankDifference = rank(a) - rank(b);
	if (rankDifference !== 0) return rankDifference;
	const keyA = exprKey(a);
	const keyB = exprKey(b);
	return keyA < keyB ? -1 : keyA > keyB ? 1 : 0;
}

export function splitCoefficient(expr: Expr): { coefficient: Rational; rest: Expr } {
	if (expr.kind === "num") return { coefficient: expr.value, rest: ONE };
	if (expr.kind === "mul") {
		let coefficient = Rational.ONE;
		const rest: Expr[] = [];
		for (const factor of expr.factors) {
			if (factor.kind === "num") coefficient = coefficient.mul(factor.value);
			else rest.push(factor);
		}
		if (rest.length === 0) return { coefficient, rest: ONE };
		return { coefficient, rest: rest.length === 1 ? rest[0]! : { kind: "mul", factors: rest } };
	}
	return { coefficient: Rational.ONE, rest: expr };
}

export function simplify(expr: Expr): Expr {
	switch (expr.kind) {
		case "num":
		case "sym":
			return expr;
		case "add":
			return simplifyAdd(expr.terms);
		case "mul":
			return simplifyMul(expr.factors);
		case "pow":
			return simplifyPow(simplify(expr.base), simplify(expr.exp));
		case "fn":
			return simplifyFn(expr.name, expr.args.map(simplify));
		case "eq":
			return { kind: "eq", left: simplify(expr.left), right: simplify(expr.right) };
		case "piecewise":
			return {
				kind: "piecewise",
				branches: expr.branches.map((branch) => ({
					condition: simplify(branch.condition),
					value: simplify(branch.value)
				}))
			};
	}
}

function flattenAdd(terms: readonly Expr[], output: Expr[]): void {
	for (const term of terms) {
		const simplified = simplify(term);
		if (simplified.kind === "add") flattenAdd(simplified.terms, output);
		else if (!(simplified.kind === "num" && simplified.value.isZero())) output.push(simplified);
	}
}

function simplifyAdd(rawTerms: readonly Expr[]): Expr {
	const flattened: Expr[] = [];
	flattenAdd(rawTerms, flattened);
	if (flattened.length === 0) return ZERO;

	let constant = Rational.ZERO;
	const groups = new Map<string, { coefficient: Rational; rest: Expr }>();
	for (const term of flattened) {
		const { coefficient, rest } = splitCoefficient(term);
		if (rest.kind === "num") {
			constant = constant.add(coefficient.mul(rest.value));
			continue;
		}
		const key = exprKey(rest);
		const existing = groups.get(key);
		if (existing) existing.coefficient = existing.coefficient.add(coefficient);
		else groups.set(key, { coefficient, rest });
	}

	combinePythagorean(groups, (value) => {
		constant = constant.add(value);
	});

	const terms: Expr[] = [];
	if (!constant.isZero()) terms.push(num(constant));
	for (const group of [...groups.values()].filter((group) => !group.coefficient.isZero())) {
		terms.push(group.coefficient.eq(Rational.ONE) ? group.rest : mul(num(group.coefficient), group.rest));
	}
	terms.sort(compareExprs);
	if (terms.length === 0) return ZERO;
	if (terms.length === 1) return terms[0]!;
	return { kind: "add", terms };
}

function trigArgument(expr: Expr): { kind: "sin" | "cos"; argument: Expr } | null {
	if (expr.kind === "pow" && expr.exp.kind === "num" && expr.exp.value.eq(Rational.of(2))) {
		const base = expr.base;
		if (base.kind === "fn" && (base.name === "sin" || base.name === "cos") && base.args.length === 1) {
			return { kind: base.name, argument: base.args[0]! };
		}
	}
	return null;
}

function combinePythagorean(
	groups: Map<string, { coefficient: Rational; rest: Expr }>,
	onConstant: (value: Rational) => void
): void {
	const byArgument = new Map<string, { sin?: { key: string; coefficient: Rational }; cos?: { key: string; coefficient: Rational } }>();
	for (const [key, group] of groups) {
		const trig = trigArgument(group.rest);
		if (!trig) continue;
		const argumentKey = exprKey(trig.argument);
		const entry = byArgument.get(argumentKey) ?? {};
		entry[trig.kind] = { key, coefficient: group.coefficient };
		byArgument.set(argumentKey, entry);
	}
	for (const entry of byArgument.values()) {
		if (!entry.sin || !entry.cos) continue;
		if (!entry.sin.coefficient.eq(entry.cos.coefficient)) continue;
		onConstant(entry.sin.coefficient);
		groups.delete(entry.sin.key);
		groups.delete(entry.cos.key);
	}
}

function flattenMul(factors: readonly Expr[], output: Expr[]): void {
	for (const factor of factors) {
		const simplified = simplify(factor);
		if (simplified.kind === "mul") flattenMul(simplified.factors, output);
		else output.push(simplified);
	}
}

function simplifyMul(rawFactors: readonly Expr[]): Expr {
	const factors: Expr[] = [];
	flattenMul(rawFactors, factors);
	if (factors.length === 0) return ONE;

	let coefficient = Rational.ONE;
	const powers = new Map<string, { base: Expr; exponent: Rational }>();
	const symbolicPowers: Expr[] = [];
	for (const factor of factors) {
		if (factor.kind === "num") {
			coefficient = coefficient.mul(factor.value);
			continue;
		}
		if (factor.kind === "pow") {
			if (factor.exp.kind !== "num") {
				symbolicPowers.push(factor);
				continue;
			}
			const key = exprKey(factor.base);
			const existingPower = powers.get(key);
			if (existingPower) existingPower.exponent = existingPower.exponent.add(factor.exp.value);
			else powers.set(key, { base: factor.base, exponent: factor.exp.value });
			continue;
		}
		const base = factor;
		const exponent = Rational.ONE;
		const key = exprKey(base);
		const existing = powers.get(key);
		if (existing) existing.exponent = existing.exponent.add(exponent);
		else powers.set(key, { base, exponent });
	}
	if (coefficient.isZero()) return ZERO;

	const output: Expr[] = [];
	if (!coefficient.eq(Rational.ONE)) output.push(num(coefficient));
	output.push(...symbolicPowers);
	for (const entry of [...powers.values()].filter((entry) => !entry.exponent.isZero())) {
		const rebuilt = simplifyPow(entry.base, num(entry.exponent));
		if (rebuilt.kind === "num") {
			const position = output.findIndex((item) => item.kind === "num");
			if (position >= 0) {
				const existing = output[position]!;
				if (existing.kind === "num") output[position] = num(existing.value.mul(rebuilt.value));
			} else {
				output.unshift(rebuilt);
			}
		} else {
			output.push(rebuilt);
		}
	}

	const numericIndex = output.findIndex((item) => item.kind === "num");
	if (numericIndex > 0) {
		const [numeric] = output.splice(numericIndex, 1);
		output.unshift(numeric!);
	}
	output.sort((a, b) => (a.kind === "num" ? -1 : b.kind === "num" ? 1 : compareExprs(a, b)));
	if (output.length === 0) return ONE;
	if (output.length === 1) return output[0]!;
	return { kind: "mul", factors: output };
}

export function simplifyPow(base: Expr, exponent: Expr): Expr {
	if (base.kind === "num" && exponent.kind === "num") {
		const value = base.value;
		const power = exponent.value;
		if (value.isZero() && power.isZero()) return { kind: "pow", base, exp: exponent };
		if (value.isZero() && power.n < 0n) return { kind: "pow", base, exp: exponent };
		if (power.isInteger() && power.n >= -64n && power.n <= 64n) {
			return num(value.pow(Number(power.n)));
		}
		if (power.eq(Rational.HALF)) {
			const root = exactSquareRoot(value);
			if (root) return num(root);
		}
	}
	if (exponent.kind === "num") {
		if (exponent.value.isZero()) return base.kind === "num" && base.value.isZero() ? { kind: "pow", base, exp: exponent } : ONE;
		if (exponent.value.eq(Rational.ONE)) return base;
		if (base.kind === "num" && base.value.eq(Rational.ONE)) return ONE;
		if (base.kind === "pow" && base.exp.kind === "num" && exponent.value.isInteger()) {
			return simplifyPow(base.base, num(base.exp.value.mul(exponent.value)));
		}
		if (base.kind === "mul" && exponent.value.isInteger() && Math.abs(Number(exponent.value.n)) <= 8) {
			return simplifyMul(base.factors.map((factor) => simplifyPow(factor, exponent)));
		}
	}
	if (exponent.kind === "mul") {
		const coefficient = splitCoefficient(exponent);
		if (coefficient.rest.kind === "sym" && coefficient.rest.name === "pi") {
			return { kind: "pow", base, exp: exponent };
		}
	}
	return { kind: "pow", base, exp: exponent };
}

function exactSquareRoot(value: Rational): Rational | null {
	const numerator = integerSquareRoot(value.n);
	const denominator = integerSquareRoot(value.d);
	if (numerator === null || denominator === null) return null;
	return Rational.of(numerator, denominator);
}

function integerSquareRoot(value: bigint): bigint | null {
	if (value < 0n) return null;
	if (value < 2n) return value;
	let guess = value;
	let next = (guess + 1n) / 2n;
	while (next < guess) {
		guess = next;
		next = (guess + value / guess) / 2n;
	}
	return guess * guess === value ? guess : null;
}

function simplifyFn(name: MathFunction, args: readonly Expr[]): Expr {
	const first = args[0];
	if (name === "sqrt" && args.length === 1 && first) {
		return simplifyPow(first, num(Rational.HALF));
	}
	if (args.length === 1 && first) {
		if (name === "abs" && first.kind === "num") return num(first.value.abs());
		if (name === "floor" && first.kind === "num") return num(Math.floor(first.value.toNumber()));
		if (name === "ceil" && first.kind === "num") return num(Math.ceil(first.value.toNumber()));
		if (name === "round" && first.kind === "num") return num(Math.round(first.value.toNumber()));
		if (first.kind === "num") {
			if ((name === "sin" || name === "tan" || name === "asin" || name === "ln" || name === "log" || name === "log10") && first.value.isZero()) {
				if (name === "ln" || name === "log" || name === "log10") return { kind: "fn", name, args };
				return ZERO;
			}
			if ((name === "cos" || name === "exp") && first.value.isZero()) return ONE;
			if (name === "ln" && first.value.eq(Rational.ONE)) return ZERO;
		}
	}
	if (name === "min" || name === "max") {
		if (args.every((arg) => arg.kind === "num")) {
			const values = args.map((arg) => (arg as { kind: "num"; value: Rational }).value);
			return num(values.reduce((best, value) => (name === "min" ? (value.compare(best) < 0 ? value : best) : value.compare(best) > 0 ? value : best)));
		}
	}
	return { kind: "fn", name, args };
}

export function expand(expr: Expr): Expr {
	switch (expr.kind) {
		case "num":
		case "sym":
			return expr;
		case "add":
			return simplifyAdd(expr.terms.map(expand));
		case "mul":
			return expr.factors.map(expand).reduce<Expr>((left, right) => multiplyExpanded(left, right), ONE);
		case "pow": {
			const base = expand(expr.base);
			const exponent = expand(expr.exp);
			if (exponent.kind === "num" && exponent.value.isInteger() && exponent.value.n > 0n && exponent.value.n <= 12n) {
				let result: Expr = ONE;
				for (let i = 0; i < Number(exponent.value.n); i++) result = multiplyExpanded(result, base);
				return result;
			}
			return simplifyPow(base, exponent);
		}
		case "fn":
			return simplifyFn(expr.name, expr.args.map(expand));
		case "eq":
			return { kind: "eq", left: expand(expr.left), right: expand(expr.right) };
		case "piecewise":
			return {
				kind: "piecewise",
				branches: expr.branches.map((branch) => ({
					condition: expand(branch.condition),
					value: expand(branch.value)
				}))
			};
	}
}

function multiplyExpanded(left: Expr, right: Expr): Expr {
	if (left.kind === "num" && left.value.isZero()) return ZERO;
	if (right.kind === "num" && right.value.isZero()) return ZERO;
	if (left.kind === "add") {
		return simplifyAdd(left.terms.map((term) => multiplyExpanded(term, right)));
	}
	if (right.kind === "add") {
		return simplifyAdd(right.terms.map((term) => multiplyExpanded(left, term)));
	}
	return simplifyMul([left, right]);
}

export function substitute(expr: Expr, variable: string, replacement: Expr): Expr {
	const walk = (node: Expr): Expr => {
		switch (node.kind) {
			case "num":
				return node;
			case "sym":
				return node.name === variable ? replacement : node;
			case "add":
				return simplifyAdd(node.terms.map(walk));
			case "mul":
				return simplifyMul(node.factors.map(walk));
			case "pow":
				return simplifyPow(walk(node.base), walk(node.exp));
			case "fn":
				return simplifyFn(node.name, node.args.map(walk));
			case "eq":
				return { kind: "eq", left: walk(node.left), right: walk(node.right) };
			case "piecewise":
				return {
					kind: "piecewise",
					branches: node.branches.map((branch) => ({ condition: walk(branch.condition), value: walk(branch.value) }))
				};
		}
	};
	return walk(expr);
}

export function containsVariable(expr: Expr, variable: string): boolean {
	switch (expr.kind) {
		case "sym":
			return expr.name === variable;
		case "add":
			return expr.terms.some((term) => containsVariable(term, variable));
		case "mul":
			return expr.factors.some((factor) => containsVariable(factor, variable));
		case "pow":
			return containsVariable(expr.base, variable) || containsVariable(expr.exp, variable);
		case "fn":
			return expr.args.some((arg) => containsVariable(arg, variable));
		case "eq":
			return containsVariable(expr.left, variable) || containsVariable(expr.right, variable);
		case "piecewise":
			return expr.branches.some((branch) => containsVariable(branch.value, variable) || containsVariable(branch.condition, variable));
		case "num":
			return false;
	}
}

export function degreeIn(expr: Expr, variable: string): number | null {
	const coefficients = polynomialCoefficients(expr, variable);
	if (!coefficients) return null;
	let degree = -1;
	for (const key of coefficients.keys()) if (!(key === 0 && isZeroExpr(coefficients.get(key)!))) degree = Math.max(degree, key);
	return degree;
}

export function polynomialCoefficients(expr: Expr, variable: string): Map<number, Expr> | null {
	const expanded = expand(expr);
	const result = coefficientsOf(expanded, variable);
	if (!result) return null;
	if (result.size > MAX_TERMS) return null;
	return result;
}

function isZeroExpr(expr: Expr): boolean {
	return expr.kind === "num" && expr.value.isZero();
}

function coefficientsOf(expr: Expr, variable: string): Map<number, Expr> | null {
	switch (expr.kind) {
		case "num":
			return new Map([[0, expr]]);
		case "sym":
			return expr.name === variable ? new Map([[1, ONE]]) : new Map([[0, expr]]);
		case "add": {
			const total = new Map<number, Expr>();
			for (const term of expr.terms) {
				const part = coefficientsOf(term, variable);
				if (!part) return null;
				for (const [degree, coefficient] of part) {
					const existing = total.get(degree);
					total.set(degree, existing ? simplifyAdd([existing, coefficient]) : coefficient);
				}
			}
			return total;
		}
		case "mul": {
			let total = new Map<number, Expr>([[0, ONE]]);
			for (const factor of expr.factors) {
				const part = coefficientsOf(factor, variable);
				if (!part) return null;
				const product = new Map<number, Expr>();
				for (const [leftDegree, leftCoefficient] of total) {
					for (const [rightDegree, rightCoefficient] of part) {
						const degree = leftDegree + rightDegree;
						const term = simplifyMul([leftCoefficient, rightCoefficient]);
						const existing = product.get(degree);
						product.set(degree, existing ? simplifyAdd([existing, term]) : term);
					}
				}
				total = product;
			}
			return total;
		}
		case "pow": {
			if (expr.exp.kind !== "num" || !expr.exp.value.isInteger() || expr.exp.value.n < 0n || expr.exp.value.n > 12n) {
				return containsVariable(expr, variable) ? null : new Map([[0, expr]]);
			}
			const base = coefficientsOf(expr.base, variable);
			if (!base) return null;
			let total = new Map<number, Expr>([[0, ONE]]);
			for (let i = 0; i < Number(expr.exp.value.n); i++) {
				const product = new Map<number, Expr>();
				for (const [leftDegree, leftCoefficient] of total) {
					for (const [rightDegree, rightCoefficient] of base) {
						const degree = leftDegree + rightDegree;
						const term = simplifyMul([leftCoefficient, rightCoefficient]);
						const existing = product.get(degree);
						product.set(degree, existing ? simplifyAdd([existing, term]) : term);
					}
				}
				total = product;
			}
			return total;
		}
		case "fn":
			return containsVariable(expr, variable) ? null : new Map([[0, expr]]);
		case "eq":
			return null;
		case "piecewise":
			return null;
	}
}

export function isPolynomial(expr: Expr, variable: string): boolean {
	return polynomialCoefficients(expr, variable) !== null;
}

export { fn, div };
