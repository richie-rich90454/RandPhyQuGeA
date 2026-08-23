import {forwardRef, type FunctionComponent, type ReactElement, type ReactNode} from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import {cn} from "../../lib/utils";
export type TooltipSide="top" | "bottom" | "left" | "right";
export type TooltipAlign="start" | "center" | "end";
export interface TooltipProps {
	/** Controlled open state. */
	open?: boolean;
	/** Default open state for uncontrolled usage. */
	defaultOpen?: boolean;
	/** Called when the tooltip open state changes. */
	onOpenChange?: (open: boolean) => void;
	/** Tooltip children (`TooltipTrigger` and `TooltipContent`). */
	children?: ReactNode;
	/** Delay before showing the tooltip (ms). */
	delay?: number;
}
function Tooltip({open, defaultOpen=false, onOpenChange, children, delay=150}: TooltipProps) {
	return (
		<TooltipPrimitive.Provider>
			<TooltipPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} delayDuration={delay}>
				{children}
			</TooltipPrimitive.Root>
		</TooltipPrimitive.Provider>
	);
}
export interface TooltipTriggerProps {
	/** Single child element that receives the tooltip trigger behavior. */
	children: ReactElement;
}
export function TooltipTrigger({children}: TooltipTriggerProps) {
	return <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>;
}
export interface TooltipContentProps {
	children?: ReactNode;
	className?: string;
	/** Preferred side relative to the trigger. */
	side?: TooltipSide;
	/** Alignment along the chosen side. */
	align?: TooltipAlign;
	/** Offset from the trigger in pixels. */
	arrowPadding?: number;
}
export const TooltipContent=forwardRef<HTMLDivElement, TooltipContentProps>(function TooltipContent({children, className, side="top", align="center", arrowPadding=8}, ref) {
	return (
		<TooltipPrimitive.Portal>
			<TooltipPrimitive.Content
				ref={ref}
				side={side}
				align={align}
				sideOffset={arrowPadding}
				collisionPadding={8}
				className={cn("z-50 max-w-xs rounded-md border border-border bg-surface-elevated px-3 py-2 text-xs text-text-primary shadow-elevated", className)}>
				{children}
			</TooltipPrimitive.Content>
		</TooltipPrimitive.Portal>
	);
});
TooltipTrigger.displayName="TooltipTrigger";
TooltipContent.displayName="TooltipContent";
interface TooltipComponent extends FunctionComponent<TooltipProps> {
	Trigger: typeof TooltipTrigger;
	Content: typeof TooltipContent;
}
const TooltipWithStatics=Tooltip as TooltipComponent;
TooltipWithStatics.Trigger=TooltipTrigger;
TooltipWithStatics.Content=TooltipContent;
export {TooltipWithStatics as Tooltip};
