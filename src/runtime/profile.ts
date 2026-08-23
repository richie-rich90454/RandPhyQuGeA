export type Profile = "web" | "desktop";
function resolveProfile(): Profile {
	const mode = (import.meta.env && import.meta.env.MODE) || "development";
	return mode === "web" ? "web" : "desktop";
}
export const profile: Profile = resolveProfile();
export const isWeb = profile === "web";
export const isDesktop = profile === "desktop";
