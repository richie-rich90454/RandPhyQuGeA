import {type ReactNode, useId} from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import {cva} from "class-variance-authority";
import {cn} from "../../lib/utils";
export interface SliderProps {
	min: number;
	max: number;
	value: [number, number];
	onChange: (value: [number, number]) => void;
	label?: string;
	error?: string;
	hint?: ReactNode;
	className?: string;
}
const sliderTrackVariants=cva("slider-track relative h-1.5 w-full grow overflow-hidden rounded-full bg-[var(--border)]");
const sliderThumbVariants=cva("slider-thumb block h-4 w-4 rounded-full border border-border bg-white shadow-rest outline-none focus-visible:ring-2 focus-visible:ring-accent-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50");
/** Dual-thumb range slider built on Radix Slider with a >=1 unit gap guarantee. */
export function Slider({min, max, value, onChange, label, error, hint, className}: SliderProps) {
	const baseId=useId();
	const labelId=`${baseId}-label`;
	const errorId=`${baseId}-error`;
	const hintId=`${baseId}-hint`;
	const isCollapsed=min === max;
	const [rawMinValue, rawMaxValue]=value;
	const minValue=isCollapsed ? min : rawMinValue;
	const maxValue=isCollapsed ? max : rawMaxValue;
	const range=max - min;
	const left=range === 0 ? 0 : ((minValue - min) / range) * 100;
	const width=range === 0 ? 0 : ((maxValue - minValue) / range) * 100;
	const describedBy=[error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
	const minText=isCollapsed ? `${min}` : `${minValue}`;
	const maxText=isCollapsed ? `${max}` : `${maxValue}`;
	const minAriaLabel=label ? `Minimum ${label}` : "Minimum value";
	const maxAriaLabel=label ? `Maximum ${label}` : "Maximum value";
	const handleValueChange=(next: number[]) => {
		if (isCollapsed || next.length < 2) return;
		onChange([next[0]!, next[1]!]);
	};
	return (
		<div className={cn("slider w-full", className)}>
			{label && (
				<label id={labelId} className="mb-1 block text-sm font-medium text-text-secondary">
					{label}
				</label>
			)}
			<SliderPrimitive.Root
				min={isCollapsed ? Math.min(min - 1, 0) : min}
				max={isCollapsed ? Math.max(max + 1, 1) : max}
				step={1}
				minStepsBetweenThumbs={1}
				value={[minValue, maxValue]}
				onValueChange={handleValueChange}
				disabled={isCollapsed}
				className="relative flex h-6 w-full touch-none select-none items-center">
				<SliderPrimitive.Track className={cn(sliderTrackVariants())}>
					<div
						data-testid="slider-filled-track"
						className="pointer-events-none absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--accent-600)]"
						style={{left: `${left}%`, width: `${width}%`}}
					/>
				</SliderPrimitive.Track>
				<SliderPrimitive.Thumb
					aria-label={minAriaLabel}
					aria-valuetext={`Minimum value ${minText}`}
					aria-invalid={Boolean(error)}
					aria-describedby={describedBy}
					className={cn(sliderThumbVariants())}
				/>
				<SliderPrimitive.Thumb
					aria-label={maxAriaLabel}
					aria-valuetext={`Maximum value ${maxText}`}
					aria-invalid={Boolean(error)}
					aria-describedby={describedBy}
					className={cn(sliderThumbVariants())}
				/>
			</SliderPrimitive.Root>
			{error && <p id={errorId} className="mt-1 text-sm text-danger">{error}</p>}
			{hint && <p id={hintId} className="mt-1 text-sm text-text-muted">{hint}</p>}
		</div>
	);
}
