import type { JSX } from "@solidjs/web";
import { createMemo, Match, Switch } from "solid-js";
import { AppShell } from "./AppShell";
import { currentRoute } from "./router";
import type { Command } from "./CommandPalette";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

const navigationCommands: readonly Command[] = [
	{ id: "nav.home", label: "Home", hint: "Overview", path: "/", group: "Navigate" },
	{ id: "nav.learn", label: "Learn", hint: "Textbook and curriculum", path: "/learn", group: "Navigate" },
	{ id: "nav.practice", label: "Practice", hint: "Generated questions", path: "/practice", group: "Navigate" },
	{ id: "nav.examine", label: "Examine", hint: "Timed examinations", path: "/examine", group: "Navigate" },
	{ id: "nav.explore", label: "Explore", hint: "Simulations and experiments", path: "/explore", group: "Navigate" },
	{ id: "nav.library", label: "Library", hint: "Saved work and progress", path: "/library", group: "Navigate" },
	{ id: "nav.create", label: "Create", hint: "Authoring and packages", path: "/create", group: "Navigate" },
	{ id: "nav.settings", label: "Settings", hint: "Appearance and data", path: "/settings", group: "Navigate" }
];

export function App(): JSX.Element {
	const section = createMemo(() => currentRoute().segments[0] ?? "");

	return (
		<AppShell profileName="Local learner" commands={navigationCommands}>
			<Switch fallback={<NotFoundPage />}>
				<Match when={section() === ""}>
					<HomePage />
				</Match>
				<Match when={section() === "search"}>
					<NotFoundPage />
				</Match>
			</Switch>
		</AppShell>
	);
}
