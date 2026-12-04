import { Rational } from "../core/rational";
import { add, div, fn, mul, num, ONE, pow, sub, ZERO, type Expr } from "./ast";
import { evaluate } from "./evaluate";
import { simplify, simplifyPow } from "./simplify";

export function differentiate(expr: Expr, variable: string): Expr {
	switch (expr.kind) {
		case "num":
			return ZERO;
		case "sym":
			return expr.name === variable ? ONE : ZERO;
		case "add":
			return simplify(add(...expr.terms.map((term) => differentiate(term, variable))));
		case "mul": {
			const terms: Expr[] = [];
			for (let i = 0; i < expr.factors.length; i++) {
				const derivative = differentiate(expr.factors[i]!, variable);
				if (derivative.kind === "num" && derivative.value.isZero()) continue;
				const factors = expr.factors.map((factor, index) => (index === i ? derivative : factor));
				terms.push(simplify(mul(...factors)));
			}
			return simplify(add(...terms));
		}
		case "pow": {
			const baseDerivative = differentiate(expr.base, variable);
			const exponentDerivative = differentiate(expr.exp, variable);
			if (exponentDerivative.kind === "num" && exponentDerivative.value.isZero()) {
				return simplify(
					mul(expr.exp, simplifyPow(expr.base, simplify(sub(expr.exp, ONE))), baseDerivative)
				);
			}
			if (baseDerivative.kind === "num" && baseDerivative.value.isZero()) {
				return simplify(mul(expr, fn("ln", expr.base), exponentDerivative));
			}
			const logarithmic = mul(exponentDerivative, fn("ln", expr.base));
			const ratio = div(mul(expr.exp, baseDerivative), expr.base);
			return simplify(mul(expr, add(logarithmic, ratio)));
		}
		case "fn": {
			const argument = expr.args[0];
			if (!argument || expr.args.length !== 1) return ZERO;
			const inner = differentiate(argument, variable);
			return simplify(mul(inner, outerDerivative(expr.name, argument)));
		}
		case "eq":
			return { kind: "eq", left: differentiate(expr.left, variable), right: differentiate(expr.right, variable) };
		case "piecewise":
			return {
				kind: "piecewise",
				branches: expr.branches.map((branch) => ({
					condition: branch.condition,
					value: differentiate(branch.value, variable)
				}))
			};
	}
}

function outerDerivative(name: string, argument: Expr): Expr {
	switch (name) {
		case "sin":
			return fn("cos", argument);
		case "cos":
			return mul(num(-1), fn("sin", argument));
		case "tan":
			return simplifyPow(fn("cos", argument), num(-2));
		case "asin":
			return simplifyPow(sub(ONE, simplifyPow(argument, num(2))), num(Rational.of(-1, 2)));
		case "acos":
			return mul(num(-1), simplifyPow(sub(ONE, simplifyPow(argument, num(2))), num(Rational.of(-1, 2))));
		case "atan":
			return simplifyPow(add(ONE, simplifyPow(argument, num(2))), num(-1));
		case "sinh":
			return fn("cosh", argument);
		case "cosh":
			return fn("sinh", argument);
		case "tanh":
			return simplifyPow(fn("cosh", argument), num(-2));
		case "ln":
			return simplifyPow(argument, num(-1));
		case "log":
		case "log10":
			return div(ONE, mul(argument, fn("ln", num(10))));
		case "exp":
			return fn("exp", argument);
		case "sqrt":
			return mul(num(Rational.HALF), simplifyPow(argument, num(Rational.of(-1, 2))));
		case "abs":
			return fn("abs", argument);
		default:
			return ZERO;
	}
}

export interface IntegrationResult {
	readonly antiderivative: Expr | null;
	readonly detail?: string;
}

