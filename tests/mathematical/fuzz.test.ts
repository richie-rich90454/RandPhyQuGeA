import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { parseMath } from "../../src/math";
import { parseUnit } from "../../src/units";
import { validateContentPackage, validateQuestion } from "../../src/authoring";
import { validateQuestion as validateGeneratedQuestion } from "../../src/generation/api";

describe("defensive parsing and validation", () => {
	it("never throws on arbitrary mathematical input", () => {
		fc.assert(
			fc.property(fc.string({ maxLength: 200 }), (text) => {
				expect(() => parseMath(text)).not.toThrow();
			}),
			{ numRuns: 500 }
		);
	});

	it("never throws on arbitrary unit input", () => {
		fc.assert(
			fc.property(fc.string({ maxLength: 100 }), (text) => {
				expect(() => parseUnit(text)).not.toThrow();
			}),
			{ numRuns: 500 }
		);
	});

	it("never throws on arbitrary package or question shapes", () => {
		fc.assert(
			fc.property(fc.anything(), (value) => {
				expect(() => validateContentPackage(value)).not.toThrow();
				expect(() => validateQuestion(value)).not.toThrow();
				expect(() => validateGeneratedQuestion(value as never)).not.toThrow();
			}),
			{ numRuns: 300 }
		);
	});
});
