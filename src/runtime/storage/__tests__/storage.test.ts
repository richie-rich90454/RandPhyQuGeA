import {describe, it, expect, beforeEach} from "vitest";
import {MemoryAdapter} from "../MemoryAdapter";
import {IndexedDbAdapter} from "../IndexedDbAdapter";
import {storage} from "../index";
import {profile, isWeb, isDesktop} from "../../profile";
describe("MemoryAdapter", () => {
	it("stores, reads, and removes values in memory", async () => {
		const adapter = new MemoryAdapter();
		expect(await adapter.get("missing")).toBeNull();
		await adapter.set("k", "v");
		expect(await adapter.get("k")).toBe("v");
		await adapter.remove("k");
		expect(await adapter.get("k")).toBeNull();
	});
});
describe("IndexedDbAdapter (localStorage fallback in test env)", () => {
	beforeEach(() => {
		localStorage.clear();
	});
	it("round-trips values via the fallback store", async () => {
		const adapter = new IndexedDbAdapter();
		await adapter.set("topic", "mechanics");
		expect(await adapter.get("topic")).toBe("mechanics");
		await adapter.remove("topic");
		expect(await adapter.get("topic")).toBeNull();
	});
});
describe("selected storage adapter", () => {
	beforeEach(() => {
		localStorage.clear();
	});
	it("round-trips through the profile-selected adapter", async () => {
		await storage.set("key", "value");
		expect(await storage.get("key")).toBe("value");
		await storage.remove("key");
		expect(await storage.get("key")).toBeNull();
	});
});
describe("runtime profile", () => {
	it("resolves to desktop in the test environment (not 'web')", () => {
		expect(profile).toBe("desktop");
		expect(isDesktop).toBe(true);
		expect(isWeb).toBe(false);
	});
});
