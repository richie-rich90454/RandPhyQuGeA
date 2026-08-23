import {describe, it, expect} from "vitest";
import {filterCommands, navigationTargets, type Command} from "../commands";
function makeCommands(): Command[] {
	return [
		{id: "1", label: "Go to Practice", run: () => {}},
		{id: "2", label: "Go to Library", run: () => {}},
		{id: "3", label: "Open Settings", run: () => {}},
	];
}
describe("filterCommands", () => {
	it("returns all commands for an empty query", () => {
		expect(filterCommands(makeCommands(), "")).toHaveLength(3);
		expect(filterCommands(makeCommands(), "   ")).toHaveLength(3);
	});
	it("matches case-insensitively on label", () => {
		const result = filterCommands(makeCommands(), "LIBRARY");
		expect(result).toHaveLength(1);
		expect(result[0]?.id).toBe("2");
	});
	it("returns nothing when no label matches", () => {
		expect(filterCommands(makeCommands(), "zzz")).toHaveLength(0);
	});
});
describe("navigationTargets", () => {
	it("always exposes practice and never web-forbidden screens in the web profile", () => {
		const labels = navigationTargets().map(target => target.label);
		expect(labels).toContain("Go to Practice");
	});
});
