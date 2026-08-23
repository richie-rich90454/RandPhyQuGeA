import {forwardRef, type FunctionComponent, type ReactNode} from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import {ChevronDown} from "lucide-react";
import {cn} from "../../lib/utils";
export interface AccordionProps {
	/** Single open item value (uncontrolled default). */
	defaultValue?: string;
	/** Controlled open item value; provide when type="single". */
	value?: string;
	/** Change handler for controlled single mode. */
	onValueChange?: (value: string) => void;
	/** Accordion children (`AccordionItem` elements). */
	children?: ReactNode;
	/** Additional class for the root element. */
	className?: string;
}
function Accordion({defaultValue, value, onValueChange, children, className}: AccordionProps) {
	return (
		<AccordionPrimitive.Root
			type="single"
			collapsible
			value={value}
			defaultValue={defaultValue}
			onValueChange={onValueChange ? (next) => onValueChange(next ?? "") : undefined}
			className={cn("divide-y divide-border rounded-lg border border-border overflow-hidden", className)}
			data-accordion-root="">
			{children}
		</AccordionPrimitive.Root>
	);
}
export interface AccordionItemProps {
	value: string;
	children?: ReactNode;
	className?: string;
}
export const AccordionItem=forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem({value, children, className}, ref) {
	return (
		<AccordionPrimitive.Item ref={ref} value={value} data-accordion-item={value} className={cn("bg-surface", className)}>
			{children}
		</AccordionPrimitive.Item>
	);
});
export interface AccordionTriggerProps {
	children?: ReactNode;
	className?: string;
}
export const AccordionTrigger=forwardRef<HTMLButtonElement, AccordionTriggerProps>(function AccordionTrigger({children, className}, ref) {
	return (
		<AccordionPrimitive.Header className="flex">
			<AccordionPrimitive.Trigger
				ref={ref}
				className={cn(
					"group flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-text-primary transition-colors duration-fast hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-inset",
					className,
				)}>
				{children}
				<ChevronDown className="h-4 w-4 shrink-0 text-text-muted transition-transform duration-normal ease-standard group-data-[state=open]:rotate-180" aria-hidden="true" />
			</AccordionPrimitive.Trigger>
		</AccordionPrimitive.Header>
	);
});
export interface AccordionContentProps {
	children?: ReactNode;
	className?: string;
}
export const AccordionContent=forwardRef<HTMLDivElement, AccordionContentProps>(function AccordionContent({children, className}, ref) {
	return (
		<AccordionPrimitive.Content
			ref={ref}
			className={cn("overflow-hidden px-4 text-sm text-text-secondary", className)}>
			<div className="py-3">{children}</div>
		</AccordionPrimitive.Content>
	);
});
AccordionItem.displayName="AccordionItem";
AccordionTrigger.displayName="AccordionTrigger";
AccordionContent.displayName="AccordionContent";
interface AccordionComponent extends FunctionComponent<AccordionProps> {
	Item: typeof AccordionItem;
	Trigger: typeof AccordionTrigger;
	Content: typeof AccordionContent;
}
const AccordionWithStatics=Accordion as AccordionComponent;
AccordionWithStatics.Item=AccordionItem;
AccordionWithStatics.Trigger=AccordionTrigger;
AccordionWithStatics.Content=AccordionContent;
export {AccordionWithStatics as Accordion};
