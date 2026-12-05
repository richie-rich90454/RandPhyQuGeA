import { describe, expect, it } from "vitest";
import { appError, describeError, fail, issue, ok, unwrap } from "../../src/core/result";
import { createRng, hashSeed, isSeed, newSeed } from "../../src/core/rng";

describe("result helpers", () => {
	it("wraps values and unwraps them", () => {
		const result = ok(3);
		expect(result.ok).toBe(true);
		expect(unwrap(result)).toBe(3);
	});

	it("describes and throws failures", () => {
		const error = appError("E_TEST", "validation", "Broken.", "More detail.", "Fix it.");
		expect(describeError(error)).toBe("Broken. More detail.");
		expect(describeError(appError("E_TEST", "validation", "Broken."))).toBe("Broken.");
		const failed = fail("E_FAIL", "storage", "Missing record.");
		expect(failed.ok).toBe(false);
		expect(() => unwrap(failed)).toThrow("E_FAIL: Missing record.");
		expect(issue("warning", "W_TEST", "Careful.")).toEqual({ severity: "warning", code: "W_TEST", message: "Careful." });
	});
});

describe("seeded random numbers", () => {
	it("hashes and reproduces streams", () => {
		expect(hashSeed("seed")).toBe(hashSeed("seed"));
		const first = createRng("seed", "stream");
		const second = createRng("seed", "stream");
		expect([first.next(), first.next(), first.next()]).toEqual([second.next(), second.next(), second.next()]);
		expect(first.fork("child").next()).toBe(createRng("seed", "stream/child").next());
	});

	it("produces bounded integers and choices", () => {
		const rng = createRng("seed");
		for (let index = 0; index < 50; index++) {
			const value = rng.int(-3, 4);
			expect(value).toBeGreaterThanOrEqual(-3);
			expect(value).toBeLessThanOrEqual(4);
			expect(rng.int(2, 2)).toBe(2);
			expect(["a", "b", "c"]).toContain(rng.pick(["a", "b", "c"]));
			expect(rng.bool(0)).toBe(false);
			expect(rng.bool(1)).toBe(true);
			expect(Number.isFinite(rng.normal(2, 0.5))).toBe(true);
		}
		expect(() => rng.int(4, 3)).toThrow("Invalid integer range.");
		expect(() => rng.pick([])).toThrow("Cannot pick from an empty array.");
	});

	it("shuffles without mutating the input", () => {
		const rng = createRng("shuffle");
		const input = [1, 2, 3, 4, 5];
		const shuffled = rng.shuffle(input);
		expect(input).toEqual([1, 2, 3, 4, 5]);
		expect(shuffled.slice().sort((left, right) => left - right)).toEqual(input);
		expect(rng.shuffle([])).toEqual([]);
	});

	it("creates and validates seeds", () => {
		expect(isSeed("abc-1234")).toBe(true);
		expect(isSeed("abc")).toBe(false);
		expect(isSeed("bad seed")).toBe(false);
		const seed = newSeed();
		expect(seed).toMatch(/^[0-9a-f]{16}$/);
		expect(isSeed(seed)).toBe(true);
	});
});
