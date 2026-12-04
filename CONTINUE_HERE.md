# Continue Here

## State

The repository builds, typechecks, and passes 163 Vitest tests plus 49 Playwright project runs (17 test cases across Chromium, Firefox, WebKit, mobile Chrome, and mobile Safari). The static production build and offline reload work. The desktop release binary compiles and launches, and the Windows NSIS installer is built; other platform installers remain.

## Exact next tasks

1. Conduct independent human review of the 38 question families and physics solvers. Record reviewer, date, family/version, findings, and disposition under `docs/review/`.
2. Add provenance labels and an uninstall action for installed imported lessons.
3. Smoke-test the built Windows NSIS installer, then build macOS and Linux packages where infrastructure permits.
4. Perform manual accessibility review: screen reader, keyboard-only, reduced motion, high contrast, and mathematical reading.
5. Add performance measurements on a low-memory mobile profile for startup, generation batches, symbolic operations, simulation frame time, and storage.
6. Produce release artifacts: SBOM, dependency and license report, signed builds, scientific validation summary, mathematical validation summary, curriculum coverage report, security report.
7. Verify the GitHub Pages deploy workflow in repository settings.

## Commands to resume

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
cargo check --manifest-path src-tauri/Cargo.toml
```

## Constraints

- Do not rewrite Git history or force-push.
- Keep commits at five files or fewer.
- Do not claim human review, release readiness, or platform support that has not been performed.
- Do not remove the static-site or offline requirements.
- Scientific correctness takes precedence over feature count.
