import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";

export interface CalloutProps {
	readonly tone?: "insight" | "warning" | "note";
	readonly title?: string;
	readonly children: JSX.Element;
}

export function Callout(props: CalloutProps): JSX.Element {
	return (
		<div class={`callout ${props.tone ?? "note"}`}>
			<Show when={props.title}>
				<div class="callout-title">{props.title}</div>
			</Show>
			<div class="callout-body">{props.children}</div>
		</div>
	);
}

export function EmptyState(props: { children: JSX.Element; action?: JSX.Element }): JSX.Element {
	return (
		<div class="empty-state">
			<div>{props.children}</div>
			<Show when={props.action}>
				<div style={{ "margin-top": "16px" }}>{props.action}</div>
			</Show>
		</div>
	);
}

export function ProgressBar(props: { value: number; max?: number; label?: string }): JSX.Element {
	const percent = () => {
		const max = props.max ?? 1;
		if (max <= 0) return 0;
		return Math.max(0, Math.min(100, (props.value / max) * 100));
	};
	return (
		<div
			class="progress"
			role="progressbar"
			aria-valuenow={Math.round(percent())}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-label={props.label ?? "Progress"}
		>
			<div class="progress-fill" style={{ width: `${percent()}%` }} />
		</div>
	);
}

export function Badge(props: { children: JSX.Element; tone?: "neutral" | "accent" | "success" | "warning" }): JSX.Element {
	const tone = props.tone ?? "neutral";
	return <span class={tone === "neutral" ? "badge" : `badge badge-${tone}`}>{props.children}</span>;
}

export function Stat(props: { value: string | number; label: string }): JSX.Element {
	return (
		<div class="stat">
			<div class="stat-value">{props.value}</div>
			<div class="stat-label">{props.label}</div>
		</div>
	);
}
