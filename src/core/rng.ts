export interface Rng {
	next(): number;
	int(minInclusive: number, maxInclusive: number): number;
	pick<T>(items: readonly T[]): T;
	shuffle<T>(items: readonly T[]): T[];
	bool(probability?: number): boolean;
	normal(mean?: number, standardDeviation?: number): number;
	fork(label: string): Rng;
}

export function hashSeed(seed: string): number {
	let h = 1779033703 ^ seed.length;
	for (let i = 0; i < seed.length; i++) {
		h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
		h = (h << 13) | (h >>> 19);
	}
	return h >>> 0;
}

export function createRng(seedText: string, stream = ""): Rng {
	let state = hashSeed(`${seedText}::${stream}`) || 0x9e3779b9;
	const next = (): number => {
		state = (state + 0x6d2b79f5) | 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	const rng: Rng = {
		next,
		int(minInclusive, maxInclusive) {
			if (maxInclusive < minInclusive) throw new Error("Invalid integer range.");
			return minInclusive + Math.floor(next() * (maxInclusive - minInclusive + 1));
		},
		pick(items) {
			if (items.length === 0) throw new Error("Cannot pick from an empty array.");
			return items[Math.floor(next() * items.length)]!;
		},
		shuffle(items) {
			const copy = items.slice();
			for (let i = copy.length - 1; i > 0; i--) {
				const j = Math.floor(next() * (i + 1));
				const value = copy[i]!;
				copy[i] = copy[j]!;
				copy[j] = value;
			}
			return copy;
		},
		bool(probability = 0.5) {
			return next() < probability;
		},
		normal(mean = 0, standardDeviation = 1) {
			const u = Math.max(next(), Number.EPSILON);
			const v = next();
			return mean + standardDeviation * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
		},
		fork(label) {
			return createRng(seedText, `${stream}/${label}`);
		}
	};
	return rng;
}

export function newSeed(): string {
	const bytes = new Uint8Array(8);
	if (typeof crypto !== "undefined" && crypto.getRandomValues) {
		crypto.getRandomValues(bytes);
	} else {
		for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
	}
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function isSeed(text: string): boolean {
	return /^[a-zA-Z0-9-]{4,64}$/.test(text);
}
