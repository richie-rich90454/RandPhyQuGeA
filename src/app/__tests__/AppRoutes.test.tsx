import {describe, it, expect, beforeAll} from "vitest";
import {render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {AppRoutes} from "../AppRoutes";
import {ToastProvider} from "../../components/ui";
import {ServiceProvider} from "../../components/providers/ServiceProvider";
function wrapper(initialEntry: string) {
	return function Wrapper({children}: {children?: React.ReactNode}) {
		return (
			<MemoryRouter initialEntries={[initialEntry]}>
				<ToastProvider>
					<ServiceProvider>{children}</ServiceProvider>
				</ToastProvider>
			</MemoryRouter>
		);
	};
}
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
describe("AppRoutes", () => {
	it("redirects the root path to the practice screen", () => {
		render(<AppRoutes />, {wrapper: wrapper("/")});
		expect(screen.getByText("Question")).toBeDefined();
	});
	it("renders the practice screen at /practice", () => {
		render(<AppRoutes />, {wrapper: wrapper("/practice")});
		expect(screen.getByText("Question")).toBeDefined();
	});
	it("renders the desktop-only screens in the desktop profile", () => {
		for (const [path, heading] of [
			["/library", "Library"],
			["/dashboard", "Dashboard"],
			["/stats", "Stats"],
			["/study-plans", "Study Plans"],
		] as const) {
			const {unmount} = render(<AppRoutes />, {wrapper: wrapper(path)});
			expect(screen.getByRole("heading", {name: heading})).toBeDefined();
			unmount();
		}
	});
	it("lists registered content packs on the library screen", () => {
		render(<AppRoutes />, {wrapper: wrapper("/library")});
		expect(screen.getByText("Default Physics")).toBeDefined();
	});
	it("falls back to practice for unknown paths", () => {
		render(<AppRoutes />, {wrapper: wrapper("/nonexistent")});
		expect(screen.getByText("Question")).toBeDefined();
	});
});
