# Progress

Updated 2026-12-05.

## Completed

- Clean-slate reset through 116 bounded deletion commits, preserving Git history, license, repository identity, and the master specification. See `RESET_LOG.md`.
- New strict TypeScript, SolidJS 2, Vite 8, static-first baseline with pnpm and pinned lockfile.
- First-party design system, responsive shell, six environments, command palette, hash routing, and KaTeX rendering.
- Exact rational mathematics, typed expression AST, safe parser, simplification, differentiation, integration, limits, solving, equivalence, LaTeX, vectors, matrices, numerics.
- Units, dimensions, quantities, uncertainty, and units-aware arithmetic.
- AP Physics 1 curriculum: 8 units, 40 topics, 80 objectives, 73 equations, 39 misconceptions.
- 24 textbook lessons with complete topic and objective coverage.
- 38 question families covering every topic, all eight units, five answer formats including multi-part free response with rubric-only qualitative parts.
- Physics solvers for mechanics, rotation, oscillations, and fluids with assumptions and validation.
- Grading for numeric units, symbolic equivalence, choices, multi-select, and rubric parts.
- Practice workflow with hints, worked solutions, local attempt persistence, session restore, and saved questions.
- Full examination workflow with 42 MCQ / 85 min and 4 FRQ / 95 min, reference sheet, calculator, flags, timer, resume, scoring, and printable papers.
- Seven simulations and six synthetic experiments with graphs, uncertainty, regression, and export.
- Local profiles, mastery, recommendations, spaced review, collections, notebooks, experiments, drafts, backup, and restore.
- Content package validation, integrity checking, export, and import.
- PWA icons, Workbox precache, offline reload, Tauri 2 release binary, Windows NSIS/MSI installers, and a Linux `.deb` built from the shared web build.
- 198 Vitest tests and 121 Playwright project runs passing, with 18 chromium-only accessibility skips (139 scheduled entries across Chromium, Firefox, WebKit, mobile Chrome, and mobile Safari); axe serious/critical checks clean on primary pages, including dark and high-contrast modes.

## Current phase

Release qualification preparation. Core functionality and integration are complete enough for review; independent scientific/educational review and platform qualification are not.

## Not complete

- Human scientific review of models, families, lessons, and curriculum mappings.
- Real physical-device and assistive-technology acceptance; emulated cross-browser and mobile checks pass.
- macOS packages and installed-app smoke tests on clean machines; Windows NSIS/MSI and Linux `.deb` installers are built but unsigned.
- Signed release artifacts and human scientific/security review; performance budgets, SBOM, license inventory, dependency audit, and checksums are produced.
