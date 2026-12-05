import type { JSX } from "@solidjs/web";
export const palette = {
	ink: "var(--text)",
	muted: "var(--text-secondary)",
	faint: "var(--border)",
	strong: "var(--border-strong)",
	accent: "var(--accent)",
	accentSoft: "var(--accent-soft)",
	navy: "var(--navy)",
	surface: "var(--surface)",
	surfaceSunken: "var(--surface-sunken)",
	success: "var(--success)",
	successSoft: "var(--success-soft)",
	warning: "var(--warning)",
	warningSoft: "var(--warning-soft)",
	danger: "var(--danger)"
};
export const FONT = "var(--font-sans)";
export function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}
export function finite(value: number, fallback: number): number {
	return Number.isFinite(value) ? value : fallback;
}
export function formatNumber(value: number, digits = 2): string {
	if (!Number.isFinite(value)) return "—";
	const magnitude = Math.abs(value);
	if (magnitude === 0) return "0";
	if (magnitude >= 100000) return value.toExponential(1);
	if (magnitude >= 1000) return value.toFixed(0);
	if (magnitude >= 100) return value.toFixed(1);
	if (magnitude >= 1) return value.toFixed(digits).replace(/\.?0+$/, "");
	if (magnitude < 0.001) return value.toExponential(1);
	return value.toFixed(Math.max(digits, 3)).replace(/\.?0+$/, "");
}
export function mapLinear(value: number, domainMin: number, domainMax: number, rangeMin: number, rangeMax: number): number {
	if (domainMax === domainMin) return (rangeMin + rangeMax) / 2;
	return rangeMin + ((value - domainMin) / (domainMax - domainMin)) * (rangeMax - rangeMin);
}
export function niceTicks(min: number, max: number, count = 4): number[] {
	if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
	if (max <= min) return [min];
	const span = max - min;
	const rough = span / Math.max(1, count);
	const exponent = Math.floor(Math.log10(rough));
	const fraction = rough / 10 ** exponent;
	const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
	const step = niceFraction * 10 ** exponent;
	const ticks: number[] = [];
	const start = Math.ceil((min - step * 1e-9) / step) * step;
	for (let value = start; value <= max + step * 1e-9 && ticks.length < 100; value += step) {
		ticks.push(Number(value.toPrecision(12)));
	}
	return ticks.length > 0 ? ticks : [min, max];
}
export function springPoints(x1: number, y1: number, x2: number, y2: number, coils = 10, amplitude = 12): string {
	const dx = x2 - x1;
	const dy = y2 - y1;
	const length = Math.hypot(dx, dy);
	if (length < 1) return "";
	const ux = dx / length;
	const uy = dy / length;
	const px = -uy;
	const py = ux;
	const lead = Math.min(18, length * 0.12);
	const startX = x1 + ux * lead;
	const startY = y1 + uy * lead;
	const endX = x2 - ux * lead;
	const endY = y2 - uy * lead;
	const span = Math.max(1, length - 2 * lead);
	const segments = Math.max(4, coils * 2);
	const points: string[] = [`${x1},${y1}`, `${startX},${startY}`];
	for (let index = 1; index < segments; index++) {
		const t = index / segments;
		const offset = (index % 2 === 0 ? -1 : 1) * amplitude;
		points.push(`${startX + ux * span * t + px * offset},${startY + uy * span * t + py * offset}`);
	}
	points.push(`${endX},${endY}`, `${x2},${y2}`);
	return points.join(" ");
}
export interface TextProps {
	readonly x: number;
	readonly y: number;
	readonly children: JSX.Element;
	readonly size?: number;
	readonly fill?: string;
	readonly anchor?: "start" | "middle" | "end";
	readonly weight?: string | number;
	readonly transform?: string;
	readonly opacity?: number;
}
export function Text(props: TextProps): JSX.Element {
	return (
		<text
			x={props.x}
			y={props.y}
			font-family={FONT}
			font-size={String(props.size ?? 12)}
			fill={props.fill ?? palette.ink}
			text-anchor={props.anchor ?? "start"}
			font-weight={props.weight}
			dominant-baseline="middle"
			transform={props.transform}
			opacity={props.opacity}
		>
			{props.children}
		</text>
	);
}
export interface ArrowProps {
	readonly x1: number;
	readonly y1: number;
	readonly x2: number;
	readonly y2: number;
	readonly color?: string;
	readonly width?: number;
	readonly label?: string;
	readonly labelSize?: number;
	readonly dashed?: boolean;
	readonly title?: string;
	readonly opacity?: number;
}
export function Arrow(props: ArrowProps): JSX.Element {
	const color = props.color ?? palette.accent;
	const width = props.width ?? 1.5;
	const dx = props.x2 - props.x1;
	const dy = props.y2 - props.y1;
	const length = Math.hypot(dx, dy);
	if (!Number.isFinite(length) || length < 0.01) {
		return <circle cx={props.x1} cy={props.y1} r={2.5} fill={color} opacity={props.opacity} />;
	}
	const ux = dx / length;
	const uy = dy / length;
	const head = Math.min(10, Math.max(5, length * 0.2));
	const baseX = props.x2 - ux * head;
	const baseY = props.y2 - uy * head;
	const halfWidth = head * 0.42;
	const points = `${props.x2},${props.y2} ${baseX - uy * halfWidth},${baseY + ux * halfWidth} ${baseX + uy * halfWidth},${baseY - ux * halfWidth}`;
	const anchor = ux > 0.35 ? "start" : ux < -0.35 ? "end" : "middle";
	const labelX = props.x2 + ux * (head + 5);
	const labelY = props.y2 + uy * (head + 5);
	return (
		<g opacity={props.opacity}>
			{props.title ? <title>{props.title}</title> : null}
			<line
				x1={props.x1}
				y1={props.y1}
				x2={props.x2}
				y2={props.y2}
				stroke={color}
				stroke-width={width}
				stroke-linecap="round"
				stroke-dasharray={props.dashed ? "4 4" : undefined}
			/>
			<polygon points={points} fill={color} />
			{props.label ? (
				<Text x={labelX} y={labelY} size={props.labelSize ?? 12} fill={color} anchor={anchor} weight={500}>
					{props.label}
				</Text>
			) : null}
		</g>
	);
}
