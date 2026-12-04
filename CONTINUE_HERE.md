# Continue Here

## State

The repository typechecks, passes 192 Vitest tests, and runs 82 Playwright project entries: 64 pass across Chromium, Firefox, WebKit, emulated mobile Chrome, and emulated mobile Safari, while the 18 non-Chromium comprehensive accessibility entries skip by design. The static build, offline acceptance workflow, SBOM, license inventory, audit, checksums, Windows release binary, Windows NSIS and MSI installers, and a Linux `.deb` built under WSL exist. Linux AppImage and macOS packages are not produced.

All project documentation now lives under `docs/`. Root documentation is limited to `README.md`, `CONTINUE_HERE.md`, `AGENTS.md`, and the local untracked master specification; `NOTICE` and `LICENSE` are legal files.

## Exact next tasks

1. Conduct independent human scientific and educational review of the 38 question families, solvers, lessons, rubrics, and curriculum mappings. Record evidence under `docs/review/`.
2. Perform real-device acceptance on physical Android and iOS hardware and manual assistive-technology review.
3. Obtain a trusted maintainer signing identity and sign the release checksums/artifacts. The current SBOM, licenses, audit, checksums, and build metadata are generated but not cryptographically signed.
4. Build and smoke-test macOS packages; smoke-test both Windows installers on a clean machine and the Linux `.deb` on physical hardware. The AppImage build is blocked by GitHub network access, and macOS requires an Apple toolchain and signing identity.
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
