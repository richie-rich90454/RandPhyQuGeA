import { createSignal } from "solid-js";
import type { Profile } from "../storage/types";
import { ensureProfile, setActiveProfile } from "../storage";

const [activeProfile, setActiveProfileSignal] = createSignal<Profile | null>(null);
const [profileStatus, setProfileStatus] = createSignal<"loading" | "ready" | "error">("loading");
const [profileError, setProfileError] = createSignal("");

export { activeProfile, profileStatus, profileError };

let initialization: Promise<void> | null = null;

export function initializeProfile(): Promise<void> {
	if (initialization) return initialization;
	initialization = (async () => {
		const result = await ensureProfile("Learner");
		if (result.ok) {
			setActiveProfileSignal(result.value);
			setProfileStatus("ready");
			return;
		}
		setProfileError(result.error.message);
		setProfileStatus("error");
	})();
	return initialization;
}

export async function switchProfile(id: string): Promise<boolean> {
	const result = await setActiveProfile(id);
	if (result.ok) {
		setActiveProfileSignal(result.value);
		return true;
	}
	setProfileError(result.error.message);
	return false;
}

export function profileDisplayName(): string {
	return activeProfile()?.name ?? "Local learner";
}

export function profileIdOrNull(): string | null {
	return activeProfile()?.id ?? null;
}
