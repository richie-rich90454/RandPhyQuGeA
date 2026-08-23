import {describe, it, expect} from "vitest";
import {contentPackRegistry} from "../registry";
// oxlint-disable-next-line import/no-unassigned-import
import "../packs/defaultPhysics";
describe("contentPackRegistry", () => {
	it("registers the default physics pack", () => {
		const pack = contentPackRegistry.get("default-physics");
		expect(pack).toBeDefined();
		expect(pack?.title).toBe("Default Physics");
		expect(pack?.specText.length).toBeGreaterThan(0);
	});
	it("lists packs with required metadata", () => {
		for (const pack of contentPackRegistry.list()) {
			expect(pack.id.length).toBeGreaterThan(0);
			expect(pack.description.length).toBeGreaterThan(0);
			expect(pack.version.length).toBeGreaterThan(0);
		}
	});
	it("returns a default pack and undefined for unknown ids", () => {
		expect(contentPackRegistry.getDefault()?.id).toBe("default-physics");
		expect(contentPackRegistry.get("nonexistent")).toBeUndefined();
	});
});
