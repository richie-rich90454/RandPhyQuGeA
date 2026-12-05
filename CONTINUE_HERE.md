# Continue Here

## State

The repository typechecks, passes 217 Vitest tests, and runs 151 Playwright project entries: 133 pass across Chromium, Firefox, WebKit, emulated mobile Chrome, and emulated mobile Safari, while the 18 non-Chromium comprehensive accessibility entries skip by design. The static build, offline acceptance workflow, SBOM, license inventory, audit, checksums, Windows release binary, Windows NSIS and MSI installers, and a Linux `.deb` built under WSL exist. Linux AppImage and macOS packages are not produced.

The interface now uses the scientific editorial system: a pure-white light surface, an independent graphite dark mode, Noto Sans, a restrained vermilion accent, theme-aware plots, and a course-index home page. RandPhyQuGeA is presented as a physics learning and exploration platform; AP Physics 1 is the first complete curriculum, not the product boundary. The curriculum sequence and engineering phases are recorded in `docs/ROADMAP.md`.

`main` is pinned to the baseline merge commit `de2e9bb`; the completed audit, interaction fixes, refreshed screenshots, and social preview live on `complete-rewrite-and-rethink` and enter main through pull request #12, not direct pushes. GitHub Pages is enabled from the `Deploy static site` workflow, and the live site is https://richie-rich90454.github.io/RandPhyQuGeA/. The repository description, homepage, 20 discovery topics, keyword-focused README, screenshots, social preview asset, Open Graph and Twitter metadata, schema.org data, robots file, sitemap, and `v0.1.0` unsigned preview release are published. The only repository-level item that still requires the GitHub web interface is uploading `docs/assets/social-preview.png` as the custom social preview.

All project documentation now lives under `docs/`. Root documentation is limited to `README.md`, `CONTINUE_HERE.md`, `AGENTS.md`, and the local untracked master specification; `NOTICE` and `LICENSE` are legal files.

## External release gates

All software-verifiable implementation work in this repository is complete. The gates below require people, credentials, accounts, physical hardware, or qualified counsel; they cannot be completed by the coding agent without fabricating evidence. No subsystem is release-ready until they are satisfied.

1. Conduct independent human scientific and educational review of the 38 question families, solvers, lessons, rubrics, and curriculum mappings. Record evidence under `docs/review/`.
2. Prepare the next curriculum package, AP Physics 2, only after the AP Physics 1 review record exists. It must reuse the scientific core, declare its objectives and boundaries, provide complete coverage evidence, and pass the same tests and review gates described in `docs/ROADMAP.md`.
3. Perform real-device acceptance on physical Android and iOS hardware and manual assistive-technology review.
4. Obtain a trusted maintainer signing identity and sign the release checksums/artifacts. The current SBOM, licenses, audit, checksums, and build metadata are generated but not cryptographically signed.
5. Build and smoke-test macOS packages; smoke-test both Windows installers on a clean machine and the Linux `.deb` on physical hardware. The AppImage build is blocked by GitHub network access, and macOS requires an Apple toolchain and signing identity.
6. Submit the live site and sitemap to Google Search Console and Bing Webmaster Tools, and upload `docs/assets/social-preview.png` as the custom GitHub social preview. Both actions require maintainer accounts.
7. Ask qualified counsel to review `docs/LEGAL.md`, `docs/THIRD_PARTY_NOTICES.md`, the trademark language, and the distribution model. The project does not claim legal review.

## Key documentation

- `docs/IMPLEMENTATION_STATUS.md`
- `docs/REMAINING_WORK.md`
- `docs/ROADMAP.md`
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
