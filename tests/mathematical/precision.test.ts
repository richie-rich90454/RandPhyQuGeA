import { describe, expect, it } from "vitest";
import { evaluateDecimal, formatDecimal, parseMath } from "../../src/math";
function parse(text: string) {
  const result = parseMath(text);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}
describe("arbitrary-precision decimal evaluation", () => {
  it("preserves exact decimals beyond binary floating-point precision", () => {
    const result = evaluateDecimal(parse("0.1 + 0.2"), {}, 34);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.toString()).toBe("0.3");
  });
  it("computes high-precision pi-based expressions", () => {
    const result = evaluateDecimal(parse("pi"), {}, 50);
    expect(result.ok).toBe(true);
    if (result.ok) expect(formatDecimal(result.value, 40).startsWith("3.141592653589793238462643383279502884197")).toBe(true);
  });
  it("evaluates rationals and functions at the requested precision", () => {
    const result = evaluateDecimal(parse("sqrt(2)^2 + 1/3"), {}, 40);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.toNumber()).toBeCloseTo(7 / 3, 14);
  });
  it("reports domain errors explicitly", () => {
    const result = evaluateDecimal(parse("sqrt(-1)"));
    expect(result.ok).toBe(false);
  });
});
