export function formatPercent(value: number, digits = 0): string {
	if (!Number.isFinite(value)) return "—";
	return `${(value * 100).toFixed(digits)}%`;
}

export function formatDate(iso: string | undefined): string {
	if (!iso) return "—";
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "—";
	return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(date);
}

export function formatDateTime(iso: string | undefined): string {
	if (!iso) return "—";
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "—";
	return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

export function formatDuration(totalSeconds: number): string {
	const safe = Math.max(0, Math.floor(totalSeconds));
	const hours = Math.floor(safe / 3600);
	const minutes = Math.floor((safe % 3600) / 60);
	const seconds = safe % 60;
	if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
	return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function difficultyLabel(level: number): string {
	if (level <= 1) return "Foundational";
	if (level === 2) return "Developing";
	if (level === 3) return "Proficient";
	if (level === 4) return "Advanced";
	return "Challenging";
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
	return `${count} ${count === 1 ? singular : plural}`;
}

export function clamp(value: number, minimum: number, maximum: number): number {
	return Math.min(maximum, Math.max(minimum, value));
}

export function difficultyFraction(level: number): number {
	const bounded = clamp(level, 1, 5);
	return 0.2 + ((bounded - 1) / 4) * 0.7;
}
