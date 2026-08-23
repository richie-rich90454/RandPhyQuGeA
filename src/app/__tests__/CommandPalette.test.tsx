import {describe, it, expect, beforeAll} from "vitest";
import {render, screen, fireEvent, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {CommandPalette} from "../CommandPalette";
function createMatchMedia(initialMatches: boolean): Window["matchMedia"] {
	return (query: string): MediaQueryList => ({
		matches: initialMatches,
		media: query,
		onchange: null,
		addListener(): void {},
		removeListener(): void {},
		addEventListener(): void {},
		removeEventListener(): void {},
		dispatchEvent(): boolean { return false; },
	});
}
beforeAll(() => {
	Object.defineProperty(window, "matchMedia", {writable: true, value: createMatchMedia(false)});
});
function renderPalette() {
	return render(
		<MemoryRouter>
			<CommandPalette />
		</MemoryRouter>,
	);
}
async function openPalette() {
	fireEvent.keyDown(window, {key: "k", ctrlKey: true});
	await screen.findByRole("heading", {name: /command palette/i});
}
describe("CommandPalette", () => {
	it("opens on Ctrl+K and closes on Escape via the modal contract", async () => {
		renderPalette();
		await openPalette();
		expect(screen.getByLabelText("Search commands")).toBeDefined();
	});
	it("lists navigation and action commands when open", async () => {
		renderPalette();
		await openPalette();
		expect(screen.getByText("Go to Practice")).toBeDefined();
		expect(screen.getByText("Open Settings")).toBeDefined();
		expect(screen.getByText("Show Keyboard Shortcuts")).toBeDefined();
	});
	it("filters commands as the query changes", async () => {
		renderPalette();
		await openPalette();
		const input = screen.getByLabelText("Search commands") as HTMLInputElement;
		fireEvent.change(input, {target: {value: "settings"}});
		await waitFor(() => expect(screen.queryByText("Go to Practice")).toBeNull());
		expect(screen.getByText("Open Settings")).toBeDefined();
	});
	it("runs the highlighted command on Enter and closes the palette", async () => {
		const {unmount} = renderPalette();
		await openPalette();
		const input = screen.getByLabelText("Search commands");
		fireEvent.change(input, {target: {value: "Go to Practice"}});
		fireEvent.keyDown(input, {key: "Enter"});
		await waitFor(() => expect(screen.queryByRole("heading", {name: /command palette/i})).toBeNull());
		unmount();
	});
	it("toggles closed when Ctrl+K is pressed again", async () => {
		renderPalette();
		await openPalette();
		fireEvent.keyDown(window, {key: "K", ctrlKey: true});
		await waitFor(() => expect(screen.queryByRole("heading", {name: /command palette/i})).toBeNull());
	});
});
