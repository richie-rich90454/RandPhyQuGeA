import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { linkTo } from "../app/router";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps {
	readonly variant?: ButtonVariant;
	readonly size?: ButtonSize;
	readonly type?: "button" | "submit" | "reset";
	readonly disabled?: boolean;
	readonly block?: boolean;
	readonly href?: string;
	readonly onClick?: (event: MouseEvent) => void;
	readonly ariaLabel?: string;
	readonly children: JSX.Element;
}

export function Button(props: ButtonProps): JSX.Element {
	const className = () =>
		["btn", `btn-${props.variant ?? "secondary"}`, props.size === "sm" ? "btn-sm" : props.size === "lg" ? "btn-lg" : "", props.block ? "btn-block" : ""]
			.filter(Boolean)
			.join(" ");
	return (
		<Show
			when={props.href}
			fallback={
				<button
					type={props.type ?? "button"}
					class={className()}
					disabled={props.disabled}
					onClick={props.onClick}
					aria-label={props.ariaLabel}
				>
					{props.children}
				</button>
			}
		>
			<a
				href={linkTo(props.href!)}
				class={className()}
				onClick={props.onClick as unknown as JSX.EventHandler<HTMLAnchorElement, MouseEvent>}
				aria-label={props.ariaLabel}
			>
				{props.children}
			</a>
		</Show>
	);
}

export interface IconButtonProps {
	readonly label: string;
	readonly onClick?: (event: MouseEvent) => void;
	readonly children: JSX.Element;
}

export function IconButton(props: IconButtonProps): JSX.Element {
	return (
		<button type="button" class="icon-button" aria-label={props.label} title={props.label} onClick={props.onClick}>
			{props.children}
		</button>
	);
}
