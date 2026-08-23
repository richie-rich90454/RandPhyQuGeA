import {forwardRef, type InputHTMLAttributes, type ReactNode, useId} from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import {cva} from "class-variance-authority";
import {cn} from "../../lib/utils";
export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "checked" | "defaultChecked"> {
	/** Whether the switch is checked (controlled). */
	checked?: boolean;
	/** Default checked state (uncontrolled). */
	defaultChecked?: boolean;
	/** Callback fired when the checked state changes. */
	onCheckedChange?: (checked: boolean) => void;
	/** Label displayed next to the switch. */
	label?: ReactNode;
	/** Hint text displayed below the label. */
	hint?: ReactNode;
}
const switchVariants=cva("switch peer relative inline-flex h-6 w-11 shrink-0 items-center justify-start rounded-full border border-border bg-surface-elevated px-0.5 outline-none transition-colors duration-fast focus-visible:ring-2 focus-visible:ring-accent-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-accent-600 data-[state=checked]:bg-accent-600");
const switchThumbVariants=cva("switch-thumb pointer-events-none block h-5 w-5 rounded-full bg-white shadow-rest ring-0 transition-transform duration-fast data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0");
/** Toggle primitive rendered with Radix Switch; carries `.switch` hooks on root/thumb. */
export const Switch=forwardRef<HTMLButtonElement, SwitchProps>(function Switch({checked, defaultChecked, onCheckedChange, label, hint, className, id, disabled, "aria-labelledby": labelledBy, "aria-describedby": describedByProp, ...props}, ref) {
	const generatedId=useId();
	const switchId=id || generatedId;
	const hintId=`${switchId}-hint`;
	const labelId=label !== undefined ? `${switchId}-label` : undefined;
	const describedBy=[describedByProp, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
	const rest=props as unknown as React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>;
	return (
		<label htmlFor={switchId} className={cn("inline-flex cursor-pointer items-center gap-3", disabled && "cursor-not-allowed opacity-50", className)}>
			<SwitchPrimitive.Root
				ref={ref}
				id={switchId}
				checked={checked}
				defaultChecked={defaultChecked}
				onCheckedChange={onCheckedChange}
				disabled={disabled}
				aria-labelledby={labelledBy ?? labelId}
				aria-describedby={describedBy || undefined}
				className={cn(switchVariants())}
				{...rest}>
				<SwitchPrimitive.Thumb className={cn(switchThumbVariants())} />
			</SwitchPrimitive.Root>
			{(label || hint) && (
				<span className="flex flex-col">
					{label && <span id={labelId} className="text-sm font-medium text-text-primary">{label}</span>}
					{hint && <span id={hintId} className="text-sm text-text-muted">{hint}</span>}
				</span>
			)}
		</label>
	);
});
