import {describe, it, expect, beforeAll} from "vitest";
import {render, screen, waitFor} from "@testing-library/react";
import {ErrorBoundary} from "../components/ErrorBoundary";
import {ToastProvider} from "../components/ui";
import {ServiceProvider} from "../components/providers/ServiceProvider";
import App from "../App";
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
function Boot() {
	return (
		<ErrorBoundary>
			<ToastProvider>
				<ServiceProvider>
					<App />
				</ServiceProvider>
			</ToastProvider>
		</ErrorBoundary>
	);
}
describe("App boot", () => {
	it("mounts every branch of the tree inside the router without crashing", async () => {
		render(<Boot />);
		await screen.findByRole("banner");
		expect(screen.getByRole("main")).toBeDefined();
	});
	it("reaches the practice surface once the specification loads", async () => {
		render(<Boot />);
		await waitFor(() => expect(screen.getByText("Question")).toBeDefined(), {timeout: 10_000});
		expect(screen.getByLabelText(/app navigation/i)).toBeDefined();
	});
});
