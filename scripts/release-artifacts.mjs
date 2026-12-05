import { execFileSync, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	statSync,
	writeFileSync
} from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const releaseDir = join(root, "release");
mkdirSync(releaseDir, { recursive: true });

function run(command, args) {
	if (process.platform === "win32" && command === "pnpm") {
		return execSync(["pnpm", ...args].join(" "), {
			cwd: root,
			encoding: "utf8",
			maxBuffer: 64 * 1024 * 1024
		});
	}
	return execFileSync(command, args, {
		cwd: root,
		encoding: "utf8",
		maxBuffer: 64 * 1024 * 1024
	});
}

function sha256(path) {
	return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function walk(directory) {
	if (!existsSync(directory)) return [];
	const output = [];
	for (const entry of readdirSync(directory, { withFileTypes: true })) {
		const path = join(directory, entry.name);
		if (entry.isDirectory()) output.push(...walk(path));
		else output.push(path);
	}
	return output;
}

const appVersion = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const commit = run("git", ["rev-parse", "HEAD"]).trim();
const branch = run("git", ["rev-parse", "--abbrev-ref", "HEAD"]).trim();
const nodeVersion = process.version;
const pnpmVersion = run("pnpm", ["--version"]).trim();

const licenseOutput = JSON.parse(run("pnpm", ["licenses", "list", "--json"]));
const components = [];
const licenseReport = {};
for (const [license, entries] of Object.entries(licenseOutput)) {
	for (const entry of entries) {
		for (const version of entry.versions) {
			const reference = `${entry.name}@${version}`;
			if (components.some((component) => component["bom-ref"] === reference)) continue;
			components.push({
				type: "library",
				name: entry.name,
				version,
				"bom-ref": reference,
				licenses: [{ license: { name: license } }]
			});
			licenseReport[reference] = license;
		}
	}
}
components.sort((left, right) => left.name.localeCompare(right.name) || left.version.localeCompare(right.version));

const sbom = {
	bomFormat: "CycloneDX",
	specVersion: "1.5",
	serialNumber: `urn:uuid:${createHash("sha256").update(commit + appVersion).digest("hex").slice(0, 8)}-${createHash("sha256").update(commit).digest("hex").slice(8, 12)}-4${createHash("sha256").update(commit).digest("hex").slice(13, 16)}-8${createHash("sha256").update(commit).digest("hex").slice(17, 20)}-${createHash("sha256").update(commit).digest("hex").slice(20, 32)}`,
	version: 1,
	metadata: {
		timestamp: new Date().toISOString(),
		tools: [{ vendor: "RandPhyQuGeA", name: "release-artifacts", version: appVersion }],
		component: {
			type: "application",
			name: "randphyqugea",
			version: appVersion,
			licenses: [{ license: { id: "Apache-2.0" } }]
		}
	},
	components
};

writeFileSync(join(releaseDir, "sbom.cdx.json"), JSON.stringify(sbom, null, 2) + "\n");
writeFileSync(join(releaseDir, "licenses.json"), JSON.stringify(licenseReport, null, 2) + "\n");
writeFileSync(
	join(releaseDir, "build-info.json"),
	JSON.stringify(
		{
			application: "randphyqugea",
			version: appVersion,
			commit,
			branch,
			builtAt: new Date().toISOString(),
			node: nodeVersion,
			pnpm: pnpmVersion,
			dependencyComponents: components.length,
			notes: "Generated from the locked dependency graph. Cryptographic release signing requires the maintainer's published key."
		},
		null,
		2
	) + "\n"
);

const artifacts = [
	...walk(join(root, "dist")),
	...walk(join(root, "src-tauri", "target", "release", "bundle", "nsis")),
	...walk(join(root, "src-tauri", "target", "release", "bundle", "msi"))
];
const checksums = artifacts
	.sort()
	.map((path) => `${sha256(path)}  ${relative(root, path).replace(/\\/g, "/")}`)
	.join("\n");
writeFileSync(join(releaseDir, "SHA256SUMS.txt"), checksums + "\n");
console.log(`Generated SBOM with ${components.length} components, license report, build info, and ${artifacts.length} checksums.`);
