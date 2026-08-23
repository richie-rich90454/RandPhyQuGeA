import {useLayoutEffect, useRef} from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
/** Props for the {@link ConfirmDialog} component. */
export interface ConfirmDialogProps {
	/** When true the dialog is visible. */
	open: boolean;
	/** Title rendered in the modal header. */
	title: string;
	/** Body message explaining the action the user is about to confirm. */
	message: string;
	/** Label for the confirm button. Defaults to "Confirm". */
	confirmLabel?: string;
	/** Label for the cancel button. Defaults to "Cancel". */
	cancelLabel?: string;
	/** When true the confirm button uses destructive (danger) styling. */
	destructive?: boolean;
	/** Called when the user confirms the action. */
	onConfirm: () => void;
	/** Called when the user cancels or dismisses the dialog. */
	onCancel: () => void;
}
/**
 * Controlled confirmation dialog built on Radix AlertDialog primitives
 * (forced choice: Escape/backdrop/Cancel all route through onCancel, and
 * confirming closes without invoking onCancel). Reference class hooks
 * (.modal show, .confirm-*, ...) are preserved so globals.css keeps styling
 * the dialog.
 */
export function ConfirmDialog({open, title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", destructive = false, onConfirm, onCancel}: ConfirmDialogProps) {
	const previousFocusRef=useRef<HTMLElement|null>(null);
	useLayoutEffect(() => {
		if (open) {
			previousFocusRef.current=document.activeElement instanceof HTMLElement ? document.activeElement : null;
		}
	}, [open]);
	return (
		<AlertDialogPrimitive.Root open={open}>
			<AlertDialogPrimitive.Portal>
				<AlertDialogPrimitive.Content
					className="modal show"
					aria-label={title}
					onEscapeKeyDown={onCancel}
					onCloseAutoFocus={event => {
						event.preventDefault();
						previousFocusRef.current?.focus();
					}}
				>
					<div className="modal-content">
						<div className="modal-header">
							<AlertDialogPrimitive.Title className="modal-title">
								{title}
							</AlertDialogPrimitive.Title>
						</div>
						<div className="modal-body">
							<AlertDialogPrimitive.Description className="confirm-message" asChild>
								<p>{message}</p>
							</AlertDialogPrimitive.Description>
						</div>
						<div className="modal-footer">
							<AlertDialogPrimitive.Cancel className="secondary-button confirm-cancel" onClick={onCancel}>
								{cancelLabel}
							</AlertDialogPrimitive.Cancel>
							<button
								type="button"
								className={`primary-button confirm-button ${destructive ? "destructive" : ""}`}
								onClick={onConfirm}
							>
								{confirmLabel}
							</button>
						</div>
					</div>
				</AlertDialogPrimitive.Content>
			</AlertDialogPrimitive.Portal>
		</AlertDialogPrimitive.Root>
	);
}
