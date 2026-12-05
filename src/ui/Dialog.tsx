import type { JSX } from "@solidjs/web";
import { createEffect, createUniqueId, Show } from "solid-js";
import { CloseIcon } from "./icons";

export interface DialogProps {
	readonly open: boolean;
	readonly title: string;
	readonly onClose: () => void;
	readonly children: JSX.Element;
	readonly actions?: JSX.Element;
}

export function Dialog(props: DialogProps): JSX.Element {
	let dialog: HTMLDialogElement | undefined;
	const titleId = `dialog-title-${createUniqueId()}`;

	createEffect(
		() => props.open,
		(open) => {
			if (!dialog) return;
			if (open && !dialog.open) dialog.showModal();
			else if (!open && dialog.open) dialog.close();
		}
	);

	return (
		<dialog
			ref={dialog}
			class="dialog"
			aria-labelledby={titleId}
			onClose={() => props.onClose()}
			onClick={(event) => {
				if (event.target !== dialog || !dialog) return;
				const rect = dialog.getBoundingClientRect();
				const { clientX, clientY } = event;
				if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) props.onClose();
			}}
		>
			<div class="dialog-header">
				<h2 class="dialog-title" id={titleId}>
					{props.title}
				</h2>
				<button type="button" class="icon-button" aria-label="Close dialog" onClick={() => props.onClose()}>
					<CloseIcon size={18} />
				</button>
			</div>
			<div>{props.children}</div>
			<Show when={props.actions}>
				<div class="dialog-actions">{props.actions}</div>
			</Show>
		</dialog>
	);
}

export function Field(props: {
	readonly label: string;
	readonly hint?: string;
	readonly error?: string;
	readonly children: JSX.Element;
}): JSX.Element {
	return (
		<label class="field">
			<span class="field-label">{props.label}</span>
			{props.children}
			<Show when={props.hint}>
				<span class="field-hint">{props.hint}</span>
			</Show>
			<Show when={props.error}>
				<span class="field-hint" style={{ color: "var(--danger)" }} role="alert">
					{props.error}
				</span>
			</Show>
		</label>
	);
}
