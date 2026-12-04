# Requirements Register

This register records the stable requirement identifiers from the master specification and the current verified status. It is a compact operational record, not a replacement for the authoritative `RandPhyQuGeA_Master_Specification.md`.

Status values: Not started, In design, Implemented, Integrated, Automated tests passing, Scientifically verified (automated only), Independently reviewed, Release-ready.

## Product

| ID | Requirement | Status | Evidence |
|---|---|---|---|
| PR-001 | Preserve RandPhyQuGeA identity | Implemented | Name, license, remote preserved |
| PR-002 | Support multiple educational levels | In design | AP Physics 1 complete; later curricula not shipped |
| PR-003 | Prioritize AP Physics 1 | Implemented, automated tests passing | Curriculum, lessons, families, exams |
| PR-004 | Support independent scientific exploration | Implemented, automated tests passing | Simulations, experiments, search |
| PR-005 | Integrate textbook and practice | Implemented | Topic-linked lessons and practice |
| PR-006 | Integrate generation and solutions | Implemented, automated tests passing | 38 families with solution graphs |
| PR-007 | Integrate simulations and experiments | Implemented, automated tests passing | Seven simulations, six experiments |
| PR-008 | Support content authoring | Implemented, automated tests passing | Validated drafts and package tools |
| PR-009 | Support portable content | Implemented, automated tests passing | Versioned packages with integrity |
| PR-010 | Provide local profiles | Implemented, automated tests passing | IndexedDB profiles and backup |
| PR-011 | Provide a complete static website | Implemented, automated tests passing | Vite build, Playwright |
| PR-012 | Support offline operation | Implemented, automated tests passing | Workbox precache, offline reload |
| PR-013 | Support mobile browsers | Implemented, automated partial | Responsive layouts; device tests pending |
| PR-014 | Support desktop packaging | Implemented, compile verified | Tauri 2 `cargo check`; installers pending |
| PR-015 | No mandatory accounts | Implemented | No account system |
| PR-016 | No mandatory external services | Implemented | No backend or AI dependency |
| PR-017 | Remain open source | Implemented | Apache-2.0 |
| PR-018 | Support self-hosting | Implemented | Ordinary static build |

## Scientific and mathematical

| ID | Requirement | Status |
|---|---|---|
| SC-001 | Typed physical quantities | Implemented, automated tests passing |
| SC-002 | Dimensional analysis | Implemented, automated tests passing |
| SC-003 | Physical-model composition | Implemented in contracts and solver inputs |
| SC-004 | Explicit assumptions | Implemented in solvers and solutions |
| SC-005 | Physical constraints | Implemented, automated tests passing |
| SC-006 | Initial conditions | Implemented in simulations and models |
| SC-007 | Boundary conditions | Implemented where applicable |
| SC-008 | Conservation-law validation | Implemented, automated tests passing |
| SC-009 | Physical feasibility | Implemented, automated tests passing |
| SC-010 | Reproducible physical models | Implemented, automated tests passing |
| SC-011 | Independent model verification | Automated checks only; human review pending |
| SC-012 | Scientific provenance | Implemented in generated questions and datasets |
| MA-001 | Typed expression graph | Implemented, automated tests passing |
| MA-002 | Safe mathematical parsing | Implemented, automated tests passing |
| MA-003 | Numerical evaluation | Implemented, automated tests passing |
| MA-004 | Symbolic simplification | Implemented, automated tests passing |
| MA-005 | Equation solving | Implemented for linear, quadratic, linear systems |
| MA-006 | Algebraic equivalence | Implemented with explicit undetermined state |
| MA-007 | Unit-aware computation | Implemented, automated tests passing |
| MA-008 | Arbitrary precision where justified | Not integrated |
| MA-009 | Uncertainty propagation | Implemented for independent quantities |
| MA-010 | Numerical stability reporting | Implemented for solvers and integration events |
| MA-011 | Replaceable backends | Adapters not yet extracted beyond first-party engine |
| MA-012 | Independent mathematical verification | Automated tests only; human review pending |

## Generation, platform, quality

| ID | Requirement | Status |
|---|---|---|
| GE-001 to GE-005 | Versioned families, model-driven and constraint-based generation, seeded reproducibility | Implemented, automated tests passing |
| GE-006 | Diversity analysis | Structural diversity tests; no persistent similarity service |
| GE-007 | Difficulty dimensions | Implemented as calibrated family ranges |
| GE-008 to GE-010 | Solutions, verification, ambiguity checks | Implemented with structural and self-grading tests |
| GE-011 to GE-012 | Resource limits and cancellation | Bounded requests; symbolic cancellation pending |
| GE-013 | Curriculum alignment | Implemented and coverage-tested |
| GE-014 | Scientific review | Not started; required |
| PF-001 to PF-014 | Static deployment, no backend, offline math/generation/grading/simulations/storage/export, GitHub Pages compatibility, mobile, Tauri, fallbacks, local search | Implemented; cross-browser and device qualification pending |
| QA-001 to QA-009 | Unit, integration, E2E, property, metamorphic, differential, physical invariant, dimensional, reproducibility tests | Unit/integration/E2E/invariant/reproducibility present; property/metamorphic/differential coverage partial |
| QA-010 | Accessibility tests | axe automated; manual review pending |
| QA-011 | Performance tests | Not started |
| QA-012 | Cross-browser tests | Chromium only |
| QA-013 | Scientific peer review | Not started |
| QA-014 | Release verification | Not started |

## Status policy

Code existing is not release readiness. Requirements marked human-review or release-verification are blockers until evidence is recorded with reviewer identity and date.
