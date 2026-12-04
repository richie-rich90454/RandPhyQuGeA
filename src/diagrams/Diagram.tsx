import { createMemo, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { DiagramSpec } from "../content/types";
import {
	CollisionDiagram,
	DIAGRAM_VIEW,
	FluidColumnDiagram,
	FreeBodyDiagram,
	InclineDiagram,
	MotionGraphDiagram,
	PendulumDiagram,
	ProjectileDiagram,
	SpringDiagram
} from "./renderers";
import { clamp, finite, formatNumber } from "./primitives";
export interface DiagramProps {
	readonly spec: DiagramSpec;
	readonly class?: string;
}
function titleFor(spec: DiagramSpec): string {
	switch (spec.kind) {
		case "free-body":
			return "Free-body diagram";
		case "incline":
			return "Inclined plane";
		case "projectile":
			return "Projectile trajectory";
		case "spring":
			return "Mass-spring system";
		case "pendulum":
			return "Simple pendulum";
		case "motion-graph":
			return "Motion graph";
		case "collision":
			return "Collision velocities";
		case "fluid-column":
			return "Fluid column pressure";
	}
}
function descriptionFor(spec: DiagramSpec): string {
	switch (spec.kind) {
		case "free-body": {
			const forces = spec.forces
				.filter((force) => Number.isFinite(force.angleDeg) && Number.isFinite(force.magnitude))
				.map((force) => `${force.label} at ${formatNumber(force.angleDeg, 1)} degrees with magnitude ${formatNumber(force.magnitude)} newtons`);
			return `Free-body diagram of ${spec.bodyLabel}. ${forces.length > 0 ? `Forces: ${forces.join("; ")}.` : "No forces are supplied."}`;
		}
		case "incline":
			return `A block on a ${formatNumber(spec.angleDeg, 1)} degree incline${spec.friction === false ? " without friction" : " with friction"}. Force directions are shown relative to the slope.`;
		case "projectile": {
			const gravity = Math.max(0.1, finite(spec.gravity ?? 9.8, 9.8));
			const speed = Math.max(0, finite(spec.speed, 20));
			const angle = clamp(finite(spec.angleDeg, 45), -89, 89);
			const height = Math.max(0, finite(spec.height, 0));
			const theta = (angle * Math.PI) / 180;
			const velocityY = speed * Math.sin(theta);
			const flight = (velocityY + Math.sqrt(Math.max(0, velocityY * velocityY + 2 * gravity * height))) / gravity;
			const range = speed * Math.cos(theta) * flight;
			const apex = velocityY > 0 ? height + (velocityY * velocityY) / (2 * gravity) : height;
			return `Projectile launched at ${formatNumber(speed)} metres per second and ${formatNumber(angle, 1)} degrees from a height of ${formatNumber(height)} metres. With gravity ${formatNumber(gravity)} metres per second squared and no drag, the range is ${formatNumber(range)} metres and the maximum height is ${formatNumber(apex)} metres.`;
		}
		case "spring": {
			const amplitude = Math.max(0, finite(spec.amplitude, 1));
			const phase = finite(spec.phase ?? 0, 0);
			return `Mass-spring system with amplitude ${formatNumber(amplitude)} metres and phase ${formatNumber(phase)} radians. The current displacement is ${formatNumber(amplitude * Math.cos(phase))} metres.`;
		}
		case "pendulum":
			return `Simple pendulum of length ${formatNumber(spec.length)} metres displaced by ${formatNumber(spec.angleDeg, 1)} degrees from the vertical.`;
		case "motion-graph": {
			const points = spec.series.reduce((total, entry) => total + entry.points.length, 0);
			return `Line graph with ${spec.series.length} series and ${points} points. Horizontal axis: ${spec.xLabel}. Vertical axis: ${spec.yLabel}. Data bounds are normalized to the plotted values.`;
		}
		case "collision": {
			const describe = (entries: readonly { readonly label: string; readonly velocity: number }[]): string =>
				entries.map((entry) => `${entry.label} at ${formatNumber(entry.velocity)} metres per second`).join(", ");
			return `Collision diagram. Before: ${describe(spec.before) || "no bodies"}. After: ${describe(spec.after) || "no bodies"}.`;
		}
		case "fluid-column": {
			const depth = Math.max(0, finite(spec.depth, 1));
			const density = Math.max(0, finite(spec.density, 1000));
			const gauge = density * 9.8 * depth;
			return `Fluid column of depth ${formatNumber(depth)} metres and density ${formatNumber(density, 0)} kilograms per cubic metre. Gauge pressure at the bottom is ${formatNumber(gauge / 1000, 1)} kilopascals and absolute pressure is ${formatNumber((101325 + gauge) / 1000, 1)} kilopascals.`;
		}
	}
}
export function DiagramCaption(props: { readonly children: JSX.Element; readonly class?: string }): JSX.Element {
	return (
		<figcaption
			class={`diagram-caption ${props.class ?? ""}`.trim()}
			style="font-size:var(--text-sm);color:var(--text-secondary);line-height:1.5;max-width:68ch"
		>
			{props.children}
		</figcaption>
	);
}
export function Diagram(props: DiagramProps): JSX.Element {
	const uid = createUniqueId();
	const content = createMemo(() => {
		const spec = props.spec;
		switch (spec.kind) {
			case "free-body":
				return <FreeBodyDiagram spec={spec} />;
			case "incline":
				return <InclineDiagram spec={spec} />;
			case "projectile":
				return <ProjectileDiagram spec={spec} />;
			case "spring":
				return <SpringDiagram spec={spec} />;
			case "pendulum":
				return <PendulumDiagram spec={spec} />;
			case "motion-graph":
				return <MotionGraphDiagram spec={spec} />;
			case "collision":
				return <CollisionDiagram spec={spec} />;
			case "fluid-column":
				return <FluidColumnDiagram spec={spec} />;
		}
	});
	return (
		<>
			<svg
				role="img"
				aria-labelledby={`${uid}-title ${uid}-desc`}
				viewBox={`0 0 ${DIAGRAM_VIEW.width} ${DIAGRAM_VIEW.height}`}
				width="100%"
				preserveAspectRatio="xMidYMid meet"
				xmlns="http://www.w3.org/2000/svg"
				class={`diagram-svg ${props.class ?? ""}`.trim()}
				style="display:block;width:100%;height:auto;max-width:100%;overflow:visible"
			>
				<title id={`${uid}-title`}>{titleFor(props.spec)}</title>
				<desc id={`${uid}-desc`}>{descriptionFor(props.spec)}</desc>
				{content()}
			</svg>
			<DiagramCaption>{props.spec.caption}</DiagramCaption>
		</>
	);
}
