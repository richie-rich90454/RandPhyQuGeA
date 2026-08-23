import type {StorageAdapter} from "./StorageAdapter";
/** In-memory adapter used by the storage-less web profile. State is lost on reload. */
export class MemoryAdapter implements StorageAdapter {
	private readonly store = new Map<string, string>();
	async get(key: string): Promise<string | null> {
		return this.store.has(key) ? (this.store.get(key) as string) : null;
	}
	async set(key: string, value: string): Promise<void> {
		this.store.set(key, value);
	}
	async remove(key: string): Promise<void> {
		this.store.delete(key);
	}
}
