import type {ContentPack} from "./types";
/** Registry of content packs keyed by their id. */
export class ContentPackRegistry {
	private readonly packs = new Map<string, ContentPack>();
	public register(pack: ContentPack): void {
		this.packs.set(pack.id, pack);
	}
	public get(id: string): ContentPack | undefined {
		return this.packs.get(id);
	}
	public has(id: string): boolean {
		return this.packs.has(id);
	}
	public list(): ContentPack[] {
		return [...this.packs.values()];
	}
	public getDefault(): ContentPack | undefined {
		return this.list()[0];
	}
}
/** Shared registry instance. Pack modules self-register on import. */
export const contentPackRegistry = new ContentPackRegistry();
