import { Rational } from "../core/rational";
import type { Expr } from "./ast";
import { splitCoefficient } from "./simplify";

const GREEK: Readonly<Record<string, string>> = {
	alpha: "\\alpha",
	beta: "\\beta",
	gamma: "\\gamma",
	delta: "\\delta",
	Delta: "\\Delta",
	epsilon: "\\epsilon",
	theta: "\\theta",
	lambda: "\\lambda",
	mu: "\\mu",
	rho: "\\rho",
	sigma: "\\sigma",
	tau: "\\tau",
	phi: "\\phi",
	omega: "\\omega",
	Omega: "\\Omega",
	pi: "\\pi"
};

function formatSymbol(name: string): string {
	if (name in GREEK) return GREEK[name]!;
	if (name === "e") return "e";
	const parts = name.split("_");
	if (parts.length > 1) {
		return `${escapeName(parts[0]!)}_${escapeName(parts.slice(1).join("_"))}`;
	}
	return escapeName(name);
}

function escapeName(name: string): string {
	if (name.length === 1) return name;
	if (name in GREEK) return GREEK[name]!;
	return `\\mathrm{${name.replace(/[{}]/g, "")}}`;
}

function rationalTeX(value: Rational): string {
	if (value.d === 1n) return value.n.toString();
	return `\\frac{${value.n}}{${value.d}}`;
}

function needsParentheses(expr: Expr): boolean {
	return expr.kind === "add" || expr.kind === "eq";
}

export function toLatex(expr: Expr): string {
	switch (expr.kind) {
		case "num":
			return rationalTeX(expr.value);
		case "sym":
			return formatSymbol(expr.name);
		case "add":
			return addTeX(expr.terms);
		case "mul":
			return mulTeX(expr.factors);
		case "pow":
			return powTeX(expr.base, expr.exp);
		case "fn":
			return fnTeX(expr.name, expr.args);
		case "eq":
			return `${toLatex(expr.left)} = ${toLatex(expr.right)}`;
		case "piecewise":
			return `\\begin{cases}${expr.branches
				.map((branch) => `${toLatex(branch.value)} & \\text{if } ${toLatex(branch.condition)}`)
				.join(" \\\\ ")}\\end{cases}`;
	}
}

function addTeX(terms: readonly Expr[]): string {
	if (terms.length === 0) return "0";
	let output = "";
	terms.forEach((term, index) => {
		const { coefficient, rest } = splitCoefficient(term);
		const negative = coefficient.sign() < 0;
		const absolute = coefficient.abs();
		let part: string;
		if (rest.kind === "num" && rest.value.eq(Rational.ONE)) {
			part = rationalTeX(absolute);
		} else if (absolute.eq(Rational.ONE)) {
			part = toLatex(rest);
		} else {
			part = `${rationalTeX(absolute)}${mulJoiner(rest)}${toLatex(rest)}`;
		}
		if (index === 0) output += negative ? `-${part}` : part;
		else output += negative ? ` - ${part}` : ` + ${part}`;
	});
	return output;
}

function mulJoiner(expr: Expr): string {
	return expr.kind === "num" || expr.kind === "sym" ? "\\," : "\\,";
}

