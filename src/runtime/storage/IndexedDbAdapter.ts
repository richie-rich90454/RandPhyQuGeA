import type {StorageAdapter} from "./StorageAdapter";
const DB_NAME = "randphyqugea";
const STORE_NAME = "kv";
function hasIndexedDb(): boolean {
	return typeof indexedDB !== "undefined";
}
/** Fallback used when IndexedDB is unavailable (e.g. jsdom/tests). Writes to localStorage. */
class LocalStorageShim implements StorageAdapter {
	async get(key: string): Promise<string | null> {
		try {
			return localStorage.getItem(key);
		} catch {
			return null;
		}
	}
	async set(key: string, value: string): Promise<void> {
		try {
			localStorage.setItem(key, value);
		} catch {
			/* ignore quota / disabled storage */
		}
	}
	async remove(key: string): Promise<void> {
		try {
			localStorage.removeItem(key);
		} catch {
			/* ignore */
		}
	}
}
/**
 * IndexedDB-backed adapter for the desktop profile. Degrades to localStorage
 * when IndexedDB is unavailable so behavior is unchanged in test environments.
 */
export class IndexedDbAdapter implements StorageAdapter {
	private readonly fallback = new LocalStorageShim();
	private dbPromise: Promise<IDBDatabase> | null = null;
	private open(): Promise<IDBDatabase> {
		if (this.dbPromise) return this.dbPromise;
		if (!hasIndexedDb()) return Promise.reject(new Error("indexeddb-unavailable"));
		this.dbPromise = new Promise((resolve, reject) => {
			const req = indexedDB.open(DB_NAME, 1);
			req.onupgradeneeded = () => {
				const db = req.result;
				if (!db.objectStoreNames.contains(STORE_NAME)) {
					db.createObjectStore(STORE_NAME);
				}
			};
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => reject(req.error);
		});
		return this.dbPromise;
	}
	async get(key: string): Promise<string | null> {
		try {
			const db = await this.open();
			return await new Promise<string | null>((resolve, reject) => {
				const tx = db.transaction(STORE_NAME, "readonly");
				const req = tx.objectStore(STORE_NAME).get(key);
				req.onsuccess = () => resolve((req.result as string | undefined) ?? null);
				req.onerror = () => reject(req.error);
			});
		} catch {
			return this.fallback.get(key);
		}
	}
	async set(key: string, value: string): Promise<void> {
		try {
			const db = await this.open();
			await new Promise<void>((resolve, reject) => {
				const tx = db.transaction(STORE_NAME, "readwrite");
				tx.objectStore(STORE_NAME).put(value, key);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
		} catch {
			await this.fallback.set(key, value);
		}
	}
	async remove(key: string): Promise<void> {
		try {
			const db = await this.open();
			await new Promise<void>((resolve, reject) => {
				const tx = db.transaction(STORE_NAME, "readwrite");
				tx.objectStore(STORE_NAME).delete(key);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
		} catch {
			await this.fallback.remove(key);
		}
	}
}
