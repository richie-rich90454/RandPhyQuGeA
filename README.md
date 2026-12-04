# RandPhyQuGeA

RandPhyQuGeA is an open-source, static, offline-capable physics learning and exploration environment. The first complete curriculum is AP Physics 1: Algebra-Based.

The application combines a textbook, a procedural question generator, mathematical grading, examinations, interactive simulations, synthetic experiments, a local learning library, and content authoring. All core computation and persistence run in the browser. There is no application backend, account system, mandatory AI provider, or required CDN.

## Implemented in this build

- Eight AP Physics 1 units, 40 topics, 80 project-authored learning objectives, 73 equations, and 39 misconceptions.
- 24 textbook lessons covering every topic, with worked examples, diagrams, equations, misconceptions, and sources.
- 38 versioned question families covering every topic and all eight units, including numeric, symbolic, multiple-choice, multi-select, and multi-part free-response formats with rubric-only qualitative parts.
- Seeded, reproducible generation with provenance and structural validation.
- A typed expression engine with exact rational arithmetic, a safe parser, simplification, differentiation, integration, limits, linear and quadratic solving, linear systems, symbolic equivalence, LaTeX output, vectors, matrices, and numerical methods.
- Dimensional analysis, units, exact quantities, uncertainty propagation, and units-aware grading.
- AP Physics 1 examination blueprints: 42 multiple-choice questions in 85 minutes and 4 free-response questions in 95 minutes, equally weighted; plus mixed, unit, and custom practice papers.
- Seven simulation models with RK4 integration, parameter controls, observable state, and recorded plots.
- Six synthetic experimental investigations with instrument resolution, seeded Gaussian noise, regression, uncertainty, and outlier analysis.
- Local profiles, evidence-based mastery, recommendations, spaced review, saved questions, collections, notebooks, experiment records, and exam resume.
- Versioned content packages, draft validation, printable worksheets and answer keys, profile backup and restore.
- Installable PWA with offline asset caching, a first-party design system, KaTeX mathematics, and responsive layouts.
- Tauri 2 desktop shell sharing the same web application.

## Requirements

- Node.js 22.12 or newer (the SolidJS 2 runtime requirement).
- pnpm 12 or newer.
- Rust 1.77 or newer for the desktop shell.

## Development

```bash
pnpm install
pnpm dev
```

The web application runs at the Vite development URL. It works without any backend service.

## Verification

```bash
pnpm typecheck
pnpm test          # deterministic unit, scientific, generation, grading, storage, and curriculum tests
pnpm build         # static production build
pnpm test:e2e      # Playwright static-site, offline, and accessibility acceptance tests
```

Current verification status is recorded in [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md) and [docs/TESTING.md](docs/TESTING.md). Independent human scientific and educational review of every question family is still required before those families can be described as release-ready.

## Documentation

All project documentation is under [`docs/`](docs/). See the [documentation index](docs/README.md) or start with:

- [Architecture](docs/ARCHITECTURE.md)
- [Implementation status](docs/IMPLEMENTATION_STATUS.md)
- [Testing](docs/TESTING.md)
- [Known limitations](docs/KNOWN_LIMITATIONS.md)
- [Legal notices](docs/LEGAL.md)
- [Privacy](docs/PRIVACY.md)
- [Third-party notices](docs/THIRD_PARTY_NOTICES.md)

## Static deployment

`pnpm build` writes an ordinary static site to `dist/`. The build uses relative asset paths and hash-based routes, so it can be hosted at a domain root or a subdirectory on GitHub Pages, an ordinary static server, or any object-storage static host. No rewrite rules are required.

The web build precaches application assets and content with a generated service worker. After the first successful load, essential routes work offline.

## Desktop

```bash
pnpm tauri:dev
pnpm tauri:build
```

The desktop shell uses the same `dist/` application. The desktop build adds no separate scientific engine.

## Curriculum source

The eight-unit structure follows the College Board AP Physics 1: Algebra-Based Course and Exam Description effective Fall 2024. The current exam structure was re-verified against the College Board AP Students assessment page on 2026-12-04: Section I has 42 multiple-choice questions in 1 hour 25 minutes; Section II has 4 free-response questions in 1 hour 35 minutes; each section is 50% of the score. Learning-objective wording and identifiers in this repository are project-authored and mapped to topics; they are not official College Board objective identifiers.

This project is independent and is not affiliated with or endorsed by the College Board.

## Legal and trademarks

RandPhyQuGeA is an independent open-source educational project. It is not affiliated with, authorized by, sponsored by, endorsed by, or approved by the College Board or any educational institution. AP® and Advanced Placement® are registered trademarks of the College Board. References to AP Physics 1 identify the curriculum context only. No official AP examination questions or proprietary College Board content are reproduced.

Generated questions, solutions, lessons, diagrams, simulations, experiments, and assessments are project material and are provided for practice and study without a guarantee of accuracy, completeness, or fitness for any assessment. Practice percentages are not predicted AP scores. Virtual experiments do not satisfy hands-on laboratory requirements. Nothing in the application is legal, medical, financial, or professional academic advice.

Third-party software and fonts are distributed under their respective licenses; see [Third-party notices](docs/THIRD_PARTY_NOTICES.md), `release/licenses.json`, and `release/sbom.cdx.json`. The application is provided under the Apache License 2.0 on an “AS IS” basis, without warranties or conditions of any kind. See [LICENSE](LICENSE) and the full [legal notices](docs/LEGAL.md). This summary is not legal advice.

## Data and privacy

Profiles, attempts, saved work, notebooks, experiments, drafts, and examination attempts live in IndexedDB on the local device. Backups are explicit JSON exports. There is no telemetry, advertising, mandatory account, or remote synchronization.

## License

Apache License 2.0. See [LICENSE](LICENSE).
