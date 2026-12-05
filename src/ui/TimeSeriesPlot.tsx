import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, onSettled } from "solid-js";
import uPlot from "uplot";
import "uplot/dist/uPlot.min.css";
import { themePreference } from "../app/theme";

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

function chartTheme() {
	const dark = typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
	return dark
		? {
				palette: ["#e0655e", "#c9c5bd", "#b08a85", "#9a9aa2"],
				axis: "#a7a59f",
				grid: "rgba(167, 165, 159, 0.18)",
				tick: "rgba(167, 165, 159, 0.35)"
			}
		: {
				palette: ["#b5403a", "#56565e", "#8a6e6a", "#8f8f97"],
				axis: "#56565e",
				grid: "rgba(86, 86, 94, 0.14)",
				tick: "rgba(86, 86, 94, 0.3)"
			};
}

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

	const buildOptions = (): uPlot.Options => {
		const colors = chartTheme();
		return {
			width: container?.clientWidth ?? 640,
			height: props.height ?? 220,
			legend: { show: props.series.length > 1, live: false },
			cursor: { drag: { x: true, y: false }, points: { show: false } },
			scales: { x: { time: false } },
			axes: [
				{
					stroke: colors.axis,
					grid: { stroke: colors.grid },
					ticks: { stroke: colors.tick },
					font: "11px Noto Sans, sans-serif",
					label: props.xLabel,
					labelSize: 18,
					labelFont: "11px Noto Sans, sans-serif"
				},
				{
					stroke: colors.axis,
					grid: { stroke: colors.grid },
					ticks: { stroke: colors.tick },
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
					stroke: series.color ?? colors.palette[index % colors.palette.length]!,
					width: 1.6,
					points: { show: Boolean(props.scatter), size: 5, width: 1.2 }
				}))
			]
		};
	};

	const seriesKey = createMemo(() => props.series.map((series) => `${series.label}|${series.color ?? ""}`).join("\n"));

	createEffect(
		() => [seriesKey(), themePreference()] as const,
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

	onSettled(() => {
		const observer =
			container && typeof ResizeObserver !== "undefined"
				? new ResizeObserver(() => {
						if (!container || !chart) return;
						const width = container.clientWidth;
						if (width > 0 && Math.abs(width - chart.width) > 2) chart.setSize({ width, height: props.height ?? 220 });
					})
				: null;
		if (observer && container) observer.observe(container);
		return () => {
			observer?.disconnect();
			chart?.destroy();
			chart = undefined;
		};
	});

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
