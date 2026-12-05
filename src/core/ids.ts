const counters = new Map<string, number>();

export function slugify(text: string): string {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

export function stableId(prefix: string, ...parts: string[]): string {
	return [prefix, ...parts.map(slugify)].filter(Boolean).join(".");
}

export function localId(prefix: string): string {
	const now = Date.now().toString(36);
	const count = (counters.get(prefix) ?? 0) + 1;
	counters.set(prefix, count);
	const random = Math.random().toString(36).slice(2, 8);
	return `${prefix}_${now}_${count}_${random}`;
}
