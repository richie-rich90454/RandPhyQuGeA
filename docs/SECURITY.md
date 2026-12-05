# Security

## Scope

RandPhyQuGeA is a static client-side application. It has no application server, authentication service, database server, telemetry endpoint, or mandatory remote API. The attack surface consists of local input, imported files, stored content, browser storage, and any optional desktop shell capabilities.

## Controls in this build

- No `eval`, `new Function`, or string-based JavaScript execution.
- Mathematical input is tokenized, parsed into a typed AST, and evaluated by a closed evaluator with explicit domain errors.
- KaTeX is rendered with `trust: false` and outputs HTML plus MathML. Authoring content is validated before storage.
- Imported content packages are JSON-only, schema-validated, dependency-checked, and integrity-checked before acceptance. No imported code executes.
- Imported packages cannot overwrite existing records during validation; accepted questions are written through the repository.
- HTML exports escape user and generated text. Worksheet and answer-key HTML is generated from validated content.
- A CSP meta policy restricts scripts, styles, fonts, images, workers, and connections. The Tauri configuration uses a separate restrictive CSP.
- Local storage uses Dexie transactions. Backup restore validates the envelope, migrates supported schemas, and reports failures without partial success claims.
- The application does not collect analytics or send learning records anywhere.
- Profile deletion and destructive restores require explicit confirmation.
- Resource bounds exist for generation requests (200 questions), parser length (4000 characters), simulation substeps, and package schemas.

## Threat model

| Threat | Mitigation | Residual risk |
|---|---|---|
| Malicious mathematical expression | Typed parser, closed evaluator, length bounds, no JavaScript execution | Parser fuzz coverage is not exhaustive |
| Malicious package | JSON schema validation, integrity hash, dependency checks, no code execution | Authors can still publish misleading scientific content |
| XSS through imported text | Escaped exports, KaTeX trust disabled, text rendered as text | A future rich-text renderer must preserve escaping |
| Storage corruption | Dexie transactions, integrity report, validated backup/restore | Quota exhaustion paths are not fully exercised in tests |
| Resource exhaustion | Bounded generation, parser, simulation substeps | Symbolic operations have no hard wall-clock cancellation yet |
| Dependency compromise | Lockfile, current packages, pnpm build-script allowlist | No independent supply-chain audit or SBOM yet |
| Local device access | Browser origin isolation; no remote data | Anyone with device/browser profile access can read local records |

## Reporting

Do not open a public issue containing an unpatched exploit. Report privately to the repository maintainer with reproduction steps, affected version, and impact. No zero-vulnerability claim is made.

## Current audit evidence

- `pnpm audit` reports zero advisories after overriding `glob` and `minimatch` to patched releases and aligning the Babel syntax plugin with Babel 8.
- `pnpm peers check` reports no peer-dependency issues.
- `release/sbom.cdx.json` contains a CycloneDX 1.5 inventory of 447 resolved components.
- `release/licenses.json` maps every resolved component to its reported license.
- `release/SHA256SUMS.txt` covers the static build and Windows installer.
- `release/build-info.json` records version, commit, branch, and toolchain versions.

## Outstanding

- Independent security review.
- Fuzzing of the parser, unit parser, package validator, and diagram specifications.
- Explicit cancellation and wall-clock limits for expensive symbolic operations.
- A trusted signing identity and signed release artifacts. The current release artifacts are inventoried and hashed but not cryptographically signed because no maintainer key is available.
- Reproducible-build verification on a second toolchain.
