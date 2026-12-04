import { Rational } from "../core/rational";
import { fail, ok, type Result } from "../core/result";
import { add, div, eq, fn, MATH_FUNCTIONS, mul, neg, num, pow, sym, type Expr, type MathFunction } from "./ast";

type TokenType = "number" | "name" | "operator" | "lparen" | "rparen" | "comma" | "equals" | "bar";

interface Token {
	readonly type: TokenType;
	readonly value: string;
	readonly position: number;
}

const OPERATORS = new Set(["+", "-", "*", "/", "^", "×", "÷", "−"]);

export function normalizeMathInput(input: string): string {
	let text = input.trim();
	text = text.replace(/\$\$?/g, "");
	text = text.replace(/\\left|\\right/g, "");
	text = text.replace(/\\,|\\;|\\!|\\ /g, " ");
	text = text.replace(/\\cdot|\\times/g, "*");
	text = text.replace(/\\div/g, "/");
	text = text.replace(/\\pi/g, "pi");
	text = text.replace(/\\theta/g, "theta");
	text = text.replace(/\\alpha/g, "alpha");
	text = text.replace(/\\beta/g, "beta");
	text = text.replace(/\\omega/g, "omega");
	text = text.replace(/\\mu/g, "mu");
	text = text.replace(/\\Delta/g, "Delta");
	text = text.replace(/\\delta/g, "delta");
	text = text.replace(/\\lambda/g, "lambda");
	text = text.replace(/\\rho/g, "rho");
	text = text.replace(/\\(sin|cos|tan|sqrt|ln|log|exp|abs|min|max|asin|acos|atan)/g, "$1");
	for (let i = 0; i < 6; i++) {
		const next = text
			.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
			.replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)")
			.replace(/\^\{([^{}]*)\}/g, "^($1)")
			.replace(/_\{([^{}]*)\}/g, "_$1");
		if (next === text) break;
		text = next;
	}
	text = text.replace(/[−–]/g, "-");
	text = text.replace(/×/g, "*").replace(/÷/g, "/");
	text = text.replace(/π/g, "pi").replace(/√/g, "sqrt");
	text = text.replace(/²/g, "^2").replace(/³/g, "^3").replace(/¹/g, "^1");
	text = text.replace(/∞/g, "Infinity");
	text = text.replace(/\s+/g, " ").trim();
	return text;
}

function tokenize(input: string): Result<Token[]> {
	const tokens: Token[] = [];
	let index = 0;
	while (index < input.length) {
		const char = input[index]!;
		if (/\s/.test(char)) {
			index++;
			continue;
		}
		if (/[0-9.]/.test(char)) {
			const start = index;
			while (index < input.length && /[0-9]/.test(input[index]!)) index++;
			if (input[index] === ".") {
				index++;
				while (index < input.length && /[0-9]/.test(input[index]!)) index++;
			}
			if (input[index] === "e" || input[index] === "E") {
				const save = index;
				index++;
				if (input[index] === "+" || input[index] === "-") index++;
				if (/[0-9]/.test(input[index] ?? "")) {
					while (index < input.length && /[0-9]/.test(input[index]!)) index++;
				} else {
					index = save;
				}
			}
			const raw = input.slice(start, index);
			if (raw === ".") return fail("MATH_PARSE_NUMBER", "mathematics", "A decimal point must be followed by a digit.");
			tokens.push({ type: "number", value: raw, position: start });
			continue;
		}
		if (/[a-zA-Z_]/.test(char)) {
			const start = index;
			while (index < input.length && /[a-zA-Z0-9_]/.test(input[index]!)) index++;
			tokens.push({ type: "name", value: input.slice(start, index), position: start });
			continue;
		}
		if (char === "(") {
			tokens.push({ type: "lparen", value: char, position: index++ });
			continue;
		}
		if (char === ")") {
			tokens.push({ type: "rparen", value: char, position: index++ });
			continue;
		}
		if (char === ",") {
			tokens.push({ type: "comma", value: char, position: index++ });
			continue;
		}
		if (char === "=") {
			tokens.push({ type: "equals", value: char, position: index++ });
			continue;
		}
		if (char === "|") {
			tokens.push({ type: "bar", value: char, position: index++ });
			continue;
		}
		if (OPERATORS.has(char)) {
			tokens.push({ type: "operator", value: char, position: index++ });
			continue;
		}
		return fail(
			"MATH_PARSE_CHARACTER",
			"mathematics",
			`Unsupported character "${char}".`,
			`Position ${index + 1} in the expression.`,
			"Use numbers, variable names, parentheses, and standard operators."
		);
	}
	return ok(tokens);
}

class Parser {
	private index = 0;

	constructor(private readonly tokens: readonly Token[]) {}

	parse(): Expr {
		const expression = this.parseEquation();
		if (this.index < this.tokens.length) {
			this.error("Unexpected token after the expression.");
		}
		return expression;
	}

	private peek(): Token | undefined {
		return this.tokens[this.index];
	}

	private error(message: string): never {
		const token = this.peek();
		throw new MathParseError(message, token?.position ?? 0, token?.value);
	}