function mulTeX(factors: readonly Expr[]): string {
	let coefficient = Rational.ONE;
	const numerator: Expr[] = [];
	const denominator: Expr[] = [];
	for (const factor of factors) {
		if (factor.kind === "num") {
			coefficient = coefficient.mul(factor.value);
			continue;
		}
		if (factor.kind === "pow" && factor.exp.kind === "num" && !factor.exp.value.isInteger() && factor.exp.value.sign() < 0) {
			denominator.push({ kind: "pow", base: factor.base, exp: { kind: "num", value: factor.exp.value.abs() } });
			continue;
		}
		if (factor.kind === "pow" && factor.exp.kind === "num" && factor.exp.value.isInteger() && factor.exp.value.sign() < 0) {
			const positive = factor.exp.value.neg();
			denominator.push(positive.eq(Rational.ONE) ? factor.base : { kind: "pow", base: factor.base, exp: { kind: "num", value: positive } });
			continue;
		}
		numerator.push(factor);
	}
	const negative = coefficient.sign() < 0;
	const absolute = coefficient.abs();
	const numeratorParts: string[] = [];
	if (!absolute.eq(Rational.ONE)) {
		if (absolute.d === 1n) numeratorParts.push(absolute.n.toString());
		else {
			denominator.push({ kind: "num", value: absolute.d === 0n ? Rational.ONE : Rational.of(absolute.d) });
			numeratorParts.push(absolute.n.toString());
		}
	}
	for (const factor of numerator) {
		const tex = toLatex(factor);
		numeratorParts.push(needsParentheses(factor) ? `\\left(${tex}\\right)` : tex);
	}
	if (numeratorParts.length === 0) numeratorParts.push("1");
	let numeratorText =
		numeratorParts.length === 1 && numeratorParts[0] === "1"
			? "1"
			: numeratorParts.join("\\,");
	if (numeratorParts[0] === "1" && numeratorParts.length > 1) numeratorText = numeratorParts.slice(1).join("\\,");
	const denominatorText = denominator.map(toLatex).join("\\,");
	let result = denominatorText ? `\\frac{${numeratorText}}{${denominatorText}}` : numeratorText;
	if (negative) result = `-${result}`;
	return result;
}

function powTeX(base: Expr, exponent: Expr): string {
	if (exponent.kind === "num" && exponent.value.eq(Rational.HALF)) {
		const tex = toLatex(base);
		return `\\sqrt{${tex}}`;
	}
	if (exponent.kind === "num" && exponent.value.eq(Rational.of(-1, 2))) {
		return `\\frac{1}{\\sqrt{${toLatex(base)}}}`;
	}
	const baseTeX = needsParentheses(base) ? `\\left(${toLatex(base)}\\right)` : toLatex(base);
	const exponentTeX = toLatex(exponent);
	return `${baseTeX}^{${exponentTeX}}`;
}

function fnTeX(name: string, args: readonly Expr[]): string {
	const first = args[0];
	if (!first) return `\\mathrm{${name}}()`;
	if (name === "abs") return `\\left|${toLatex(first)}\\right|`;
	if (name === "sqrt") return `\\sqrt{${toLatex(first)}}`;
	if (name === "exp") return `e^{${toLatex(first)}}`;
	if (name === "min" || name === "max") {
		return `\\operatorname{${name}}\\left(${args.map(toLatex).join(",\\ ")}\\right)`;
	}
	const latexName = name === "ln" ? "\\ln" : name === "log" || name === "log10" ? "\\log" : `\\${name}`;
	const inner = args.map(toLatex).join(",\\ ");
	return `${latexName}\\left(${inner}\\right)`;
}

export function toPlainText(expr: Expr): string {
	switch (expr.kind) {
		case "num":
			return expr.value.toString();
		case "sym":
			return expr.name;
		case "add":
			return expr.terms
				.map((term, index) => {
					const text = toPlainText(term);
					if (index === 0) return text;
					return text.startsWith("-") ? ` - ${text.slice(1)}` : ` + ${text}`;
				})
				.join("");
		case "mul":
			return expr.factors.map((factor) => (needsParentheses(factor) ? `(${toPlainText(factor)})` : toPlainText(factor))).join("*");
		case "pow":
			return `${needsParentheses(expr.base) ? `(${toPlainText(expr.base)})` : toPlainText(expr.base)}^${needsParentheses(expr.exp) ? `(${toPlainText(expr.exp)})` : toPlainText(expr.exp)}`;
		case "fn":
			return `${expr.name}(${expr.args.map(toPlainText).join(", ")})`;
		case "eq":
			return `${toPlainText(expr.left)} = ${toPlainText(expr.right)}`;
		case "piecewise":
			return expr.branches.map((branch) => `${toPlainText(branch.value)} if ${toPlainText(branch.condition)}`).join("; ");
	}
}
