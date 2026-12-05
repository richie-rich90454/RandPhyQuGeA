import { Rational } from "../core/rational";

export type Expr =
	| { readonly kind: "num"; readonly value: Rational }
	| { readonly kind: "sym"; readonly name: string }
	| { readonly kind: "add"; readonly terms: readonly Expr[] }
	| { readonly kind: "mul"; readonly factors: readonly Expr[] }
	| { readonly kind: "pow"; readonly base: Expr; readonly exp: Expr }
	| { readonly kind: "fn"; readonly name: MathFunction; readonly args: readonly Expr[] }
	| { readonly kind: "eq"; readonly left: Expr; readonly right: Expr }
	| { readonly kind: "piecewise"; readonly branches: readonly PiecewiseBranch[] };

export interface PiecewiseBranch {
	readonly condition: Expr;
	readonly value: Expr;
}

export type MathFunction =
	| "sin"
	| "cos"
	| "tan"
	| "asin"
	| "acos"
	| "atan"
	| "sinh"
	| "cosh"
	| "tanh"
	| "ln"
	| "log"
	| "log10"
	| "sqrt"
	| "abs"
	| "exp"
	| "floor"
	| "ceil"
	| "round"
	| "min"
	| "max";

export const MATH_FUNCTIONS: ReadonlySet<string> = new Set<MathFunction>([
	"sin",
	"cos",
	"tan",
	"asin",
	"acos",
	"atan",
	"sinh",
	"cosh",
	"tanh",
	"ln",
	"log",
	"log10",
	"sqrt",
	"abs",
	"exp",
	"floor",
	"ceil",
	"round",
	"min",
	"max"
]);

export function num(value: number | Rational | bigint): Expr {
	return { kind: "num", value: value instanceof Rational ? value : Rational.of(value) };
}

export function sym(name: string): Expr {
	return { kind: "sym", name };
}

export function add(...terms: Expr[]): Expr {
	return { kind: "add", terms };
}

export function mul(...factors: Expr[]): Expr {
	return { kind: "mul", factors };
}

export function pow(base: Expr, exp: Expr): Expr {
	return { kind: "pow", base, exp };
}

export function fn(name: MathFunction, ...args: Expr[]): Expr {
	return { kind: "fn", name, args };
}

export function eq(left: Expr, right: Expr): Expr {
	return { kind: "eq", left, right };
}

export function neg(expr: Expr): Expr {
	return mul(num(-1), expr);
}

export function sub(left: Expr, right: Expr): Expr {
	return add(left, neg(right));
}

export function div(left: Expr, right: Expr): Expr {
	return mul(left, pow(right, num(-1)));
}

export const ZERO = num(0);
export const ONE = num(1);
export const NEG_ONE = num(-1);
export const TWO = num(2);
export const HALF = num(Rational.HALF);

export function isNumber(expr: Expr, value?: number): boolean {
	if (expr.kind !== "num") return false;
	return value === undefined || expr.value.eq(Rational.of(value));
}

export function isZero(expr: Expr): boolean {
	return expr.kind === "num" && expr.value.isZero();
}

export function isOne(expr: Expr): boolean {
	return expr.kind === "num" && expr.value.eq(Rational.ONE);
}

export function isAtomic(expr: Expr): boolean {
	return expr.kind === "num" || expr.kind === "sym" || (expr.kind === "fn" && expr.args.length === 1);
}

export function symbolsIn(expr: Expr, acc: Set<string> = new Set()): Set<string> {
	switch (expr.kind) {
		case "sym":
			if (expr.name !== "pi" && expr.name !== "e") acc.add(expr.name);
			break;
		case "add":
			for (const term of expr.terms) symbolsIn(term, acc);
			break;
		case "mul":
			for (const factor of expr.factors) symbolsIn(factor, acc);
			break;
		case "pow":
			symbolsIn(expr.base, acc);
			symbolsIn(expr.exp, acc);
			break;
		case "fn":
			for (const arg of expr.args) symbolsIn(arg, acc);
			break;
		case "eq":
			symbolsIn(expr.left, acc);
			symbolsIn(expr.right, acc);
			break;
		case "piecewise":
			for (const branch of expr.branches) {
				symbolsIn(branch.condition, acc);
				symbolsIn(branch.value, acc);
			}
			break;
		case "num":
			break;
	}
	return acc;
}

export function mapExpr(expr: Expr, transform: (node: Expr) => Expr): Expr {
	const mapped = (() => {
		switch (expr.kind) {
			case "num":
			case "sym":
				return expr;
			case "add":
				return { kind: "add", terms: expr.terms.map((t) => mapExpr(t, transform)) } as Expr;
			case "mul":
				return { kind: "mul", factors: expr.factors.map((f) => mapExpr(f, transform)) } as Expr;
			case "pow":
				return { kind: "pow", base: mapExpr(expr.base, transform), exp: mapExpr(expr.exp, transform) } as Expr;
			case "fn":
				return { kind: "fn", name: expr.name, args: expr.args.map((a) => mapExpr(a, transform)) } as Expr;
			case "eq":
				return { kind: "eq", left: mapExpr(expr.left, transform), right: mapExpr(expr.right, transform) } as Expr;
			case "piecewise":
				return {
					kind: "piecewise",
					branches: expr.branches.map((b) => ({
						condition: mapExpr(b.condition, transform),
						value: mapExpr(b.value, transform)
					}))
				} as Expr;
		}
	})();
	return transform(mapped);
}
