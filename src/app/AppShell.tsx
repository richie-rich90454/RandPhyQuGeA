import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { isActive, linkTo, navigate } from "./router";
import {
	BookIcon,
	ClipboardIcon,
	CompassIcon,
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
import { highContrast, setHighContrast, setThemePreference, themePreference } from "./theme";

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

	createEffect(
		() => true,
		() => {
			const handler = (event: KeyboardEvent) => {
				if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
					event.preventDefault();
					setPaletteOpen((open) => !open);
				}
			};
			window.addEventListener("keydown", handler);
			onCleanup(() => window.removeEventListener("keydown", handler));
		}
	);

	const toggleTheme = () => {
		const theme = themePreference();
		if (theme === "dark") setThemePreference("light");
		else setThemePreference("dark");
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
				<a class="rail-brand" href={linkTo("/")}>
					<svg viewBox="0 0 64 64" aria-hidden="true">
						<rect width="64" height="64" rx="8" fill="var(--navy)" />
						<path
							d="M16 46V18h9c7 0 11 4 11 10 0 4-2 7-5 9l7 9h-8l-6-8h-2v8h-6zm6-14h3c3 0 5-1 5-4s-2-4-5-4h-3v8z"
							fill="var(--surface)"
						/>
						<circle cx="47" cy="22" r="3" fill="var(--accent)" />
						<path d="M47 27v13M41 33h12" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" />
					</svg>
					<span>
						<span class="brand-name">RandPhyQuGeA</span>
						<span class="brand-subtitle">Physics, computed.</span>
					</span>
				</a>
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
					<button type="button" class="rail-link" style={{ width: "100%" }} onClick={() => setPaletteOpen(true)}>
						<SearchIcon />
						<span>Search</span>
					</button>
					<a class="rail-link" href={linkTo("/settings")} aria-current={isActive("/settings") ? "page" : undefined}>
						<SettingsIcon />
						<span>Settings</span>
					</a>
					<div class="rail-profile">
						<span>
							<strong>{props.profileName}</strong>
							<span>Local profile</span>
						</span>
					</div>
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
						aria-label={themePreference() === "dark" ? "Switch to light theme" : "Switch to dark theme"}
						onClick={toggleTheme}
					>
						<Show when={themePreference() === "dark"} fallback={<MoonIcon size={18} />}>
							<SunIcon size={18} />
						</Show>
					</button>
					<button
						type="button"
						class="icon-button"
						aria-label={highContrast() ? "HC high contrast on" : "HC high contrast off"}
						onClick={() => setHighContrast(!highContrast())}
					>
						<span aria-hidden="true" style={{ "font-size": "11px", "font-weight": "700" }}>
							HC
						</span>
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
						Independent educational project. Not affiliated with or endorsed by the College Board. AP® is a registered trademark of the College Board. Generated content is for practice and may contain errors.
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
