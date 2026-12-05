# Changelog

All notable changes to this project are recorded here. The project follows Conventional Commits.

## Unreleased

### Added

- Custom examinations with selectable scope, multiple-choice and free-response counts, per-section durations, and an untimed mode that disables countdown and automatic submission.
- A home study record with attempts, due reviews, saved questions, collections, and explainable recommendations.
- Authoring publication that turns validated question, lesson, and collection drafts into library records, plus in-place draft updates.
- Package import now installs collections as well as questions and lessons, and imported content refreshes the offline search index.
- Saved-question annotations, editable notebook entries, collection worksheets and answer keys, storage integrity checks, and all-profile backup export.
- Practice question flags, repeat-configuration sessions, and misconception summaries linked to topic practice.
- Concept and misconception entries in global search, concept cross-links on lessons, and recorded-state CSV export for simulations.
- Saved examination questions and readable answer summaries in examination review.

### Changed

- Rebuilt the interface as a scientific editorial system with a pure-white light surface, independent graphite dark mode, vermilion accent, tighter radii, and theme-aware scientific plots.
- Replaced the promotional homepage with a course index, a worked projectile figure, and compact study-tool panels.
- Framed RandPhyQuGeA as a physics platform and AP Physics 1 as its first complete curriculum across the application, repository metadata, and documentation.
- Removed the warm-paper theme; stored paper preferences now resolve to light.
- Removed repeated status copy from the library, unit, examination, and simulation pages.
- Added a full curriculum sequence and engineering-phase roadmap.

### Fixed

- Module-level icon elements were reused across the rail and page content, leaving later icons empty; icon components now create their own elements.
- Plot backgrounds and worksheet notation now follow the shared palette and sentence-case conventions.
- The examination countdown no longer doubles its interval each second; it now tracks elapsed wall-clock time, expires once, and submits expired attempts from any route.
- Fixed stale settings persistence, simulation parameter leakage between models, slider replacement during drags, printable-document pop-up handling, and library links that bypassed the hash router.
- Fixed grading so multi-select requires the exact set, units are required by default, omitted free-response parts cannot earn full credit, calculator-only unit examinations generate correctly, and backup/restore keeps examination and review data.
- Fixed command-palette and dialog interaction edge cases, the calculator's open-parenthesis key, print layout chrome, and search links to library sections.

## 0.1.0 — 2026-12-04

### Added

- Clean-slate reconstruction of the application on SolidJS 2, Vite 8, strict TypeScript 6.0.3, and pnpm.
- Static-first hash-routed application with six environments: Learn, Practice, Examine, Explore, Library, Create.
- First-party Scientific Editorial Minimalism design system with light, dark, warm-paper, and high-contrast palettes; Noto Sans and self-hosted KaTeX.
- Typed mathematical expression engine: exact rationals, safe infix/LaTeX parser, simplification, differentiation, integration, limits, linear/quadratic solving, linear systems, symbolic equivalence, LaTeX serialization, vectors, matrices, numerical integration, root finding, RK4, regression, and uncertainty propagation.
- Units and dimensions with SI and common units, prefixes, affine temperature conversion, quantity arithmetic, and uncertainty.
- AP Physics 1 curriculum register: 8 units, 40 topics, 80 project-authored objectives, 73 equations, 39 misconceptions.
- 24 textbook lessons with complete topic and objective coverage.
- 38 seeded question families covering all topics: numeric, symbolic, multiple choice, multi-select, and multi-part free response with rubric-only qualitative parts.
- Physics solvers for kinematics, dynamics, energy, momentum, rotation, oscillations, and fluids with validation findings and explicit assumptions.
- Units-aware, symbolic, choice, multi-select, and rubric grading with honest undetermined outcomes.
- Practice sessions with hints, worked solutions, persistent attempts, resume, saved questions, and printable worksheets.
- AP Physics 1 examination blueprints: 42 multiple-choice questions in 85 minutes and 4 free-response questions in 95 minutes, equally weighted; mixed, unit, and custom papers; timer, flags, navigation, reference sheet, calculator, resume, scoring, review, and printable answer keys.
- Seven simulations with RK4 integration, parameter controls, observables, state plots, and event handling.
- Six synthetic experiments with documented noise, instrument resolution, regression, uncertainty, outliers, CSV export, and notebook records.
- Accessible SVG diagrams for free-body, incline, projectile, spring, pendulum, motion-graph, collision, and fluid contexts.
- Local profiles, evidence-based mastery, explainable recommendations, spaced review, collections, notebooks, experiment records, and drafts.
- Versioned content packages with schema validation, SHA-256 integrity (FNV-1a fallback), export, and validated import.
- Dexie/IndexedDB persistence with schema migration, integrity reporting, backup, and atomic restore.
- PWA manifest, icons, Workbox precache, and verified offline reload.
- Tauri 2 desktop shell sharing the web build; `cargo check` passing; Windows NSIS/MSI installers and a Linux `.deb` built, unsigned.
- 192 Vitest tests, 64 passing Playwright project runs plus 18 chromium-only accessibility skips across Chromium, Firefox, WebKit, and emulated mobile Chrome and Safari, and axe serious/critical checks on primary pages.

### Security

- Removed arbitrary evaluation paths; parser and evaluator are closed.
- Added CSP, KaTeX trust restrictions, package validation, and escaped print/export HTML.

### Known limitations

See `KNOWN_LIMITATIONS.md`. Independent human scientific and educational review is outstanding; no subsystem is release-ready.
