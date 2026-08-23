import {describe, it, expect} from "vitest";
import {practiceModeRegistry} from "../registry";
import "../single";
import "../mental";
describe("practiceModeRegistry", () => {
	it("registers the built-in Single and Mental modes", () => {
		expect(practiceModeRegistry.has("Single")).toBe(true);
		expect(practiceModeRegistry.has("Mental")).toBe(true);
	});
	it("exposes label, description, and controls for each mode", () => {
		for (const mode of practiceModeRegistry.list()) {
			expect(mode.label.length).toBeGreaterThan(0);
			expect(mode.description.length).toBeGreaterThan(0);
			expect(typeof mode.Controls).toBe("function");
		}
	});
	it("returns undefined for unknown modes", () => {
		expect(practiceModeRegistry.get("nonexistent")).toBeUndefined();
	});
});
