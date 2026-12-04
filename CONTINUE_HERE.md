# Continue Here

## State

The repository builds, typechecks, and passes 147 Vitest tests plus 34 Playwright project runs (10 test cases across Chromium, Firefox, WebKit, mobile Chrome, and mobile Safari). The static production build and offline reload work. the desktop release binary compiles and launches, but installers have not been built.

## Exact next tasks

1. Conduct independent human review of the 38 question families and physics solvers. Record reviewer, date, family/version, findings, and disposition under `docs/review/`.
2. Run Playwright projects for Firefox and WebKit; fix any layout, storage, or parser differences. Add mobile emulation for Android Chrome and iOS Safari.
3. Build Tauri installers for the available platform and smoke-test file dialogs, offline startup, and persistence.
4. Implement runtime lesson installation for imported content packages: add a lesson store, validate imported lessons, merge them into Learn lookup, and display provenance.
5. Perform manual accessibility review: screen reader, keyboard-only, reduced motion, high contrast, and mathematical reading.
6. Add performance measurements on a low-memory mobile profile for startup, generation batches, symbolic operations, simulation frame time, and storage.
7. Produce release artifacts: SBOM, dependency and license report, signed builds, scientific validation summary, mathematical validation summary, curriculum coverage report, security report.
8. Add cross-browser CI and a GitHub Pages deploy job once repository settings are confirmed.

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
