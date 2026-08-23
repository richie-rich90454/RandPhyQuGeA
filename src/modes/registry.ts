import type {PracticeModeExtension} from "./types";
/** Registry of practice modes keyed by their id. */
export class PracticeModeRegistry {
	private readonly modes = new Map<string, PracticeModeExtension>();
	public register(mode: PracticeModeExtension): void {
		this.modes.set(mode.id, mode);
	}
	public get(id: string): PracticeModeExtension | undefined {
		return this.modes.get(id);
	}
	public has(id: string): boolean {
		return this.modes.has(id);
	}
	public list(): PracticeModeExtension[] {
		return [...this.modes.values()];
	}
}
/** Shared registry instance. Mode modules self-register on import. */
export const practiceModeRegistry = new PracticeModeRegistry();
