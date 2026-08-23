/** Pluggable key/value storage. Implementations back persistence per runtime profile. */
export interface StorageAdapter {
	get(key: string): Promise<string | null>;
	set(key: string, value: string): Promise<void>;
	remove(key: string): Promise<void>;
}
