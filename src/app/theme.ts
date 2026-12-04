import { createSignal } from "solid-js";

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "randphyqugea.preferences";

interface StoredPreferences {
	theme?: string;
	highContrast?: boolean;
	reducedMotion?: boolean;
}

function readPreferences(): StoredPreferences {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return {};
		const parsed = JSON.parse(raw) as StoredPreferences;
		return parsed && typeof parsed === "object" ? parsed : {};
	} catch {
		return {};
	}
}

const stored = typeof localStorage === "undefined" ? {} : readPreferences();

export const [themePreference, setThemePreference] = createSignal<ThemePreference>(
	stored.theme === "light" || stored.theme === "dark" || stored.theme === "system"
		? stored.theme
		: stored.theme === "paper"
			? "light"
			: "system"
);
export const [highContrast, setHighContrast] = createSignal<boolean>(stored.highContrast ?? false);
export const [reducedMotion, setReducedMotion] = createSignal<boolean>(stored.reducedMotion ?? false);
export const [systemDark, setSystemDark] = createSignal<boolean>(
	typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches
);

function resolvedTheme(theme: ThemePreference): "light" | "dark" {
	if (theme === "system") return systemDark() ? "dark" : "light";
	return theme;
}

export function applyAppearance(): void {
	if (typeof document === "undefined") return;
	const root = document.documentElement;
	const theme = resolvedTheme(themePreference());
	root.dataset.theme = theme;
	root.dataset.contrast = highContrast() ? "high" : "normal";
	root.dataset.motion = reducedMotion() ? "reduced" : "normal";
	try {
		localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({
				theme: themePreference(),
				highContrast: highContrast(),
				reducedMotion: reducedMotion()
			})
		);
	} catch {
		// Preferences remain usable for this session when storage is unavailable.
	}
}

export function initializeAppearance(): void {
	applyAppearance();
	if (typeof matchMedia !== "undefined") {
		const media = matchMedia("(prefers-color-scheme: dark)");
		media.addEventListener("change", () => {
			setSystemDark(media.matches);
			if (themePreference() === "system") applyAppearance();
		});
	}
}
