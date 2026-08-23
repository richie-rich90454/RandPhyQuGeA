import type {StorageAdapter} from "./StorageAdapter";
import {MemoryAdapter} from "./MemoryAdapter";
import {IndexedDbAdapter} from "./IndexedDbAdapter";
import {isWeb} from "../profile";
/** Selected per runtime profile: Memory (web, storage-less) or IndexedDB (desktop). */
export const storage: StorageAdapter = isWeb ? new MemoryAdapter() : new IndexedDbAdapter();
export {MemoryAdapter, IndexedDbAdapter};
export type {StorageAdapter};
