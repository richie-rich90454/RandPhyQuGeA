import type { JSX } from "@solidjs/web";
import { createSignal, For, onSettled, Show } from "solid-js";
import { isActive, linkTo, navigate } from "./router";
import {
	BookIcon,
	ClipboardIcon,
	CompassIcon,
	ContrastIcon,
	CreateIcon,
	HomeIcon,
	LibraryIcon,
	MoonIcon,
	PencilIcon,
	SearchIcon,
	SettingsIcon,
	SunIcon
} from "../ui/icons";
import { CommandPalette, type Command } from "./CommandPalette";
import { highContrast, setHighContrast, setThemePreference, systemDark, themePreference } from "./theme";

interface NavigationItem {
	readonly href: string;
	readonly label: string;
	readonly icon: (props: { size?: number }) => JSX.Element;
}

const primaryNavigation: readonly NavigationItem[] = [
	{ href: "/learn", label: "Learn", icon: BookIcon },
	{ href: "/practice", label: "Practice", icon: PencilIcon },
	{ href: "/examine", label: "Examine", icon: ClipboardIcon },
	{ href: "/explore", label: "Explore", icon: CompassIcon },
	{ href: "/library", label: "Library", icon: LibraryIcon },
	{ href: "/create", label: "Create", icon: CreateIcon }
];

export interface AppShellProps {
	readonly children: JSX.Element;
	readonly commands: readonly Command[];
	readonly profileName: string;
}

export function AppShell(props: AppShellProps): JSX.Element {
	const [paletteOpen, setPaletteOpen] = createSignal(false);

	onSettled(() => {
		const handler = (event: KeyboardEvent) => {
			if (document.querySelector("dialog[open]")) return;
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setPaletteOpen((open) => !open);
			}
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	});

	const resolvedDark = () => {
		const preference = themePreference();
		if (preference === "dark") return true;
		if (preference === "light") return false;
		return systemDark();
	};

	const toggleTheme = () => {
		setThemePreference(resolvedDark() ? "light" : "dark");
	};

	return (
		<div class="app-shell">
			<a class="skip-link" href="#main-content" onClick={(event) => {
				event.preventDefault();
				const main = document.getElementById("main-content");
				main?.focus();
				main?.scrollIntoView({ block: "start" });
			}}>
				Skip to content
			</a>
			<aside class="rail" aria-label="Primary navigation">
				<nav class="rail-nav">
					<a class="rail-link" href={linkTo("/")} aria-current={isActive("/") ? "page" : undefined}>
						<HomeIcon />
						<span>Home</span>
					</a>
					<For each={primaryNavigation}>
						{(item) => (
							<a class="rail-link" href={linkTo(item.href)} aria-current={isActive(item.href) ? "page" : undefined}>
								<item.icon />
								<span>{item.label}</span>
							</a>
						)}
					</For>
				</nav>
				<div class="rail-footer">
					<button type="button" class="rail-link" onClick={() => setPaletteOpen(true)}>
						<SearchIcon />
						<span>Search</span>
					</button>
					<a class="rail-link" href={linkTo("/settings")} aria-current={isActive("/settings") ? "page" : undefined}>
						<SettingsIcon />
						<span>Settings</span>
					</a>
					<a class="rail-profile" href={linkTo("/library")}>
						<span class="rail-profile-mark" aria-hidden="true">
							{props.profileName.trim().charAt(0).toUpperCase() || "R"}
						</span>
						<strong>{props.profileName}</strong>
					</a>
				</div>
			</aside>

			<div class="main-column">
				<header class="topbar">
					<button type="button" class="search-trigger" onClick={() => setPaletteOpen(true)}>
						<SearchIcon />
						<span>Search physics content</span>
						<kbd>Ctrl K</kbd>
					</button>
					<div class="topbar-spacer" />
					<button
						type="button"
						class="icon-button"
						aria-label={resolvedDark() ? "Switch to light theme" : "Switch to dark theme"}
						onClick={toggleTheme}
					>
						<Show when={resolvedDark()} fallback={<MoonIcon size={18} />}>
							<SunIcon size={18} />
						</Show>
					</button>
					<button
						type="button"
						class="icon-button"
						aria-label="High contrast"
						aria-pressed={highContrast() ? "true" : "false"}
						onClick={() => setHighContrast(!highContrast())}
					>
						<ContrastIcon size={18} />
					</button>
					<button type="button" class="icon-button" aria-label="Settings" onClick={() => navigate("/settings")}>
						<SettingsIcon size={18} />
					</button>
				</header>
				<main class="main-content" id="main-content" tabindex="-1">
					{props.children}
				</main>
				<footer class="site-footer no-print">
					<p>
						Independent educational project. Not affiliated with or endorsed by the College Board. AP® is a registered trademark of the College Board.
					</p>
					<a href={linkTo("/legal")}>Legal notices</a>
				</footer>
				<nav class="mobile-nav" aria-label="Primary navigation">
					<For each={primaryNavigation}>
						{(item) => (
							<a href={linkTo(item.href)} aria-current={isActive(item.href) ? "page" : undefined}>
								<item.icon size={20} />
								<span>{item.label}</span>
							</a>
						)}
					</For>
				</nav>
			</div>
			<CommandPalette open={paletteOpen()} onClose={() => setPaletteOpen(false)} commands={props.commands} />
		</div>
	);
}
