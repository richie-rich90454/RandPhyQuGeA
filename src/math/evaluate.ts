import { fail, ok, type Result } from "../core/result";
import type { Expr } from "./ast";

export type Scope = Readonly<Record<string, number>>;

const CONSTANTS: Readonly<Record<string, number>> = {
	pi: Math.PI,
	e: Math.E,
	Infinity: Number.POSITIVE_INFINITY
};

export function evaluate(expr: Expr, scope: Scope = {}): Result<number> {
	try {
		const value = evalNode(expr, scope);
		if (Number.isNaN(value)) {
			return fail("MATH_NUMERICAL_UNDEFINED", "numerical", "The expression is undefined for these values.");
		}
		return ok(value);
	} catch (error) {
		if (error instanceof EvalError) {
			return fail(error.code, "numerical", error.message, error.detail);
		}
		return fail("MATH_EVALUATION_FAILURE", "mathematics", "The expression could not be evaluated.", String(error));
	}
}

class EvalError extends Error {
	readonly code: string;
	readonly detail?: string;
	constructor(code: string, message: string, detail?: string) {
		super(message);
		this.code = code;
		this.detail = detail;
	}
}

function evalNode(expr: Expr, scope: Scope): number {
	switch (expr.kind) {
		case "num":
			return expr.value.toNumber();
		case "sym": {
			if (expr.name in scope) return scope[expr.name]!;
			if (expr.name in CONSTANTS) return CONSTANTS[expr.name]!;
			throw new EvalError("MATH_UNKNOWN_SYMBOL", `The symbol "${expr.name}" has no value.`, "Provide a value for every variable before evaluating.");
		}
		case "add":
			return expr.terms.reduce((total, term) => total + evalNode(term, scope), 0);
		case "mul":
			return expr.factors.reduce((total, factor) => total * evalNode(factor, scope), 1);
		case "pow": {
			const base = evalNode(expr.base, scope);
			const exponent = evalNode(expr.exp, scope);
			if (base === 0 && exponent < 0) {
				throw new EvalError("MATH_DIVISION_BY_ZERO", "Division by zero.", "The base is zero with a negative exponent.");
			}
			const value = base ** exponent;
			if (!Number.isFinite(value) && Number.isFinite(base) && Number.isFinite(exponent)) {
				throw new EvalError("MATH_NUMERICAL_OVERFLOW", "The result is outside the representable numeric range.");
			}
			return value;
		}
		case "fn":
			return evalFunction(expr.name, expr.args.map((arg) => evalNode(arg, scope)));
		case "eq":
			throw new EvalError("MATH_NOT_NUMERIC", "An equation cannot be evaluated as a single number.", "Solve the equation or evaluate one side.");
		case "piecewise": {
			for (const branch of expr.branches) {
				if (evalNode(branch.condition, scope) !== 0) return evalNode(branch.value, scope);
			}
			throw new EvalError("MATH_NO_BRANCH", "No piecewise branch applies to these values.");
		}
	}
}

function evalFunction(name: string, args: readonly number[]): number {
	const first = args[0];
	switch (name) {
		case "sin":
			return Math.sin(requireArgument(name, first, args.length));
		case "cos":
			return Math.cos(requireArgument(name, first, args.length));
		case "tan":
			return Math.tan(requireArgument(name, first, args.length));
		case "asin": {
			const value = requireArgument(name, first, args.length);
			if (value < -1 || value > 1) throw new EvalError("MATH_DOMAIN", "The argument of asin must be between -1 and 1.");
			return Math.asin(value);
		}
		case "acos": {
			const value = requireArgument(name, first, args.length);
			if (value < -1 || value > 1) throw new EvalError("MATH_DOMAIN", "The argument of acos must be between -1 and 1.");
			return Math.acos(value);
		}
		case "atan":
			return Math.atan(requireArgument(name, first, args.length));
		case "sinh":
			return Math.sinh(requireArgument(name, first, args.length));
		case "cosh":
			return Math.cosh(requireArgument(name, first, args.length));
		case "tanh":
			return Math.tanh(requireArgument(name, first, args.length));
		case "ln": {
			const value = requireArgument(name, first, args.length);
			if (value <= 0) throw new EvalError("MATH_DOMAIN", "The natural logarithm is defined only for positive values.");
			return Math.log(value);
		}
		case "log":
		case "log10": {
			const value = requireArgument(name, first, args.length);
			if (value <= 0) throw new EvalError("MATH_DOMAIN", "The logarithm is defined only for positive values.");
			return Math.log10(value);
		}
		case "sqrt": {
			const value = requireArgument(name, first, args.length);
			if (value < 0) throw new EvalError("MATH_DOMAIN", "The square root of a negative real number is not real.");
			return Math.sqrt(value);
		}
		case "abs":
			return Math.abs(requireArgument(name, first, args.length));
		case "exp":
			return Math.exp(requireArgument(name, first, args.length));
		case "floor":
			return Math.floor(requireArgument(name, first, args.length));
		case "ceil":
			return Math.ceil(requireArgument(name, first, args.length));
		case "round":
			return Math.round(requireArgument(name, first, args.length));
		case "min":
			if (args.length === 0) throw new EvalError("MATH_ARGUMENTS", "min requires at least one argument.");
			return Math.min(...args);
		case "max":
			if (args.length === 0) throw new EvalError("MATH_ARGUMENTS", "max requires at least one argument.");
			return Math.max(...args);
		default:
			throw new EvalError("MATH_UNSUPPORTED_FUNCTION", `The function "${name}" is not supported.`);
	}
}

function requireArgument(name: string, value: number | undefined, count: number): number {
	if (count !== 1 || value === undefined) throw new EvalError("MATH_ARGUMENTS", `The function "${name}" requires exactly one argument.`);
	return value;
}

export function evaluateAt(expr: Expr, variable: string, value: number, scope: Scope = {}): Result<number> {
	return evaluate(expr, { ...scope, [variable]: value });
}

export function isDefinedAt(expr: Expr, variable: string, value: number, scope: Scope = {}): boolean {
	return evaluateAt(expr, variable, value, scope).ok;
}
