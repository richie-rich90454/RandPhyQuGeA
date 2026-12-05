# Remaining Work

## Release blockers

- [ ] Independent human scientific and mathematical review of every physics solver and question family.
- [ ] Independent educational review of curriculum mappings, objectives, lessons, rubrics, and misconception targets.
- [ ] Real-device acceptance: physical Android and iOS hardware, touch, and installed-PWA behavior. Emulated Chromium/Firefox/WebKit and mobile viewports pass.
- [ ] Mobile-device testing: touch controls, mathematical input, simulations, storage, offline.
- [ ] Manual assistive-technology review: screen reader, keyboard-only, reduced motion, high contrast.
- [ ] Tauri installers for macOS and Linux AppImage; Windows NSIS/MSI and Linux `.deb` are built, unsigned, and not smoke-tested on clean machines.
- [ ] Performance budgets measured on representative low-memory devices.
- [ ] Signed builds and independent release verification; SBOM, license inventory, audit, checksums, and build metadata are generated.
- [ ] Scientific validation report, mathematical validation report, and curriculum coverage report approved by humans.

## Functional expansion

- [ ] Visual graph and diagram construction tools for free response.
- [ ] General visualization tooling beyond the current simulation canvases and SVG diagrams.
- [ ] More advanced symbolic integration and high-degree polynomial solving.
- [x] Complex-number arithmetic and typed complex quantities. Expression-parser support for complex literals remains open.
- [x] Arbitrary-precision decimal evaluation, interval arithmetic, and polynomial root finding, with focused tests.
- [ ] Optional package signing and community package repository guidance.
- [ ] Optional cross-device synchronization through user-chosen file or external integration. No synchronization server may become a dependency.

## Quality

- [x] Cover backup restore, package collection round trips, authoring publication, collections, annotations, notebook editing, integrity checks, and resume after reload in browser tests.
- [x] Property-based fuzz tests for the parser, unit parser, package validator, and question validator.
- [ ] Add screenshot and visual regression tests at desktop, tablet, and phone widths.
- [ ] Measure and document generation, grading, simulation, and search performance.
- [ ] Review every reference sheet entry and constant against the current CED.

## Out of scope for the AP Physics 1 release

- [ ] Achieve a calibrated AP score prediction. The product intentionally reports evidence, not predicted scores.
- [ ] Satisfy hands-on laboratory requirements virtually. Virtual experiments are labeled as simulations.
- [ ] Claim official College Board objective identifiers or verbatim alignment. Objective wording is project-authored.
