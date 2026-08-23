import {useCallback, useLayoutEffect, useRef, type ReactNode, type RefObject} from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {X} from "lucide-react";
import {cn} from "../../lib/utils";
/** Props for the {@link Modal} component. */
export interface ModalProps {
	/** When true the modal is rendered. */
	open: boolean;
	/** Called when the user requests dismissal (Escape/backdrop/close button). */
	onClose: () => void;
	/** Dialog title rendered in the header. */
	title?: string;
	/** Labelled-by id override for the title heading. */
	titleId?: string;
	/** Id applied to the outer modal element (matches reference selectors). */
	modalId?: string;
	/** Modal body content. */
	children?: ReactNode;
	/** Optional footer actions. */
	footer?: ReactNode;
	/** Extra classes appended to .modal-content. */
	className?: string;
	/** Accessible name when no title is supplied. */
	ariaLabel?: string;
	/** Ref forwarded to the scrollable modal-content container. */
	scrollerRef?: RefObject<HTMLElement | null>;
}
/**
 * Controlled modal dialog built on Radix Dialog.
 *
 * Radix provides the portal, Escape-to-close, focus trap, initial focus,
 * return-focus, and body scroll lock. Reference class hooks (.modal show,
 * .modal-content, .modal-header, ...) are preserved so globals.css keeps
 * styling the dialog; clicks landing on the backdrop (.modal) itself call
 * onClose while clicks inside .modal-content do not.
 */
export function Modal({open, onClose, title, titleId, modalId, children, footer, className, ariaLabel, scrollerRef}: ModalProps) {
	const setScrollerRef=useCallback((node: HTMLDivElement|null) => {
		if (scrollerRef) {
			scrollerRef.current=node;
		}
	}, [scrollerRef]);
	const previousFocusRef=useRef<HTMLElement|null>(null);
	useLayoutEffect(() => {
		if (open) {
			previousFocusRef.current=document.activeElement instanceof HTMLElement ? document.activeElement : null;
		}
	}, [open]);
	const labelledBy=title ? (titleId ?? "modal-title") : undefined;
	return (
		<DialogPrimitive.Root open={open} onOpenChange={next => { if (!next) { onClose(); } }}>
			<DialogPrimitive.Portal>
				<DialogPrimitive.Content
					id={modalId}
					className={cn("modal", "show")}
					aria-labelledby={labelledBy}
					aria-label={title ? undefined : ariaLabel}
					onClick={event => { if (event.target === event.currentTarget) { onClose(); } }}
					onCloseAutoFocus={event => {
						event.preventDefault();
						previousFocusRef.current?.focus();
					}}
				>
					<div ref={setScrollerRef} className={cn("modal-content", className)}>
						<div className="modal-header">
							{title && (
								<DialogPrimitive.Title id={labelledBy ?? undefined} className="modal-title">
									{title}
								</DialogPrimitive.Title>
							)}
							<DialogPrimitive.Close className="icon-button modal-close" aria-label="Close dialog">
								<X aria-hidden="true" />
							</DialogPrimitive.Close>
						</div>
						<div className="modal-body">{children}</div>
						{footer && <div className="modal-footer">{footer}</div>}
					</div>
				</DialogPrimitive.Content>
			</DialogPrimitive.Portal>
		</DialogPrimitive.Root>
	);
}
