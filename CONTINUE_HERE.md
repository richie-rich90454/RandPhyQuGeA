# Continue Here

## State

The repository typechecks, passes 163 Vitest tests, and passes 55 Playwright project runs across Chromium, Firefox, WebKit, emulated mobile Chrome, and emulated mobile Safari. The static build, offline acceptance workflow, SBOM, license inventory, audit, checksums, Windows release binary, and Windows NSIS installer exist.

All project documentation now lives under `docs/`. The repository root retains only `README.md`, `CONTINUE_HERE.md`, `AGENTS.md`, the local untracked master specification, and `LICENSE`.

## Exact next tasks

1. Conduct independent human scientific and educational review of the 38 question families, solvers, lessons, rubrics, and curriculum mappings. Record evidence under `docs/review/`.
2. Perform real-device acceptance on physical Android and iOS hardware and manual assistive-technology review.
3. Obtain a trusted maintainer signing identity and sign the release checksums/artifacts. The current SBOM, licenses, audit, checksums, and build metadata are generated but not cryptographically signed.
4. Build and smoke-test macOS and Linux packages; smoke-test the Windows NSIS installer. The Windows MSI bundler previously failed while downloading WiX.
5. Verify the GitHub Pages deployment workflow in repository settings.
6. Ask qualified counsel to review `docs/LEGAL.md`, `docs/THIRD_PARTY_NOTICES.md`, the trademark language, and the distribution model. The project does not claim legal review.

## Key documentation

- `docs/IMPLEMENTATION_STATUS.md`
- `docs/REMAINING_WORK.md`
- `docs/TESTING.md`
- `docs/LEGAL.md`
- `docs/THIRD_PARTY_NOTICES.md`
- `docs/review/`
- `docs/decisions/`

## Commands to resume

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
pnpm audit
pnpm release:artifacts
cargo check --manifest-path src-tauri/Cargo.toml
```

## Constraints

- Do not rewrite Git history or force-push.
- Keep commits at five files or fewer.
- Do not create new root documentation; use `docs/`.
- Do not claim human review, legal review, release readiness, or platform support that has not been recorded.
- Keep the static-site, offline, local-first requirements intact.
- Scientific correctness takes precedence over feature count.
