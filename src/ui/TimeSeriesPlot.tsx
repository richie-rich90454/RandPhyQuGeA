import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, onCleanup } from "solid-js";
import uPlot from "uplot";
import "uplot/dist/uPlot.min.css";

export interface PlotSeries {
	readonly label: string;
	readonly values: readonly number[];
	readonly color?: string;
}

export interface TimeSeriesPlotProps {
	readonly times: readonly number[];
	readonly series: readonly PlotSeries[];
	readonly xLabel: string;
	readonly yLabel: string;
	readonly height?: number;
	readonly caption?: string;
	readonly scatter?: boolean;
}

const PALETTE = ["#41698D", "#8A5A17", "#2F6B4F", "#9B3232"];

export function TimeSeriesPlot(props: TimeSeriesPlotProps): JSX.Element {
	let container: HTMLDivElement | undefined;
	let chart: uPlot | undefined;

	const alignedData = createMemo(() => {
		const times = props.times;
		const columns: (number | null)[][] = [times as unknown as number[]];
		for (const series of props.series) {
			columns.push(series.values.map((value) => (Number.isFinite(value) ? value : null)) as (number | null)[]);
		}
		const length = Math.min(...columns.map((column) => column.length));
		return columns.map((column) => column.slice(0, length)) as uPlot.AlignedData;
	});

	const buildOptions = (): uPlot.Options => ({
		width: container?.clientWidth ?? 640,
		height: props.height ?? 220,
		legend: { show: props.series.length > 1, live: false },
		cursor: { drag: { x: true, y: false }, points: { show: false } },
		scales: { x: { time: false } },
		axes: [
			{
				stroke: "rgb(102 113 126)",
				grid: { stroke: "rgba(128, 140, 153, 0.18)" },
				ticks: { stroke: "rgba(128, 140, 153, 0.35)" },
				font: "11px Noto Sans, sans-serif",
				label: props.xLabel,
				labelSize: 18,
				labelFont: "11px Noto Sans, sans-serif"
			},
			{
				stroke: "rgb(102 113 126)",
				grid: { stroke: "rgba(128, 140, 153, 0.18)" },
				ticks: { stroke: "rgba(128, 140, 153, 0.35)" },
				font: "11px Noto Sans, sans-serif",
				label: props.yLabel,
				labelSize: 18,
				labelFont: "11px Noto Sans, sans-serif"
			}
		],
		series: [
			{ label: props.xLabel },
			...props.series.map((series, index) => ({
				label: series.label,
				stroke: series.color ?? PALETTE[index % PALETTE.length]!,
				width: 1.6,
				points: { show: Boolean(props.scatter), size: 5, width: 1.2 }
			}))
		]
	});

	createEffect(
		() => props.series.map((series) => series.label).join("|"),
		() => {
			if (!container) return;
			chart?.destroy();
			chart = new uPlot(buildOptions(), alignedData(), container);
		}
	);

	createEffect(
		() => alignedData(),
		(data) => {
			if (!chart) return;
			if (data[0]?.length === 0) {
				chart.setData([[], ...props.series.map(() => [])] as unknown as uPlot.AlignedData);
				return;
			}
			chart.setData(data);
		}
	);

	createEffect(
		() => true,
		() => {
			if (!container || typeof ResizeObserver === "undefined") return;
			const observer = new ResizeObserver(() => {
				if (!container || !chart) return;
				const width = container.clientWidth;
				if (width > 0 && Math.abs(width - chart.width) > 2) chart.setSize({ width, height: props.height ?? 220 });
			});
			observer.observe(container);
			onCleanup(() => observer.disconnect());
		}
	);

	return (
		<figure style={{ margin: "0", display: "flex", "flex-direction": "column", gap: "6px" }}>
			<div ref={container} style={{ width: "100%", "min-height": `${props.height ?? 220}px` }} aria-hidden="true" />
			<figcaption style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)" }}>
				{props.caption ??
					`${props.series.map((series) => series.label).join(" and ")} plotted against ${props.xLabel}. ${props.series
						.map((series) => `${series.label}: ${series.values.length} samples, final value ${series.values[series.values.length - 1] ?? "none"}`)
						.join("; ")}.`}
			</figcaption>
		</figure>
	);
}
