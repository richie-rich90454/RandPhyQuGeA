import {forwardRef, type ChangeEvent, type ReactNode, type SelectHTMLAttributes, useId, useState} from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import {ChevronDown} from "lucide-react";
import {cn} from "../../lib/utils";
/** Select option value/label pair. */
export interface SelectOption {
	value: string;
	label: string;
}
/** Visual style, mapping to reference pill-shaped select classes. */
export type SelectVariant = "scope" | "difficulty" | "default";
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
	/** Optional visible label. */
	label?: string;
	/** Optional error message. */
	error?: string;
	/** Optional hint text. */
	hint?: ReactNode;
	/** Options rendered as `<option>` children. */
	options: SelectOption[];
	/** `scope`→`.scope-select`, `difficulty`→`.difficulty-select`, `default`→plain styled. */
	variant?: SelectVariant;
}
/**
 * Select backed by a hidden native `<select>` (accessible name, combobox role,
 * form/change semantics) with a Radix Select visual layer (trigger + popup).
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({label, error, hint, options, variant = "default", className, id, value, onChange, disabled, ...props}, ref) {
	const generatedId=useId();
	const selectId=id || generatedId;
	const errorId=`${selectId}-error`;
	const hintId=`${selectId}-hint`;
	const describedBy=[error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
	const variantClass=variant === "scope" ? "scope-select" : variant === "difficulty" ? "difficulty-select" : "";
	const isControlled=value !== undefined;
	const [internalValue, setInternalValue]=useState<string | undefined>(undefined);
	const currentValue=isControlled ? String(value) : internalValue;
	const selectedLabel=options.find(option => option.value === currentValue)?.label ?? options[0]?.label ?? "";
	const emitChange=(next: string) => {
		if (!isControlled) {
			setInternalValue(next);
		}
		onChange?.({target: {value: next}} as unknown as ChangeEvent<HTMLSelectElement>);
	};
	const handleNativeChange=(event: ChangeEvent<HTMLSelectElement>) => {
		if (!isControlled) {
			setInternalValue(event.target.value);
		}
		onChange?.(event);
	};
	return (
		<div className="w-full">
			{label && (
				<label htmlFor={selectId} className="mb-1 block text-sm font-medium text-text-secondary">
					{label}
				</label>
			)}
			<select
				ref={ref}
				id={selectId}
				value={isControlled ? String(value) : undefined}
				defaultValue={isControlled ? undefined : options[0]?.value}
				aria-invalid={Boolean(error)}
				aria-describedby={describedBy}
				disabled={disabled}
				onChange={handleNativeChange}
				className={cn("sr-only", variantClass)}
				{...props}>
				{options.map(option => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
			<span aria-hidden="true" className="relative block">
				<SelectPrimitive.Root value={currentValue ?? ""} onValueChange={emitChange} disabled={disabled}>
					<SelectPrimitive.Trigger tabIndex={-1} className={cn("flex w-full items-center justify-between appearance-none rounded-md border border-border bg-surface px-3 py-2 pr-9 text-left text-sm text-text-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50", error && "border-[var(--danger)]", variantClass, className)}>
						<span className="truncate">{selectedLabel}</span>
						<ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
					</SelectPrimitive.Trigger>
					<SelectPrimitive.Portal>
						<SelectPrimitive.Content position="popper" sideOffset={4} className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-surface-elevated text-sm text-text-primary shadow-elevated">
							<SelectPrimitive.Viewport className="p-1">
								{options.map(option => (
									<SelectPrimitive.Item key={option.value} value={option.value} className="cursor-pointer rounded-sm px-3 py-2 outline-none data-[highlighted]:bg-accent-600/10 data-[state=checked]:font-medium">
										<SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
									</SelectPrimitive.Item>
								))}
							</SelectPrimitive.Viewport>
						</SelectPrimitive.Content>
					</SelectPrimitive.Portal>
				</SelectPrimitive.Root>
			</span>
			{error && <p id={errorId} className="mt-1 text-sm text-danger">{error}</p>}
			{hint && <p id={hintId} className="mt-1 text-sm text-text-muted">{hint}</p>}
		</div>
	);
});