export function integrate(expr: Expr, variable: string): IntegrationResult {
	const simplified = simplify(expr);
	switch (simplified.kind) {
		case "num":
			if (simplified.value.isZero()) return { antiderivative: ZERO };
			return { antiderivative: mul(simplified, { kind: "sym", name: variable }) };
		case "sym":
			if (simplified.name === variable) {
				return { antiderivative: mul(num(Rational.HALF), pow({ kind: "sym", name: variable }, num(2))) };
			}
			return { antiderivative: mul(simplified, { kind: "sym", name: variable }) };
		case "add": {
			const parts = simplified.terms.map((term) => integrate(term, variable));
			if (parts.some((part) => part.antiderivative === null)) {
				return { antiderivative: null, detail: "At least one term has no supported antiderivative." };
			}
			return { antiderivative: simplify(add(...parts.map((part) => part.antiderivative!))) };
		}
		case "mul": {
			const constant = simplified.factors.filter((factor) => !contains(factor, variable));
			const variableParts = simplified.factors.filter((factor) => contains(factor, variable));
			if (constant.length > 0) {
				const inner = integrate(simplify(mul(...variableParts)), variable);
				if (!inner.antiderivative) return inner;
				return { antiderivative: simplify(mul(...constant, inner.antiderivative)) };
			}
			return integrateByPartsOrSubstitution(simplified, variable);
		}
		case "pow": {
			const base = simplified.base;
			if (base.kind === "sym" && base.name === variable && simplified.exp.kind === "num") {
				const exponent = simplified.exp.value;
				if (exponent.eq(Rational.NEG_ONE)) {
					return { antiderivative: fn("ln", fn("abs", base)) };
				}
				const next = exponent.add(ONE_AS_RATIONAL);
				if (next.isZero()) {
					return { antiderivative: fn("ln", fn("abs", base)) };
				}
				return {
					antiderivative: mul(simplifyPow(base, num(next)), num(Rational.ONE.div(next)))
				};
			}
			return { antiderivative: null, detail: "This power form does not have a supported antiderivative." };
		}
		case "fn": {
			const argument = simplified.args[0];
			if (!argument || simplified.args.length !== 1) return { antiderivative: null };
			if (argument.kind === "sym" && argument.name === variable) {
				switch (simplified.name) {
					case "sin":
						return { antiderivative: mul(num(-1), fn("cos", argument)) };
					case "cos":
						return { antiderivative: fn("sin", argument) };
					case "exp":
						return { antiderivative: simplified };
					case "ln":
						return { antiderivative: sub(mul(argument, fn("ln", argument)), argument) };
					default:
						return { antiderivative: null, detail: `The antiderivative of ${simplified.name} is not supported.` };
				}
			}
			if (argument.kind === "add" && simplified.name === "sin") {
				return { antiderivative: null, detail: "Only single-variable polynomial arguments are integrated symbolically." };
			}
			return { antiderivative: null, detail: "Nested-function integration is not supported." };
		}
		case "eq":
		case "piecewise":
			return { antiderivative: null, detail: "Equations and piecewise expressions cannot be integrated directly." };
	}
}

const ONE_AS_RATIONAL = Rational.ONE;

function contains(expr: Expr, variable: string): boolean {
	switch (expr.kind) {
		case "sym":
			return expr.name === variable;
		case "add":
			return expr.terms.some((term) => contains(term, variable));
		case "mul":
			return expr.factors.some((factor) => contains(factor, variable));
		case "pow":
			return contains(expr.base, variable) || contains(expr.exp, variable);
		case "fn":
			return expr.args.some((arg) => contains(arg, variable));
		case "eq":
			return contains(expr.left, variable) || contains(expr.right, variable);
		case "piecewise":
			return expr.branches.some((branch) => contains(branch.value, variable) || contains(branch.condition, variable));
		case "num":
			return false;
	}
}

function integrateByPartsOrSubstitution(_expr: Extract<Expr, { kind: "mul" }>, _variable: string): IntegrationResult {
	return { antiderivative: null, detail: "This product does not have a supported symbolic antiderivative." };
}

export function definiteIntegralNumeric(
	expr: Expr,
	variable: string,
	lower: number,
	upper: number,
	intervals = 2048
): number | null {
	if (!Number.isFinite(lower) || !Number.isFinite(upper) || intervals <= 0) return null;
	const step = (upper - lower) / intervals;
	let total = 0;
	for (let i = 0; i < intervals; i++) {
		const left = lower + i * step;
		const middle = left + step / 2;
		const right = left + step;
		const a = evaluate(expr, { [variable]: left });
		const b = evaluate(expr, { [variable]: middle });
		const c = evaluate(expr, { [variable]: right });
		if (!a.ok || !b.ok || !c.ok) return null;
		total += ((a.value + 4 * b.value + c.value) * step) / 6;
	}
	return total;
}