	private parseEquation(): Expr {
		const left = this.parseAdditive();
		if (this.peek()?.type === "equals") {
			this.index++;
			const right = this.parseAdditive();
			if (this.peek()?.type === "equals") {
				this.error("Chained equalities are not supported. Write separate equations.");
			}
			return eq(left, right);
		}
		return left;
	}

	private parseAdditive(): Expr {
		let left = this.parseMultiplicative();
		while (this.peek()?.type === "operator" && (this.peek()?.value === "+" || this.peek()?.value === "-" || this.peek()?.value === "−")) {
			const operator = this.tokens[this.index++]!.value;
			const right = this.parseMultiplicative();
			left = operator === "+" ? add(left, right) : add(left, neg(right));
		}
		return left;
	}

	private startsPrimary(token: Token | undefined): boolean {
		if (!token) return false;
		return token.type === "number" || token.type === "name" || token.type === "lparen" || token.type === "bar";
	}

	private parseMultiplicative(): Expr {
		let left = this.parseUnary();
		for (;;) {
			const token = this.peek();
			if (!token) break;
			if (token.type === "operator" && (token.value === "*" || token.value === "/" || token.value === "×" || token.value === "÷")) {
				this.index++;
				const right = this.parseUnary();
				left = token.value === "*" || token.value === "×" ? mul(left, right) : div(left, right);
				continue;
			}
			if (this.startsPrimary(token)) {
				const right = this.parseUnary();
				left = mul(left, right);
				continue;
			}
			break;
		}
		return left;
	}

	private parseUnary(): Expr {
		const token = this.peek();
		if (token?.type === "operator" && (token.value === "-" || token.value === "−")) {
			this.index++;
			return neg(this.parseUnary());
		}
		if (token?.type === "operator" && token.value === "+") {
			this.index++;
			return this.parseUnary();
		}
		return this.parsePower();
	}

	private parsePower(): Expr {
		const base = this.parsePrimary();
		if (this.peek()?.type === "operator" && this.peek()?.value === "^") {
			this.index++;
			const exponent = this.parseUnary();
			return pow(base, exponent);
		}
		return base;
	}

	private parsePrimary(): Expr {
		const token = this.peek();
		if (!token) this.error("Expected a number, variable, or parenthesized expression.");
		if (token.type === "number") {
			this.index++;
			const value = Rational.parse(token.value);
			if (!value) this.error(`"${token.value}" is not a valid number.`);
			return num(value);
		}
		if (token.type === "name") {
			this.index++;
			const name = token.value;
			if (this.peek()?.type === "lparen" && MATH_FUNCTIONS.has(name)) {
				this.index++;
				const args = this.parseArguments();
				return fn(name as MathFunction, ...args);
			}
			if (name === "pi" || name === "e" || name === "Infinity") return sym(name);
			return sym(name);
		}
		if (token.type === "lparen") {
			this.index++;
			const inner = this.parseEquation();
			if (this.peek()?.type !== "rparen") this.error("Expected a closing parenthesis.");
			this.index++;
			return inner;
		}
		if (token.type === "bar") {
			this.index++;
			const inner = this.parseAdditive();
			if (this.peek()?.type !== "bar") this.error("Expected a closing absolute-value bar.");
			this.index++;
			return fn("abs", inner);
		}
		this.error("Expected a number, variable, or parenthesized expression.");
	}

	private parseArguments(): Expr[] {
		const args: Expr[] = [];
		if (this.peek()?.type === "rparen") {
			this.index++;
			return args;
		}
		for (;;) {
			args.push(this.parseAdditive());
			const token = this.peek();
			if (token?.type === "comma") {
				this.index++;
				continue;
			}
			if (token?.type === "rparen") {
				this.index++;
				return args;
			}
			this.error("Expected a comma or a closing parenthesis in the function arguments.");
		}
	}
}

export class MathParseError extends Error {
	readonly position: number;
	readonly token?: string;
	constructor(message: string, position: number, token?: string) {
		super(message);
		this.name = "MathParseError";
		this.position = position;
		this.token = token;
	}
}

export function parseMath(input: string): Result<Expr> {
	const normalized = normalizeMathInput(input);
	if (!normalized) {
		return fail("MATH_PARSE_EMPTY", "mathematics", "The expression is empty.");
	}
	if (normalized.length > 4000) {
		return fail("MATH_PARSE_TOO_LONG", "mathematics", "The expression is too long.", "The limit is 4000 characters.");
	}
	const tokens = tokenize(normalized);
	if (!tokens.ok) return tokens;
	try {
		const parser = new Parser(tokens.value);
		return ok(parser.parse());
	} catch (error) {
		if (error instanceof MathParseError) {
			return fail(
				"MATH_PARSE_INVALID",
				"mathematics",
				error.message,
				error.token ? `Near "${error.token}" at position ${error.position + 1}.` : `At position ${error.position + 1}.`,
				"Check parentheses, operators, and function names."
			);
		}
		return fail("MATH_PARSE_FAILURE", "mathematics", "The expression could not be parsed.", String(error));
	}
}

export function parseEquation(input: string): Result<Expr> {
	const parsed = parseMath(input);
	if (!parsed.ok) return parsed;
	return ok(parsed.value);
}
