import type { SimulationModel, SimulationSnapshot } from "../simulation";

function colors(): { text: string; secondary: string; border: string; accent: string; surface: string } {
	const style = getComputedStyle(document.documentElement);
	return {
		text: style.getPropertyValue("--text").trim() || "#202630",
		secondary: style.getPropertyValue("--text-secondary").trim() || "#66717e",
		border: style.getPropertyValue("--border-strong").trim() || "#c3cdd7",
		accent: style.getPropertyValue("--accent").trim() || "#41698d",
		surface: style.getPropertyValue("--surface").trim() || "#ffffff"
	};
}

export function drawSimulation(
	canvas: HTMLCanvasElement,
	model: SimulationModel,
	snapshot: SimulationSnapshot,
	trail: readonly (readonly [number, number])[]
): void {
	const context = canvas.getContext("2d");
	if (!context) return;
	const ratio = window.devicePixelRatio || 1;
	const width = canvas.clientWidth;
	const height = canvas.clientHeight;
	if (width === 0 || height === 0) return;
	if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
		canvas.width = Math.round(width * ratio);
		canvas.height = Math.round(height * ratio);
	}
	context.setTransform(ratio, 0, 0, ratio, 0, 0);
	context.clearRect(0, 0, width, height);
	const palette = colors();
	context.lineWidth = 1.4;
	context.font = "11px Noto Sans, sans-serif";
	context.fillStyle = palette.secondary;

	const state = snapshot.state;
	const padding = 28;

	const drawAxes = (xLabel: string, yLabel: string) => {
		context.strokeStyle = palette.border;
		context.beginPath();
		context.moveTo(padding, height - padding);
		context.lineTo(width - padding, height - padding);
		context.moveTo(padding, padding);
		context.lineTo(padding, height - padding);
		context.stroke();
		context.fillStyle = palette.secondary;
		context.fillText(xLabel, width - padding - context.measureText(xLabel).width, height - 8);
		context.fillText(yLabel, 8, padding - 8);
	};

	switch (model.id) {
		case "projectile": {
			const x = state[0] ?? 0;
			const y = Math.max(0, state[1] ?? 0);
			const visibleTrail = trail.filter((point) => point[1] >= 0);
			const parameter = (id: string, fallback: number) => model.parameters.find((entry) => entry.id === id)?.value ?? fallback;
			const speed = parameter("speed", 20);
			const angle = parameter("angleDeg", 45) * (Math.PI / 180);
			const launchHeight = parameter("height", 0);
			const gravity = parameter("gravity", 9.8);
			const verticalSpeed = speed * Math.sin(angle);
			const apex = launchHeight + (verticalSpeed * verticalSpeed) / (2 * gravity);
			const flight = (verticalSpeed + Math.sqrt(verticalSpeed * verticalSpeed + 2 * gravity * launchHeight)) / gravity;
			const range = speed * Math.cos(angle) * flight;
			const maxX = Math.max(10, range * 1.12, x * 1.04);
			const maxY = Math.max(10, apex * 1.18, y * 1.04);
			const toX = (value: number) => padding + (value / maxX) * (width - 2 * padding);
			const toY = (value: number) => height - padding - (Math.max(0, value) / maxY) * (height - 2 * padding);
			drawAxes("x (m)", "y (m)");
			context.strokeStyle = palette.accent;
			context.lineWidth = 1.6;
			context.beginPath();
			visibleTrail.forEach((point, index) => {
				if (index === 0) context.moveTo(toX(point[0]), toY(point[1]));
				else context.lineTo(toX(point[0]), toY(point[1]));
			});
			context.stroke();
			context.fillStyle = palette.accent;
			context.beginPath();
			context.arc(toX(x), toY(y), 4, 0, Math.PI * 2);
			context.fill();
			break;
		}
		case "incline": {
			const angle = ((model.parameters.find((parameter) => parameter.id === "angleDeg")?.value ?? 25) * Math.PI) / 180;
			const base = Math.min(width * 0.72, (height - 2 * padding) / Math.max(0.03, Math.tan(angle)));
			const rise = Math.tan(angle) * base;
			const originX = padding;
			const originY = height - padding;
			context.strokeStyle = palette.text;
			context.beginPath();
			context.moveTo(originX, originY);
			context.lineTo(originX + base, originY);
			context.lineTo(originX + base, originY - rise);
			context.closePath();
			context.stroke();
			const position = Math.max(0, Math.min(1, (state[0] ?? 0) / Math.max(0.001, model.parameters.find((parameter) => parameter.id === "length")?.value ?? 4)));
			const blockX = originX + base * position;
			const blockY = originY - rise * position;
			context.save();
			context.translate(blockX, blockY);
			context.rotate(-angle);
			context.fillStyle = palette.surface;
			context.strokeStyle = palette.accent;
			context.lineWidth = 1.8;
			context.fillRect(-11, -14, 22, 14);
			context.strokeRect(-11, -14, 22, 14);
			context.restore();
			context.fillStyle = palette.secondary;
			context.fillText(`s = ${(state[0] ?? 0).toFixed(2)} m`, padding, height - 10);
			break;
		}
		case "spring-oscillator": {
			const displacement = state[0] ?? 0;
			const parameter = (id: string, fallback: number) => model.parameters.find((entry) => entry.id === id)?.value ?? fallback;
			const stiffness = parameter("stiffness", 4);
			const mass = parameter("mass", 1);
			const initialPosition = parameter("initialPosition", 1);
			const initialVelocity = parameter("initialVelocity", 0);
			const amplitude = Math.max(0.05, Math.abs(initialPosition), Math.abs(initialVelocity) / Math.sqrt(stiffness / mass));
			const scale = Math.min(70, (width * 0.35) / amplitude);
			const equilibriumX = width * 0.55;
			const massX = equilibriumX + displacement * scale;
			const y = height / 2;
			context.strokeStyle = palette.text;
			context.beginPath();
			context.moveTo(padding, height * 0.25);
			context.lineTo(padding, height * 0.75);
			context.stroke();
			context.strokeStyle = palette.accent;
			context.lineWidth = 1.6;
			context.beginPath();
			const span = Math.max(18, massX - 22 - padding);
			const turns = 10;
			const samples = turns * 20;
			for (let index = 0; index <= samples; index++) {
				const t = index / samples;
				const x = padding + span * t;
				const coilY = y + Math.sin(t * turns * Math.PI * 2) * 10;
				if (index === 0) context.moveTo(x, coilY);
				else context.lineTo(x, coilY);
			}
			context.lineTo(massX - 22, y);
			context.stroke();
			context.strokeStyle = palette.border;
			context.setLineDash([3, 4]);
			context.beginPath();
			context.moveTo(equilibriumX, y - 44);
			context.lineTo(equilibriumX, y + 58);
			context.stroke();
			context.setLineDash([]);
			context.fillStyle = palette.surface;
			context.strokeStyle = palette.accent;
			context.fillRect(massX - 22, y - 16, 32, 32);
			context.strokeRect(massX - 22, y - 16, 32, 32);
			context.fillStyle = palette.secondary;
			context.fillText("equilibrium", equilibriumX + 6, y + 72);
			context.fillText(`x = ${displacement.toFixed(2)} m`, padding, height - 10);
			break;
		}
		case "pendulum": {
			const length = model.parameters.find((parameter) => parameter.id === "length")?.value ?? 1;
			const arm = Math.min(width, height) * 0.33;
			const pivotX = width / 2;
			const pivotY = height * 0.24;
			const angle = state[0] ?? 0;
			const bobX = pivotX + arm * Math.sin(angle);
			const bobY = pivotY + arm * Math.cos(angle);
			context.strokeStyle = palette.border;
			context.beginPath();
			context.moveTo(pivotX - 26, pivotY);
			context.lineTo(pivotX + 26, pivotY);
			context.stroke();
			context.strokeStyle = palette.text;
			context.beginPath();
			context.moveTo(pivotX, pivotY);
			context.lineTo(bobX, bobY);
			context.stroke();
			context.fillStyle = palette.accent;
			context.beginPath();
			context.arc(bobX, bobY, 10, 0, Math.PI * 2);
			context.fill();
			context.strokeStyle = palette.border;
			context.setLineDash([3, 4]);
			context.beginPath();
			context.moveTo(pivotX, pivotY);
			context.lineTo(pivotX, pivotY + arm + 16);
			context.stroke();
			context.setLineDash([]);
			context.fillStyle = palette.secondary;
			context.fillText(`L = ${length.toFixed(2)} m`, padding, height - 12);
			context.fillText(`θ = ${((angle * 180) / Math.PI).toFixed(1)}°`, width - 90, padding);
			break;
		}
		case "circular-motion": {
			const radius = Math.min(width, height) * 0.3;
			const centerX = width / 2;
			const centerY = height / 2;
			context.strokeStyle = palette.border;
			context.beginPath();
			context.arc(centerX, centerY, radius, 0, Math.PI * 2);
			context.stroke();
			const angle = state[0] ?? 0;
			const x = centerX + radius * Math.cos(angle);
			const y = centerY + radius * Math.sin(angle);
			context.strokeStyle = palette.border;
			context.beginPath();
			context.moveTo(centerX, centerY);
			context.lineTo(x, y);
			context.stroke();
			context.fillStyle = palette.accent;
			context.beginPath();
			context.arc(x, y, 7, 0, Math.PI * 2);
			context.fill();
			context.fillStyle = palette.secondary;
			context.fillText(`θ = ${angle.toFixed(2)} rad`, padding, padding);
			break;
		}
		case "spin": {
			const radius = Math.min(width, height) * 0.32;
			const centerX = width / 2;
			const centerY = height / 2;
			const angle = state[0] ?? 0;
			context.save();
			context.translate(centerX, centerY);
			context.rotate(angle);
			context.fillStyle = palette.surface;
			context.strokeStyle = palette.accent;
			context.lineWidth = 1.8;
			context.beginPath();
			context.arc(0, 0, radius, 0, Math.PI * 2);
			context.fill();
			context.stroke();
			context.strokeStyle = palette.accent;
			context.beginPath();
			context.moveTo(0, 0);
			context.lineTo(radius - 2, 0);
			context.stroke();
			context.restore();
			context.fillStyle = palette.secondary;
			context.fillText(`ω = ${(state[1] ?? 0).toFixed(2)} rad/s`, padding, padding);
			break;
		}
		case "fluid-column": {
			const depth = Math.max(0, state[0] ?? 0);
			const total = Math.max(depth, model.parameters.find((parameter) => parameter.id === "depth")?.value ?? depth, 1);
			const columnHeight = height - 2 * padding;
			const liquidHeight = (depth / total) * columnHeight;
			const columnWidth = Math.min(width * 0.42, 220);
			const left = width / 2 - columnWidth / 2;
			context.strokeStyle = palette.text;
			context.strokeRect(left, padding, columnWidth, columnHeight);
			context.fillStyle = palette.surface;
			context.fillRect(left, padding, columnWidth, columnHeight);
			context.fillStyle = palette.accent;
			context.globalAlpha = 0.18;
			context.fillRect(left, padding + columnHeight - liquidHeight, columnWidth, liquidHeight);
			context.globalAlpha = 1;
			context.strokeStyle = palette.accent;
			context.beginPath();
			context.moveTo(left, padding + columnHeight - liquidHeight);
			context.lineTo(left + columnWidth, padding + columnHeight - liquidHeight);
			context.stroke();
			context.fillStyle = palette.secondary;
			context.fillText(`h = ${depth.toFixed(2)} m`, left + columnWidth + 12, padding + 14);
			context.fillText(`p = ρgh`, left + columnWidth + 12, padding + 34);
			break;
		}
	}
}
