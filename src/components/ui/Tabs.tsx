import {createContext, forwardRef, type FunctionComponent, type ReactNode, useContext, useMemo} from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import {cn} from "../../lib/utils";
export interface TabsProps {
	/** Controlled active tab value. */
	value?: string;
	/** Default active tab value (uncontrolled). */
	defaultValue?: string;
	/** Change handler for controlled usage. */
	onValueChange?: (value: string) => void;
	/** Tab children (`TabsList` and `TabsContent` elements). */
	children?: ReactNode;
	/** Additional class for the root element. */
	className?: string;
	/** Accessible label for the tablist. */
	ariaLabel?: string;
}
interface TabsAriaContextValue {
	ariaLabel?: string;
}
const TabsAriaContext=createContext<TabsAriaContextValue>({});
function Tabs({value, defaultValue, onValueChange, children, className, ariaLabel}: TabsProps) {
	const ariaCtx=useMemo<TabsAriaContextValue>(() => ({ariaLabel}), [ariaLabel]);
	return (
		<TabsAriaContext.Provider value={ariaCtx}>
			<TabsPrimitive.Root
				value={value}
				defaultValue={defaultValue}
				onValueChange={onValueChange}
				className={cn("w-full", className)}
				data-tabs-root="">
				{children}
			</TabsPrimitive.Root>
		</TabsAriaContext.Provider>
	);
}
export interface TabsListProps {
	children?: ReactNode;
	className?: string;
}
export const TabsList=forwardRef<HTMLDivElement, TabsListProps>(function TabsList({children, className}, ref) {
	const {ariaLabel}=useContext(TabsAriaContext);
	return (
		<TabsPrimitive.List
			ref={ref}
			aria-label={ariaLabel}
			className={cn("relative inline-flex items-center gap-1 rounded-lg border border-border bg-surface-elevated p-1", className)}>
			{children}
		</TabsPrimitive.List>
	);
});
export interface TabsTriggerProps {
	value: string;
	children?: ReactNode;
	className?: string;
	disabled?: boolean;
}
export const TabsTrigger=forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger({value, children, className, disabled}, ref) {
	return (
		<TabsPrimitive.Trigger
			ref={ref}
			value={value}
			disabled={disabled}
			data-tabs-trigger={value}
			className={cn(
				"relative z-10 rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 text-text-secondary data-[state=active]:text-text-primary data-[state=inactive]:hover:text-text-primary data-[state=inactive]:hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50",
				className,
			)}>
			{children}
		</TabsPrimitive.Trigger>
	);
});
export interface TabsContentProps {
	value: string;
	children?: ReactNode;
	className?: string;
}
export const TabsContent=forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent({value, children, className}, ref) {
	return (
		<TabsPrimitive.Content
			ref={ref}
			value={value}
			className={cn("mt-4 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2", className)}>
			{children}
		</TabsPrimitive.Content>
	);
});
TabsList.displayName="TabsList";
TabsTrigger.displayName="TabsTrigger";
TabsContent.displayName="TabsContent";
interface TabsComponent extends FunctionComponent<TabsProps> {
	List: typeof TabsList;
	Trigger: typeof TabsTrigger;
	Content: typeof TabsContent;
}
const TabsWithStatics=Tabs as TabsComponent;
TabsWithStatics.List=TabsList;
TabsWithStatics.Trigger=TabsTrigger;
TabsWithStatics.Content=TabsContent;
export {TabsWithStatics as Tabs};
