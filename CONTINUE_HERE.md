# Continue Here

## State

The repository builds, typechecks, and passes 149 Vitest tests plus 43 Playwright project runs (15 test cases across Chromium, Firefox, WebKit, mobile Chrome, and mobile Safari). The static production build and offline reload work. The desktop release binary compiles and launches, but installers have not been built.

## Exact next tasks

1. Conduct independent human review of the 38 question families and physics solvers. Record reviewer, date, family/version, findings, and disposition under `docs/review/`.
2. Add provenance labels and an uninstall action for installed imported lessons.
3. Build Tauri installers for the available platform and smoke-test installed startup and persistence.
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
