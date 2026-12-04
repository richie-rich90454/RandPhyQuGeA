import Decimal from "decimal.js";
import { fail, ok, type Result } from "../core/result";
import type { Expr } from "./ast";

export type DecimalScope = Readonly<Record<string, Decimal.Value>>;

export function evaluateDecimal(
	expr: Expr,
	scope: DecimalScope = {},
	precision = 34
): Result<Decimal> {
	if (!Number.isInteger(precision) || precision < 1 || precision > 1000) {
		return fail("MATH_PRECISION_RANGE", "numerical", "Decimal precision must be an integer from 1 to 1000.");
	}
	const D = Decimal.clone({ precision });
	try {
		const value = evaluateNode(expr, scope, D);
		if (!value.isFinite()) return fail("MATH_NUMERICAL_UNDEFINED", "numerical", "The expression is not finite.");
		return ok(value);
	} catch (error) {
		if (error instanceof PrecisionError) {
			return fail(error.code, "numerical", error.message, error.detail);
		}
		return fail("MATH_DECIMAL_FAILURE", "mathematics", "The expression could not be evaluated with decimal arithmetic.", String(error));
	}
}

class PrecisionError extends Error {
	readonly code: string;
	readonly detail?: string;
	constructor(code: string, message: string, detail?: string) {
		super(message);
		this.code = code;
		this.detail = detail;
	}
}

type DecimalConstructor = typeof Decimal;

function evaluateNode(expr: Expr, scope: DecimalScope, D: DecimalConstructor): Decimal {
	switch (expr.kind) {
		case "num":
			return new D(expr.value.n).div(new D(expr.value.d));
		case "sym": {
			if (expr.name in scope) return new D(scope[expr.name]!);
			if (expr.name === "pi") return D.acos(-1);
			if (expr.name === "e") return D.exp(1);
			throw new PrecisionError("MATH_UNKNOWN_SYMBOL", `The symbol "${expr.name}" has no value.`);
		}
		case "add":
			return expr.terms.reduce((total, term) => total.add(evaluateNode(term, scope, D)), new D(0));
		case "mul":
			return expr.factors.reduce((total, factor) => total.mul(evaluateNode(factor, scope, D)), new D(1));
		case "pow": {
			const base = evaluateNode(expr.base, scope, D);
			const exponent = evaluateNode(expr.exp, scope, D);
			if (base.isZero() && exponent.isNegative()) {
				throw new PrecisionError("MATH_DIVISION_BY_ZERO", "Division by zero.");
			}
			return base.pow(exponent);
		}
		case "fn": {
			const args = expr.args.map((arg) => evaluateNode(arg, scope, D));
			return applyFunction(expr.name, args, D);
		}
		case "eq":
			throw new PrecisionError("MATH_NOT_NUMERIC", "An equation cannot be evaluated as a single number.");
		case "piecewise":
			for (const branch of expr.branches) {
				if (!evaluateNode(branch.condition, scope, D).isZero()) return evaluateNode(branch.value, scope, D);
			}
			throw new PrecisionError("MATH_NO_BRANCH", "No piecewise branch applies.");
	}
}

function single(args: readonly Decimal[], name: string): Decimal {
	if (args.length !== 1) throw new PrecisionError("MATH_ARGUMENTS", `The function "${name}" requires one argument.`);
	return args[0]!;
}

function applyFunction(name: string, args: readonly Decimal[], D: DecimalConstructor): Decimal {
	const first = args[0];
	switch (name) {
		case "sin":
			return D.sin(single(args, name));
		case "cos":
			return D.cos(single(args, name));
		case "tan":
			return D.tan(single(args, name));
		case "asin": {
			const value = single(args, name);
			if (value.lt(-1) || value.gt(1)) throw new PrecisionError("MATH_DOMAIN", "asin is defined on [-1, 1].");
			return D.asin(value);
		}
		case "acos": {
			const value = single(args, name);
			if (value.lt(-1) || value.gt(1)) throw new PrecisionError("MATH_DOMAIN", "acos is defined on [-1, 1].");
			return D.acos(value);
		}
		case "atan":
			return D.atan(single(args, name));
		case "sinh":
			return D.sinh(single(args, name));
		case "cosh":
			return D.cosh(single(args, name));
		case "tanh":
			return D.tanh(single(args, name));
		case "ln": {
			const value = single(args, name);
			if (value.lte(0)) throw new PrecisionError("MATH_DOMAIN", "ln is defined only for positive values.");
			return D.ln(value);
		}
		case "log":
		case "log10": {
			const value = single(args, name);
			if (value.lte(0)) throw new PrecisionError("MATH_DOMAIN", "log is defined only for positive values.");
			return D.log10(value);
		}
		case "sqrt": {
			const value = single(args, name);
			if (value.isNegative()) throw new PrecisionError("MATH_DOMAIN", "sqrt of a negative real number is not real.");
			return D.sqrt(value);
		}
		case "abs":
			return D.abs(single(args, name));
		case "exp":
			return D.exp(single(args, name));
		case "floor":
			return single(args, name).floor();
		case "ceil":
			return single(args, name).ceil();
		case "round":
			return single(args, name).round();
		case "min":
			if (first === undefined) throw new PrecisionError("MATH_ARGUMENTS", "min requires an argument.");
			return args.reduce((best, value) => D.min(best, value), first);
		case "max":
			if (first === undefined) throw new PrecisionError("MATH_ARGUMENTS", "max requires an argument.");
			return args.reduce((best, value) => D.max(best, value), first);
		default:
			throw new PrecisionError("MATH_UNSUPPORTED_FUNCTION", `The function "${name}" is not supported.`);
	}
}

export function formatDecimal(value: Decimal, significantDigits = 20): string {
	return value.toSignificantDigits(significantDigits).toString();
}
