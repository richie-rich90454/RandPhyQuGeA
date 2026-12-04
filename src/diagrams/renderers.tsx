import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { DiagramSpec } from "../content/types";
import {
	Arrow,
	clamp,
	finite,
	formatNumber,
	mapLinear,
	niceTicks,
	palette,
	springPoints,
	Text
} from "./primitives";
type FreeBodySpec = Extract<DiagramSpec, { kind: "free-body" }>;
type InclineSpec = Extract<DiagramSpec, { kind: "incline" }>;
type ProjectileSpec = Extract<DiagramSpec, { kind: "projectile" }>;
type SpringSpec = Extract<DiagramSpec, { kind: "spring" }>;
type PendulumSpec = Extract<DiagramSpec, { kind: "pendulum" }>;
type MotionGraphSpec = Extract<DiagramSpec, { kind: "motion-graph" }>;
type CollisionSpec = Extract<DiagramSpec, { kind: "collision" }>;
type FluidColumnSpec = Extract<DiagramSpec, { kind: "fluid-column" }>;
const VIEW_WIDTH = 640;
const VIEW_HEIGHT = 360;
export function FreeBodyDiagram(props: { spec: FreeBodySpec }): JSX.Element {
	const centerX = VIEW_WIDTH / 2;
	const centerY = 180;
	const forces = props.spec.forces.filter(
		(force) => Number.isFinite(force.angleDeg) && Number.isFinite(force.magnitude) && Math.abs(force.magnitude) > 1e-12
	);
	const maximum = Math.max(1e-9, ...forces.map((force) => Math.abs(force.magnitude)));
	return (
		<g>
			<line x1={70} y1={centerY} x2={570} y2={centerY} stroke={palette.faint} stroke-width={1} stroke-dasharray="5 5" />
			<line x1={centerX} y1={50} x2={centerX} y2={320} stroke={palette.faint} stroke-width={1} stroke-dasharray="5 5" />
			<Text x={576} y={centerY} size={11} fill={palette.muted}>x</Text>
			<Text x={centerX} y={42} size={11} fill={palette.muted} anchor="middle">y</Text>
			<circle cx={centerX} cy={centerY} r={30} fill={palette.surface} stroke={palette.ink} stroke-width={1.25} />
			<Text x={centerX} y={centerY} anchor="middle" size={props.spec.bodyLabel.length > 9 ? 10 : 12} weight={600}>
				{props.spec.bodyLabel}
			</Text>
			<For each={forces}>
				{(force) => {
					const angle = (force.angleDeg * Math.PI) / 180;
					const length = 44 + 72 * Math.min(1, Math.abs(force.magnitude) / maximum);
					const color = force.color ?? palette.accent;
					return (
						<g>
							<title>{`${force.label}: ${formatNumber(force.magnitude)} N at ${formatNumber(force.angleDeg, 1)}° from +x`}</title>
							<Arrow
								x1={centerX}
								y1={centerY}
								x2={centerX + length * Math.cos(angle)}
								y2={centerY - length * Math.sin(angle)}
								color={color}
								label={force.label}
							/>
						</g>
					);
				}}
			</For>
			{forces.length === 0 ? <Text x={centerX} y={320} anchor="middle" fill={palette.muted}>No force vectors supplied</Text> : null}
		</g>
	);
}
export function InclineDiagram(props: { spec: InclineSpec }): JSX.Element {
	const angle = clamp(finite(props.spec.angleDeg, 25), 1, 70);
	const theta = (angle * Math.PI) / 180;
	const originX = 80;
	const groundY = 300;
	const base = Math.min(470, 220 / Math.tan(theta));
	const height = base * Math.tan(theta);
	const apexX = originX + base;
	const apexY = groundY - height;
	const fraction = 0.55;
	const slopeX = originX + base * fraction;
	const slopeY = groundY - height * fraction;
	const normalX = -Math.sin(theta);
	const normalY = -Math.cos(theta);
	const blockX = slopeX + normalX * 18;
	const blockY = slopeY + normalY * 18;
	const friction = props.spec.friction ?? true;
	const suppliedForces = props.spec.forces ?? [];
	const maximum = Math.max(1e-9, ...suppliedForces.map((force) => Math.abs(force.magnitude)));
	const arcRadius = 52;
	const arcStartX = originX + arcRadius;
	const arcStartY = groundY;
	const arcEndX = originX + arcRadius * Math.cos(theta);
	const arcEndY = groundY - arcRadius * Math.sin(theta);
	return (
		<g>
			<line x1={58} y1={groundY} x2={600} y2={groundY} stroke={palette.strong} stroke-width={1} />
			<polygon
				points={`${originX},${groundY} ${apexX},${groundY} ${apexX},${apexY}`}
				fill={palette.surfaceSunken}
				stroke={palette.strong}
				stroke-width={1.1}
			/>
			<path
				d={`M ${arcStartX} ${arcStartY} A ${arcRadius} ${arcRadius} 0 0 0 ${arcEndX} ${arcEndY}`}
				fill="none"
				stroke={palette.muted}
				stroke-width={1}
			/>
			<Text x={originX + 74 * Math.cos(theta / 2)} y={groundY - 74 * Math.sin(theta / 2)} size={12} fill={palette.muted}>
				{`θ = ${formatNumber(angle, 1)}°`}
			</Text>
			<g transform={`translate(${blockX} ${blockY}) rotate(${-angle})`}>
				<rect x={-24} y={-15} width={48} height={30} rx={2} fill={palette.accentSoft} stroke={palette.accent} stroke-width={1.25} />
			</g>
			{props.spec.massLabel ? (
				<Text x={blockX + 8} y={blockY - 36} size={11} fill={palette.muted} anchor="start">
					{props.spec.massLabel}
				</Text>
			) : null}
			{suppliedForces.length > 0 ? (
				<For each={suppliedForces}>
					{(force) => {
						const forceAngle = (force.angleDeg * Math.PI) / 180;
						const length = 34 + 48 * Math.min(1, Math.abs(force.magnitude) / maximum);
						return (
							<Arrow
								x1={blockX}
								y1={blockY}
								x2={blockX + length * Math.cos(forceAngle)}
								y2={blockY - length * Math.sin(forceAngle)}
								color={palette.accent}
								label={force.label}
								title={`${force.label}: ${formatNumber(force.magnitude)} N`}
							/>
						);
					}}
				</For>
			) : (
				<g>
					<Arrow
						x1={blockX}
						y1={blockY}
						x2={blockX}
						y2={blockY + Math.min(72, Math.max(18, groundY - blockY - 10))}
						color={palette.navy}
						label="mg"
						title="Weight, vertically downward"
					/>
					<Arrow
						x1={blockX}
						y1={blockY}
						x2={blockX + 58 * Math.cos((90 + angle) * (Math.PI / 180))}
						y2={blockY - 58 * Math.sin((90 + angle) * (Math.PI / 180))}
						color={palette.success}
						label="N"
						title="Normal force, perpendicular to the incline"
					/>
					{friction ? (
						<Arrow
							x1={blockX}
							y1={blockY}
							x2={blockX + 46 * Math.cos(theta)}
							y2={blockY - 46 * Math.sin(theta)}
							color={palette.warning}
							label="f k"
							title="Kinetic friction, up the slope"
						/>
					) : null}
				</g>
			)}
			{!friction ? <Text x={590} y={326} anchor="end" size={11} fill={palette.muted}>frictionless</Text> : null}
		</g>
	);
}
export function ProjectileDiagram(props: { spec: ProjectileSpec }): JSX.Element {
	const gravity = Math.max(0.1, finite(props.spec.gravity ?? 9.8, 9.8));
	const speed = Math.max(0, finite(props.spec.speed, 20));
	const angle = clamp(finite(props.spec.angleDeg, 45), -89, 89);
	const height = Math.max(0, finite(props.spec.height, 0));
	const theta = (angle * Math.PI) / 180;
	const velocityX = speed * Math.cos(theta);
	const velocityY = speed * Math.sin(theta);
	const flight = (velocityY + Math.sqrt(Math.max(0, velocityY * velocityY + 2 * gravity * height))) / gravity;
	const range = velocityX * flight;
	const apex = velocityY > 0 ? height + (velocityY * velocityY) / (2 * gravity) : height;
	const maximumX = Math.max(Math.abs(range), 1);
	const maximumY = Math.max(apex, height, 1);
	const left = 80;
	const right = 590;
	const top = 60;
	const bottom = 300;
	const scale = Math.min((right - left) / maximumX, (bottom - top) / maximumY);
	const launchY = bottom - height * scale;
	const impactX = left + range * scale;
	const trajectory: string[] = [];
	for (let index = 0; index <= 60; index++) {
		const time = (flight * index) / 60;
		const x = velocityX * time;
		const y = Math.max(0, height + velocityY * time - 0.5 * gravity * time * time);
		trajectory.push(`${left + x * scale},${bottom - y * scale}`);
	}
	return (
		<g>
			<line x1={58} y1={bottom} x2={600} y2={bottom} stroke={palette.strong} stroke-width={1} />
			<Text x={left} y={30} size={12} fill={palette.muted}>
				{`v₀ = ${formatNumber(speed)} m/s at ${formatNumber(angle, 1)}°`}
			</Text>
			{height > 0 ? (
				<g>
					<line x1={left - 16} y1={bottom} x2={left - 16} y2={launchY} stroke={palette.muted} stroke-width={1} />
					<line x1={left - 20} y1={launchY} x2={left - 12} y2={launchY} stroke={palette.muted} stroke-width={1} />
					<line x1={left - 20} y1={bottom} x2={left - 12} y2={bottom} stroke={palette.muted} stroke-width={1} />
					<Text x={left - 24} y={(bottom + launchY) / 2} size={11} fill={palette.muted} anchor="end">
						{`h = ${formatNumber(height)} m`}
					</Text>
				</g>
			) : null}
			<polyline points={trajectory.join(" ")} fill="none" stroke={palette.accent} stroke-width={1.5} stroke-linejoin="round" />
			<circle cx={left} cy={launchY} r={3} fill={palette.accent} />
			<circle cx={impactX} cy={bottom} r={3} fill={palette.accent} />
			{velocityY > 0 ? <circle cx={left + (velocityX * velocityY * scale) / gravity} cy={bottom - apex * scale} r={2.5} fill={palette.navy} /> : null}
			{speed > 0 ? (
				<Arrow
					x1={left}
					y1={launchY}
					x2={left + 52 * Math.cos(theta)}
					y2={launchY - 52 * Math.sin(theta)}
					color={palette.navy}
					label="v₀"
					title="Initial velocity"
				/>
			) : null}
			{Math.abs(range) > 1e-9 ? (
				<g>
					<line x1={left} y1={324} x2={impactX} y2={324} stroke={palette.muted} stroke-width={1} />
					<line x1={left} y1={320} x2={left} y2={328} stroke={palette.muted} stroke-width={1} />
					<line x1={impactX} y1={320} x2={impactX} y2={328} stroke={palette.muted} stroke-width={1} />
					<Text x={(left + impactX) / 2} y={340} anchor="middle" size={11} fill={palette.muted}>
						{`R = ${formatNumber(range)} m`}
					</Text>
				</g>
			) : null}
		</g>
	);
}
export function SpringDiagram(props: { spec: SpringSpec }): JSX.Element {
	const amplitude = Math.max(0, finite(props.spec.amplitude, 1));
	const phase = finite(props.spec.phase ?? 0, 0);
	const scale = amplitude > 0 ? 110 / amplitude : 100;
	const displacement = amplitude * Math.cos(phase);
	const massCenterX = clamp(340 + displacement * scale, 215, 535);
	const massLeft = massCenterX - 35;
	return (
		<g>
			<line x1={90} y1={112} x2={90} y2={248} stroke={palette.strong} stroke-width={1.25} />
			<For each={Array.from({ length: 9 }, (_, index) => index)}>
				{(index) => (
					<line
						x1={90}
						y1={116 + index * 16}
						x2={78}
						y2={106 + index * 16}
						stroke={palette.strong}
						stroke-width={1}
					/>
				)}
			</For>
			<polyline points={springPoints(100, 180, massLeft, 180, 10, 11)} fill="none" stroke={palette.navy} stroke-width={1.4} stroke-linejoin="round" />
			<line x1={340} y1={108} x2={340} y2={282} stroke={palette.faint} stroke-width={1} stroke-dasharray="5 5" />
			<Text x={340} y={292} anchor="middle" size={11} fill={palette.muted}>x = 0</Text>
			<rect x={massLeft} y={145} width={70} height={70} rx={3} fill={palette.accentSoft} stroke={palette.accent} stroke-width={1.25} />
			<Text x={massCenterX} y={180} anchor="middle" size={13} weight={600}>m</Text>
			{amplitude > 0 ? (
				<g>
					<line x1={340} y1={122} x2={340 + amplitude * scale} y2={122} stroke={palette.muted} stroke-width={1} />
					<line x1={340} y1={118} x2={340} y2={126} stroke={palette.muted} stroke-width={1} />
					<line x1={340 + amplitude * scale} y1={118} x2={340 + amplitude * scale} y2={126} stroke={palette.muted} stroke-width={1} />
					<Text x={340 + (amplitude * scale) / 2} y={108} anchor="middle" size={11} fill={palette.muted}>
						{`A = ${formatNumber(amplitude)} m`}
					</Text>
				</g>
			) : null}
			{Math.abs(massCenterX - 340) > 1 ? (
				<Arrow
					x1={340}
					y1={262}
					x2={massCenterX}
					y2={262}
					color={palette.accent}
					label={`x = ${formatNumber(displacement)} m`}
					title="Displacement from equilibrium"
				/>
			) : (
				<Text x={340} y={262} anchor="middle" size={11} fill={palette.muted}>x = 0</Text>
			)}
			<Text x={78} y={58} size={11} fill={palette.muted}>{`φ = ${formatNumber(phase)} rad`}</Text>
		</g>
	);
}
export function PendulumDiagram(props: { spec: PendulumSpec }): JSX.Element {
	const length = Math.max(0.05, finite(props.spec.length, 1));
	const angle = clamp(finite(props.spec.angleDeg, 20), -80, 80);
	const theta = (angle * Math.PI) / 180;
	const pivotX = 320;
	const pivotY = 70;
	const rodLength = 200;
	const bobX = pivotX + rodLength * Math.sin(theta);
	const bobY = pivotY + rodLength * Math.cos(theta);
	const arcRadius = 78;
	const arcEndX = pivotX + arcRadius * Math.sin(theta);
	const arcEndY = pivotY + arcRadius * Math.cos(theta);
	const labelX = pivotX + 100 * Math.sin(theta / 2);
	const labelY = pivotY + 100 * Math.cos(theta / 2);
	const midpointX = pivotX + (rodLength / 2) * Math.sin(theta);
	const midpointY = pivotY + (rodLength / 2) * Math.cos(theta);
	return (
		<g>
			<line x1={pivotX} y1={pivotY} x2={pivotX} y2={312} stroke={palette.faint} stroke-width={1} stroke-dasharray="5 5" />
			<line x1={pivotX} y1={pivotY} x2={bobX} y2={bobY} stroke={palette.ink} stroke-width={1.5} />
			<circle cx={pivotX} cy={pivotY} r={4} fill={palette.ink} />
			<circle cx={bobX} cy={bobY} r={16} fill={palette.surface} stroke={palette.navy} stroke-width={1.5} />
			<path
				d={`M ${pivotX} ${pivotY + arcRadius} A ${arcRadius} ${arcRadius} 0 0 ${theta >= 0 ? 1 : 0} ${arcEndX} ${arcEndY}`}
				fill="none"
				stroke={palette.muted}
				stroke-width={1}
			/>
			<Text x={labelX} y={labelY} anchor="middle" size={12} fill={palette.muted}>
				{`θ = ${formatNumber(angle, 1)}°`}
			</Text>
			<Text x={midpointX + 12} y={midpointY} size={11} fill={palette.muted} anchor="start">
				{`L = ${formatNumber(length)} m`}
			</Text>
		</g>
	);
}
export function MotionGraphDiagram(props: { spec: MotionGraphSpec }): JSX.Element {
	const series = props.spec.series
		.map((entry) => ({
			label: entry.label,
			points: entry.points.filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
		}))
		.filter((entry) => entry.points.length > 0);
	const allPoints = series.flatMap((entry) => entry.points);
	const left = 82;
	const right = 592;
	const top = 58;
	const bottom = 300;
	if (allPoints.length === 0) {
		return (
			<g>
				<line x1={left} y1={bottom} x2={right} y2={bottom} stroke={palette.strong} stroke-width={1} />
				<line x1={left} y1={top} x2={left} y2={bottom} stroke={palette.strong} stroke-width={1} />
				<Text x={(left + right) / 2} y={(top + bottom) / 2} anchor="middle" fill={palette.muted}>No data</Text>
			</g>
		);
	}
	let minimumX = Math.min(...allPoints.map((point) => point.x));
	let maximumX = Math.max(...allPoints.map((point) => point.x));
	let minimumY = Math.min(...allPoints.map((point) => point.y));
	let maximumY = Math.max(...allPoints.map((point) => point.y));
	const spanX = maximumX - minimumX || 1;
	const spanY = maximumY - minimumY || 1;
	minimumX -= spanX * 0.06;
	maximumX += spanX * 0.06;
	minimumY -= spanY * 0.06;
	maximumY += spanY * 0.06;
	const mapX = (value: number): number => mapLinear(value, minimumX, maximumX, left, right);
	const mapY = (value: number): number => mapLinear(value, minimumY, maximumY, bottom, top);
	const xTicks = niceTicks(minimumX, maximumX, 5);
	const yTicks = niceTicks(minimumY, maximumY, 5);
	const colors = [palette.accent, palette.success, palette.warning, palette.danger, palette.navy];
	const renderedSeries = series.map((entry, index) => ({ ...entry, color: colors[index % colors.length]! }));
	return (
		<g>
			<For each={xTicks}>
				{(tick) => (
					<g>
						<line x1={mapX(tick)} y1={top} x2={mapX(tick)} y2={bottom} stroke={palette.faint} stroke-width={0.75} />
						<Text x={mapX(tick)} y={bottom + 16} anchor="middle" size={10} fill={palette.muted}>{formatNumber(tick)}</Text>
					</g>
				)}
			</For>
			<For each={yTicks}>
				{(tick) => (
					<g>
						<line x1={left} y1={mapY(tick)} x2={right} y2={mapY(tick)} stroke={palette.faint} stroke-width={0.75} />
						<Text x={left - 8} y={mapY(tick)} anchor="end" size={10} fill={palette.muted}>{formatNumber(tick)}</Text>
					</g>
				)}
			</For>
			<line x1={left} y1={bottom} x2={right} y2={bottom} stroke={palette.strong} stroke-width={1} />
			<line x1={left} y1={top} x2={left} y2={bottom} stroke={palette.strong} stroke-width={1} />
			<Text x={(left + right) / 2} y={344} anchor="middle" size={12} fill={palette.muted}>{props.spec.xLabel}</Text>
			<Text x={30} y={(top + bottom) / 2} anchor="middle" size={12} fill={palette.muted} transform={`rotate(-90 30 ${(top + bottom) / 2})`}>
				{props.spec.yLabel}
			</Text>
			<For each={renderedSeries}>
				{(entry) => (
					<g>
						<polyline
							points={entry.points.map((point) => `${mapX(point.x)},${mapY(point.y)}`).join(" ")}
							fill="none"
							stroke={entry.color}
							stroke-width={1.5}
							stroke-linejoin="round"
							stroke-linecap="round"
						/>
						{entry.points.length === 1 ? <circle cx={mapX(entry.points[0]!.x)} cy={mapY(entry.points[0]!.y)} r={2.5} fill={entry.color} /> : null}
					</g>
				)}
			</For>
			<For each={renderedSeries}>
				{(entry, index) => (
					<g>
						<line
							x1={82 + (index() % 3) * 180}
							y1={22 + Math.floor(index() / 3) * 16}
							x2={98 + (index() % 3) * 180}
							y2={22 + Math.floor(index() / 3) * 16}
							stroke={entry.color}
							stroke-width={2}
						/>
						<Text
							x={104 + (index() % 3) * 180}
							y={22 + Math.floor(index() / 3) * 16}
							size={11}
							fill={palette.muted}
						>
							{entry.label}
						</Text>
					</g>
				)}
			</For>
		</g>
	);
}
export function CollisionDiagram(props: { spec: CollisionSpec }): JSX.Element {
	const before = props.spec.before.map((entry) => ({ label: entry.label, velocity: finite(entry.velocity, 0) }));
	const after = props.spec.after.map((entry) => ({ label: entry.label, velocity: finite(entry.velocity, 0) }));
	const maximum = Math.max(0.1, ...before.map((entry) => Math.abs(entry.velocity)), ...after.map((entry) => Math.abs(entry.velocity)));
	const position = (count: number, index: number): number => (count <= 1 ? 320 : 120 + index * (400 / (count - 1)));
	const renderRow = (entries: readonly { label: string; velocity: number }[], rowY: number, color: string, fill: string, rowLabel: string): JSX.Element => (
		<g>
			<Text x={24} y={rowY} size={13} weight={600} fill={palette.muted}>{rowLabel}</Text>
			<For each={entries}>
				{(entry, index) => {
					const x = position(entries.length, index());
					const direction = Math.sign(entry.velocity);
					const length = 18 + 62 * Math.min(1, Math.abs(entry.velocity) / maximum);
					const textX = direction === 0 ? x : x + direction * (22 + length / 2);
					return (
						<g>
							<circle cx={x} cy={rowY} r={22} fill={fill} stroke={color} stroke-width={1.25} />
							<Text x={x} y={rowY} anchor="middle" size={entry.label.length > 3 ? 9 : 11} weight={600}>
								{entry.label}
							</Text>
							{direction !== 0 ? (
								<Arrow
									x1={x + direction * 22}
									y1={rowY}
									x2={x + direction * (22 + length)}
									y2={rowY}
									color={color}
									title={`Velocity ${formatNumber(entry.velocity)} m/s`}
								/>
							) : null}
							<Text x={textX} y={rowY + 42} anchor="middle" size={11} fill={palette.muted}>
								{`v = ${formatNumber(entry.velocity)} m/s`}
							</Text>
						</g>
					);
				}}
			</For>
		</g>
	);
	if (before.length === 0 && after.length === 0) {
		return <Text x={320} y={180} anchor="middle" fill={palette.muted}>No collision data</Text>;
	}
	return (
		<g>
			{renderRow(before, 120, palette.accent, palette.accentSoft, "Before")}
			{renderRow(after, 250, palette.success, palette.successSoft, "After")}
			<Arrow x1={132} y1={190} x2={500} y2={190} color={palette.muted} dashed width={1} />
			<Text x={316} y={176} anchor="middle" size={11} fill={palette.muted}>collision</Text>
		</g>
	);
}
export function FluidColumnDiagram(props: { spec: FluidColumnSpec }): JSX.Element {
	const depth = Math.max(0, finite(props.spec.depth, 1));
	const density = Math.max(0, finite(props.spec.density, 1000));
	const gravity = 9.8;
	const surfacePressure = 101325;
	const gaugePressure = density * gravity * depth;
	const bottomPressure = surfacePressure + gaugePressure;
	const tankTop = 80;
	const tankBottom = 310;
	const tankLeft = 100;
	const tankRight = 300;
	const pressureTop = 90;
	const pressureBottom = 310;
	const pressureLeft = 420;
	const pressureRight = 580;
	const pressureFraction = clamp(gaugePressure / 20000, 0, 1);
	const pressureX = pressureLeft + 10 + 140 * pressureFraction;
	return (
		<g>
			{depth > 0 ? <rect x={tankLeft + 1} y={tankTop + 1} width={tankRight - tankLeft - 2} height={tankBottom - tankTop - 1} fill={palette.accentSoft} /> : null}
			<path d={`M ${tankLeft} ${tankTop} V ${tankBottom} H ${tankRight} V ${tankTop}`} fill="none" stroke={palette.strong} stroke-width={1.25} />
			<line x1={tankLeft} y1={tankTop} x2={tankRight} y2={tankTop} stroke={palette.accent} stroke-width={1.25} />
			<Text x={(tankLeft + tankRight) / 2} y={(tankTop + tankBottom) / 2} anchor="middle" size={12} fill={palette.muted}>
				{`ρ = ${formatNumber(density, 0)} kg/m³`}
			</Text>
			<line x1={330} y1={tankTop} x2={330} y2={tankBottom} stroke={palette.muted} stroke-width={1} />
			<line x1={326} y1={tankTop} x2={334} y2={tankTop} stroke={palette.muted} stroke-width={1} />
			<line x1={326} y1={tankBottom} x2={334} y2={tankBottom} stroke={palette.muted} stroke-width={1} />
			<Text x={330} y={62} anchor="middle" size={11} fill={palette.muted}>{`h = ${formatNumber(depth)} m`}</Text>
			<Text x={505} y={62} anchor="middle" size={12} fill={palette.muted}>Pressure</Text>
			<line x1={pressureLeft} y1={pressureTop} x2={pressureLeft} y2={pressureBottom} stroke={palette.strong} stroke-width={1} />
			<line x1={pressureLeft - 4} y1={pressureTop} x2={pressureLeft + 4} y2={pressureTop} stroke={palette.strong} stroke-width={1} />
			<line x1={pressureLeft - 4} y1={pressureBottom} x2={pressureLeft + 4} y2={pressureBottom} stroke={palette.strong} stroke-width={1} />
			<line x1={pressureLeft + 10} y1={pressureTop} x2={pressureX} y2={pressureBottom} stroke={palette.accent} stroke-width={1.5} />
			<circle cx={pressureLeft + 10} cy={pressureTop} r={2.5} fill={palette.accent} />
			<circle cx={pressureX} cy={pressureBottom} r={2.5} fill={palette.accent} />
			<Text x={pressureLeft + 16} y={pressureTop - 8} size={11} fill={palette.muted}>{`P₀ = ${formatNumber(surfacePressure / 1000, 1)} kPa`}</Text>
			<Text x={pressureRight} y={pressureBottom - 10} anchor="end" size={11} fill={palette.accent}>{`P = ${formatNumber(bottomPressure / 1000, 1)} kPa`}</Text>
			<Text x={pressureLeft + 20} y={(pressureTop + pressureBottom) / 2} size={11} fill={palette.muted}>
				{`ρgh = ${formatNumber(gaugePressure / 1000, 1)} kPa`}
			</Text>
		</g>
	);
}
export const DIAGRAM_VIEW = { width: VIEW_WIDTH, height: VIEW_HEIGHT };
