import { createSignal } from "solid-js";

export type FeedbackMode = "immediate" | "deferred";
export type MathInputMode = "text" | "latex";

const KEY = "randphyqugea.learning-preferences";

interface StoredLearningPreferences {
	sigFigs?: number;
	feedbackMode?: FeedbackMode;
	mathInput?: MathInputMode;
	defaultDifficulty?: number;
}

function read(): StoredLearningPreferences {
	try {
		const raw = localStorage.getItem(KEY);
		return raw ? (JSON.parse(raw) as StoredLearningPreferences) : {};
	} catch {
		return {};
	}
}

const stored = typeof localStorage === "undefined" ? {} : read();

export const [sigFigs, setSigFigs] = createSignal<number>(stored.sigFigs ?? 3);
export const [feedbackMode, setFeedbackMode] = createSignal<FeedbackMode>(stored.feedbackMode ?? "immediate");
export const [mathInput, setMathInput] = createSignal<MathInputMode>(stored.mathInput ?? "text");
export const [defaultDifficulty, setDefaultDifficulty] = createSignal<number>(stored.defaultDifficulty ?? 2);

export function saveLearningPreferences(patch: StoredLearningPreferences = {}): void {
	try {
		localStorage.setItem(
			KEY,
			JSON.stringify({
				sigFigs: sigFigs(),
				feedbackMode: feedbackMode(),
				mathInput: mathInput(),
				defaultDifficulty: defaultDifficulty(),
				...patch
			})
		);
	} catch {
		// Preferences remain active for this session when storage is unavailable.
	}
}
