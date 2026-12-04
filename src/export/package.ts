import { fail, ok, type Result } from "../core/result";
import type { ContentPackage, ContentPackageManifest } from "../storage/types";
import {
	PACKAGE_FORMAT,
	SUPPORTED_PACKAGE_SCHEMA_VERSION,
	formatValidationIssues,
	validateContentPackage
} from "../authoring/validation";

export const SHA256_PREFIX = "sha256:";
export const FALLBACK_PREFIX = "fnv1a32:";

export interface CreateContentPackageInput {
	readonly id: string;
	readonly name: string;
	readonly version: string;
	readonly author: string;
	readonly license: string;
	readonly description: string;
	readonly curriculumIds: readonly string[];
	readonly dependencies?: readonly { readonly id: string; readonly version: string }[];
	readonly provenance?: string;
	readonly createdAt?: string;
	readonly schemaVersion?: number;
	readonly lessons: readonly unknown[];
	readonly questions: readonly unknown[];
	readonly collections: readonly unknown[];
}

export interface PackageImportOptions {
	readonly verifyIntegrity?: boolean;
	readonly available?: Readonly<Record<string, string>>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function canonicalJson(value: unknown): string {
	if (value === null || value === undefined) return "null";
	if (typeof value === "string") return JSON.stringify(value);
	if (typeof value === "number") return Number.isFinite(value) ? JSON.stringify(value) : "null";
	if (typeof value === "boolean") return value ? "true" : "false";
	if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
	if (isRecord(value)) {
		const keys = Object.keys(value).filter((key) => value[key] !== undefined).sort();
		return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
	}
	return "null";
}

function fnv1a32(text: string): string {
	let hash = 0x811c9dc5;
	for (let index = 0; index < text.length; index++) {
		hash ^= text.charCodeAt(index);
		hash = Math.imul(hash, 0x01000193);
	}
	return (hash >>> 0).toString(16).padStart(8, "0");
}

async function sha256Hex(text: string): Promise<string | null> {
	const subtle = globalThis.crypto?.subtle;
	if (!subtle) return null;
	try {
		const bytes = new TextEncoder().encode(text);
		const digest = await subtle.digest("SHA-256", bytes);
		return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
	} catch {
		return null;
	}
}

function integrityPayload(pkg: ContentPackage): unknown {
	return {
		manifest: { ...pkg.manifest, integrity: "" },
		lessons: pkg.lessons,
		questions: pkg.questions,
		collections: pkg.collections
	};
}

export async function computePackageIntegrity(pkg: ContentPackage): Promise<string> {
	const payload = canonicalJson(integrityPayload(pkg));
	const digest = await sha256Hex(payload);
	// Web Crypto is unavailable in some older or hardened contexts; FNV-1a is deterministic but not cryptographic.
	return digest ? `${SHA256_PREFIX}${digest}` : `${FALLBACK_PREFIX}${fnv1a32(payload)}`;
}

export async function verifyPackageIntegrity(pkg: ContentPackage): Promise<Result<boolean>> {
	const expected = pkg.manifest.integrity;
	const payload = canonicalJson(integrityPayload(pkg));
	if (expected.startsWith(SHA256_PREFIX)) {
		const digest = await sha256Hex(payload);
		if (!digest) {
			return fail(
				"PACKAGE_INTEGRITY_UNAVAILABLE",
				"import",
				"This package uses SHA-256 but Web Crypto is unavailable in this browser context.",
				undefined,
				"Open the application in a secure context (https or localhost) and retry."
			);
		}
		return ok(expected === `${SHA256_PREFIX}${digest}`);
	}
	if (expected.startsWith(FALLBACK_PREFIX)) {
		return ok(expected === `${FALLBACK_PREFIX}${fnv1a32(payload)}`);
	}
	return fail("PACKAGE_INTEGRITY_UNSUPPORTED", "import", "The package uses an unsupported integrity algorithm.");
}

function parseVersion(value: string): readonly number[] | null {
	const core = value.split("-")[0] ?? "";
	if (!/^\d+(\.\d+){0,3}$/.test(core)) return null;
	return core.split(".").map((part) => Number(part));
}

function versionAtLeast(available: string, required: string): boolean {
	const availableParts = parseVersion(available);
	const requiredParts = parseVersion(required);
	if (!availableParts || !requiredParts) return false;
	if (availableParts[0] !== requiredParts[0]) return false;
	const length = Math.max(availableParts.length, requiredParts.length);
	for (let index = 0; index < length; index++) {
		const left = availableParts[index] ?? 0;
		const right = requiredParts[index] ?? 0;
		if (left > right) return true;
		if (left < right) return false;
	}
	return true;
}

export async function createContentPackage(input: CreateContentPackageInput, now = new Date().toISOString()): Promise<Result<ContentPackage>> {
	const schemaVersion = input.schemaVersion ?? SUPPORTED_PACKAGE_SCHEMA_VERSION;
	if (schemaVersion !== SUPPORTED_PACKAGE_SCHEMA_VERSION) {
		return fail(
			"PACKAGE_SCHEMA_UNSUPPORTED",
			"validation",
			`Cannot export schema version ${schemaVersion}. This application supports version ${SUPPORTED_PACKAGE_SCHEMA_VERSION}.`
		);
	}
	if (!parseVersion(input.version)) return fail("PACKAGE_VERSION_INVALID", "validation", `Package version "${input.version}" is not a valid version.`);
	for (const dependency of input.dependencies ?? []) {
		if (!parseVersion(dependency.version)) {
			return fail("PACKAGE_DEPENDENCY_VERSION", "validation", `Dependency "${dependency.id}" has an invalid version "${dependency.version}".`);
		}
	}
	const manifest: ContentPackageManifest = {
		format: PACKAGE_FORMAT,
		id: input.id,
		name: input.name,
		version: input.version,
		schemaVersion,
		author: input.author,
		license: input.license,
		description: input.description,
		curriculumIds: input.curriculumIds,
		dependencies: input.dependencies ?? [],
		createdAt: input.createdAt ?? now,
		integrity: `${SHA256_PREFIX}${"0".repeat(64)}`,
		provenance: input.provenance ?? "Authored locally in RandPhyQuGeA."
	};
	const provisional: ContentPackage = {
		manifest,
		lessons: input.lessons,
		questions: input.questions,
		collections: input.collections
	};
	const validation = validateContentPackage(provisional);
	if (!validation.ok) {
		return fail("PACKAGE_INVALID", "validation", "The content package has validation errors.", formatValidationIssues(validation));
	}
	const integrity = await computePackageIntegrity(provisional);
	const result: ContentPackage = { ...provisional, manifest: { ...manifest, integrity } };
	return ok(result);
}

export async function importContentPackage(value: unknown, options: PackageImportOptions = {}): Promise<Result<ContentPackage>> {
	const validation = validateContentPackage(value);
	if (!validation.ok) {
		return fail("PACKAGE_INVALID", "import", "The content package is not valid and was not imported.", formatValidationIssues(validation));
	}
	const pkg = value as ContentPackage;
	if (options.verifyIntegrity !== false) {
		const verified = await verifyPackageIntegrity(pkg);
		if (!verified.ok) return verified;
		if (!verified.value) {
			return fail(
				"PACKAGE_INTEGRITY_MISMATCH",
				"import",
				"The package integrity hash does not match its contents.",
				undefined,
				"Re-export the package or obtain a trusted copy."
			);
		}
	}
	for (const dependency of pkg.manifest.dependencies) {
		if (dependency.id === pkg.manifest.id) {
			return fail("PACKAGE_DEPENDENCY_CYCLE", "import", `The package depends on itself (${dependency.id}).`);
		}
		if (!parseVersion(dependency.version)) {
			return fail("PACKAGE_DEPENDENCY_VERSION", "import", `Dependency "${dependency.id}" has an invalid version "${dependency.version}".`);
		}
		if (options.available) {
			const installed = options.available[dependency.id];
			if (!installed) {
				return fail("PACKAGE_DEPENDENCY_MISSING", "import", `Required content package "${dependency.id}" is not available.`);
			}
			if (!versionAtLeast(installed, dependency.version)) {
				return fail(
					"PACKAGE_DEPENDENCY_VERSION",
					"import",
					`Content package "${dependency.id}" version ${installed} does not satisfy the required version ${dependency.version}.`
				);
			}
		}
	}
	// No writes happen in this module; callers receive a fully validated package and must commit it atomically.
	return ok(pkg);
}

export function exportContentPackageJson(pkg: ContentPackage): string {
	return JSON.stringify(pkg, null, 2);
}
