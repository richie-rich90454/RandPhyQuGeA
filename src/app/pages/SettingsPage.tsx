import type { JSX } from "@solidjs/web";
import { For } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Dialog";
import {
	highContrast,
	reducedMotion,
	setHighContrast,
	setReducedMotion,
	setThemePreference,
	themePreference,
	type ThemePreference
} from "../theme";
import {
	defaultDifficulty,
	feedbackMode,
	mathInput,
	saveLearningPreferences,
	setDefaultDifficulty,
	setFeedbackMode,
	setMathInput,
	setSigFigs,
	sigFigs,
	type FeedbackMode,
	type MathInputMode
} from "../preferences";

const themes: readonly { value: ThemePreference; label: string; description: string }[] = [
	{ value: "system", label: "System", description: "Follow the operating system color scheme." },
	{ value: "light", label: "Light", description: "White surface, graphite type, and the vermilion accent." },
	{ value: "dark", label: "Dark", description: "Deep graphite surfaces with the same type scale and accent." }
];

export function SettingsPage(): JSX.Element {
	return (
		<div class="page narrow">
			<PageHeader
				eyebrow="Settings"
				title="Application preferences"
				lede="Appearance and learning preferences on this device. Profile data, progress, and learning records are managed separately in the library."
			/>

			<section class="section" aria-labelledby="appearance-heading">
				<div class="section-header">
					<h2 class="section-title" id="appearance-heading">
						Appearance
					</h2>
				</div>
				<fieldset>
					<legend>Theme</legend>
					<div style={{ display: "flex", "flex-direction": "column", gap: "8px" }}>
						<For each={themes}>
							{(theme) => (
								<label class="checkbox-row" style={{ "align-items": "flex-start", gap: "10px" }}>
									<input
										type="radio"
										name="theme"
										value={theme.value}
										checked={themePreference() === theme.value}
										onChange={() => setThemePreference(theme.value)}
									/>
									<span>
										<strong style={{ display: "block", "font-weight": "600" }}>{theme.label}</strong>
										<span style={{ color: "var(--text-secondary)", "font-size": "var(--text-xs)" }}>{theme.description}</span>
									</span>
								</label>
							)}
						</For>
					</div>
				</fieldset>
				<label class="checkbox-row">
					<input type="checkbox" checked={highContrast()} onChange={(event) => setHighContrast(event.currentTarget.checked)} />
					<span>
						<strong style={{ display: "block", "font-weight": "600" }}>High contrast</strong>
						<span style={{ color: "var(--text-secondary)", "font-size": "var(--text-xs)" }}>
							Increase text and border contrast beyond the standard palette.
						</span>
					</span>
				</label>
				<label class="checkbox-row">
					<input type="checkbox" checked={reducedMotion()} onChange={(event) => setReducedMotion(event.currentTarget.checked)} />
					<span>
						<strong style={{ display: "block", "font-weight": "600" }}>Reduce motion</strong>
						<span style={{ color: "var(--text-secondary)", "font-size": "var(--text-xs)" }}>
							Suppress non-essential transitions. Simulation time controls remain available.
						</span>
					</span>
				</label>
			</section>

			<section class="section" aria-labelledby="learning-heading">
				<div class="section-header">
					<h2 class="section-title" id="learning-heading">
						Practice and feedback
					</h2>
				</div>
				<Field label="Significant figures in worked answers" hint="Generated data are selected so that answers are well conditioned at this precision.">
					<select
						class="select"
						value={String(sigFigs())}
						onChange={(event) => {
							const value = Number(event.currentTarget.value);
							setSigFigs(value);
							saveLearningPreferences({ sigFigs: value });
						}}
					>
						<option value="2">2 significant figures</option>
						<option value="3">3 significant figures</option>
						<option value="4">4 significant figures</option>
					</select>
				</Field>
				<Field label="Feedback timing">
					<select
						class="select"
						value={feedbackMode()}
						onChange={(event) => {
							const value = event.currentTarget.value as FeedbackMode;
							setFeedbackMode(value);
							saveLearningPreferences({ feedbackMode: value });
						}}
					>
						<option value="immediate">Immediate after each answer</option>
						<option value="deferred">Deferred until the end of a set</option>
					</select>
				</Field>
				<Field label="Mathematical input" hint="Both modes accept the same validated expression syntax; LaTeX input adds symbolic notation.">
					<select
						class="select"
						value={mathInput()}
						onChange={(event) => {
							const value = event.currentTarget.value as MathInputMode;
							setMathInput(value);
							saveLearningPreferences({ mathInput: value });
						}}
					>
						<option value="text">Text syntax (m*v^2/2)</option>
						<option value="latex">LaTeX notation (\frac{1}{2}mv^2)</option>
					</select>
				</Field>
				<Field label="Default difficulty">
					<select
						class="select"
						value={String(defaultDifficulty())}
						onChange={(event) => {
							const value = Number(event.currentTarget.value);
							setDefaultDifficulty(value);
							saveLearningPreferences({ defaultDifficulty: value });
						}}
					>
						<option value="1">Foundational</option>
						<option value="2">Developing</option>
						<option value="3">Proficient</option>
						<option value="4">Advanced</option>
						<option value="5">Challenging</option>
					</select>
				</Field>
			</section>

			<section class="section" aria-labelledby="about-heading">
				<div class="section-header">
					<h2 class="section-title" id="about-heading">
						About
					</h2>
				</div>
				<dl class="definition-list">
					<dt>Version</dt>
					<dd>0.1.0</dd>
					<dt>License</dt>
					<dd>Apache License 2.0</dd>
					<dt>Storage</dt>
					<dd>Browser storage (IndexedDB)</dd>
					<dt>Mathematics</dt>
					<dd>KaTeX typesetting with a first-party typed expression engine</dd>
				</dl>
				<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)", "line-height": "1.6" }}>
					This application is an independent educational environment. It does not reproduce or claim affiliation with the College Board's examination delivery software.
				</p>
				<Button href="/legal" variant="ghost" size="sm">
					Read the legal and trademark notices
				</Button>
			</section>
		</div>
	);
}
