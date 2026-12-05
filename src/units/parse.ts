import { Rational } from "../core/rational";
import { fail, ok, type Result } from "../core/result";
import { DIMENSIONLESS } from "./dimension";
import { quantity, type Quantity } from "./quantity";
import { compoundUnit, divideUnits, multiplyUnits, powerUnit, unitBySymbol, type Unit } from "./units";

const PREFIXES: ReadonlyArray<readonly [string, number]> = [
	["G", 1e9],
	["M", 1e6],
	["k", 1e3],
	["d", 0.1],
	["c", 0.01],
	["m", 0.001],
	["μ", 1e-6],
	["u", 1e-6],
	["n", 1e-9]
];

function normalizeUnitText(text: string): string {
	return text
		.replace(/\u00b7|\u22c5|\u00d7/g, "*")
		.replace(/−/g, "-")
		.replace(/²/g, "^2")
		.replace(/³/g, "^3")
		.replace(/⁻¹/g, "^-1")
		.replace(/\s+/g, "*")
		.replace(/\*+/g, "*")
		.replace(/^\*|\*$/g, "");
}

class UnitParser {
	private index = 0;
	constructor(private readonly text: string) {}

	parse(): Unit {
		const result = this.parseProduct();
		if (this.index < this.text.length) this.error("Unexpected character in unit expression.");
		return result;
	}

	private error(message: string): never {
		throw new Error(message);
	}

	private peek(): string | undefined {
		return this.text[this.index];
	}

	private parseProduct(): Unit {
		let unit = this.parsePower();
		for (;;) {
			const character = this.peek();
			if (character === "*") {
				this.index++;
				unit = multiplyUnits(unit, this.parsePower());
				continue;
			}
			if (character === "/") {
				this.index++;
				unit = divideUnits(unit, this.parsePower());
				continue;
			}
			break;
		}
		return unit;
	}

	private parsePower(): Unit {
		const base = this.parseFactor();
		if (this.peek() === "^") {
			this.index++;
			let sign = 1;
			if (this.peek() === "-") {
				sign = -1;
				this.index++;
			}
			const start = this.index;
			while (/[0-9]/.test(this.peek() ?? "")) this.index++;
			if (start === this.index) this.error("An exponent requires an integer.");
			const exponent = Number(this.text.slice(start, this.index)) * sign;
			return powerUnit(base, exponent);
		}
		return base;
	}

	private parseFactor(): Unit {
		if (this.peek() === "(") {
			this.index++;
			const inner = this.parseProduct();
			if (this.peek() !== ")") this.error("Expected a closing parenthesis.");
			this.index++;
			return inner;
		}
		const start = this.index;
		while (/[A-Za-zμ°Ω_]/.test(this.peek() ?? "")) this.index++;
		if (start === this.index) this.error("Expected a unit symbol.");
		const symbol = this.text.slice(start, this.index);
		return this.resolveSymbol(symbol);
	}

	private resolveSymbol(symbol: string): Unit {
		const direct = unitBySymbol(symbol);
		if (direct) return direct;
		for (const [prefix, factor] of PREFIXES) {
			if (!symbol.startsWith(prefix)) continue;
			const rest = symbol.slice(prefix.length);
			if (!rest) continue;
			const base = unitBySymbol(rest);
			if (!base || base.offset !== 0) continue;
			return {
				...base,
				id: `prefixed:${prefix}${base.id}`,
				symbol,
				factor: base.factor * factor,
				exactConversion: base.exactConversion,
				kind: "prefixed"
			};
		}
		this.error(`Unknown unit "${symbol}".`);
	}
}

export function parseUnit(text: string): Result<Unit> {
	const normalized = normalizeUnitText(text);
	if (!normalized) return ok(compoundUnit(DIMENSIONLESS, ""));
	try {
		const parser = new UnitParser(normalized);
		return ok(parser.parse());
	} catch (error) {
		return fail(
			"UNITS_PARSE_INVALID",
			"dimensions",
			"The unit could not be parsed.",
			error instanceof Error ? error.message : String(error),
			"Use SI symbols and compound forms such as m/s^2 or kg*m/s^2."
		);
	}
}

export function parseQuantity(text: string, defaultUnit?: Unit): Result<Quantity> {
	const trimmed = text.trim();
	if (!trimmed) return fail("QUANTITY_EMPTY", "validation", "A value is required.");
	const match = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)(?:\s*(?:±|\+\/-)\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?))?\s*(.*)$/.exec(trimmed);
	if (!match) {
		return fail("QUANTITY_PARSE_INVALID", "validation", "The value could not be read.", "Enter a number and an optional unit, such as 9.8 m/s^2.");
	}
	const numericText = match[1]!;
	const uncertaintyText = match[2];
	let unitText = match[3]!.trim();
	if (unitText.startsWith("(") && unitText.endsWith(")")) unitText = unitText.slice(1, -1).trim();
	const value = Rational.parse(numericText);
	if (!value) return fail("QUANTITY_PARSE_NUMBER", "validation", "The numeric part is invalid.");
	const unitResult = unitText ? parseUnit(unitText) : ok(defaultUnit ?? compoundUnit(DIMENSIONLESS, ""));
	if (!unitResult.ok) return unitResult;
	const uncertaintyValue = uncertaintyText ? Rational.parse(uncertaintyText) : null;
	return ok(
		quantity(value, unitResult.value, uncertaintyValue ? { absolute: uncertaintyValue.toNumber() } : undefined)
	);
}

export function formatUnit(unit: Unit): string {
	return unit.symbol;
}
