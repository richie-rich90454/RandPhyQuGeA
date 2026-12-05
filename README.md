# RandPhyQuGeA

**An offline, open-source physics learning environment.** RandPhyQuGeA (Random Physics Question Generator) combines a digital textbook, a procedural question generator, mathematical grading, examination practice, interactive simulations, and synthetic laboratory investigations in one static web application. The first complete curriculum is AP Physics 1: Algebra-Based; the scientific core and content model are designed to support additional curricula. No account, backend, telemetry, or mandatory AI service is required.

[![CI](https://github.com/richie-rich90454/RandPhyQuGeA/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/richie-rich90454/RandPhyQuGeA/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![PWA offline](https://img.shields.io/badge/PWA-offline--ready-5A7FA3)](docs/ARCHITECTURE.md)
[![Tauri 2](https://img.shields.io/badge/desktop-Tauri%202-24C8DB)](src-tauri)
[![Preview release](https://img.shields.io/github/v/release/richie-rich90454/RandPhyQuGeA?include_prereleases&label=preview)](https://github.com/richie-rich90454/RandPhyQuGeA/releases)

[**Live demo**](https://richie-rich90454.github.io/RandPhyQuGeA/) | [Documentation](docs/README.md) | [Releases](https://github.com/richie-rich90454/RandPhyQuGeA/releases) | [Report an issue](https://github.com/richie-rich90454/RandPhyQuGeA/issues)

![Projectile motion diagram with launch angle, initial velocity, maximum height, and range](docs/assets/social-preview.png)

## What the application contains

| Environment | What it provides |
|---|---|
| **Learn** | The complete first curriculum: 24 lessons across 8 units, with definitions, derivations, worked examples, diagrams, equations, and misconception notes |
| **Practice** | 38 seeded question families covering every topic in the current curriculum, with hints, worked solutions, units-aware grading, and reproducible seeds |
| **Examine** | AP Physics 1 blueprint practice: 42 multiple-choice questions in 85 minutes and 4 free-response questions in 95 minutes, equally weighted; plus mixed, unit, and custom papers |
| **Explore** | 7 interactive simulation models with RK4 integration and 6 synthetic experiments with instrument resolution, seeded noise, regression, uncertainty, and CSV export |
| **Library** | Local profiles, mastery evidence, recommendations, spaced review, saved questions, collections, notebooks, experiment records, and backup/restore |
| **Create** | Versioned content-package authoring, schema validation, integrity checking, import/export, and printable worksheets |

Additional capabilities:

- The first curriculum covers 8 units, 40 topics, 80 project-authored learning objectives, 73 equations, and 39 misconceptions mapped to the AP Physics 1 course framework.
- A typed expression engine with exact rationals, complex and interval arithmetic, arbitrary-precision evaluation, safe parsing, simplification, calculus, linear algebra, polynomial roots, and LaTeX output.
- An installable PWA with responsive layouts, keyboard navigation, reduced-motion support, high-contrast themes, and self-hosted KaTeX.
- A Tauri 2 desktop shell for Windows and Linux that shares the same web build.

## How generated problems work

Most physics practice is a fixed question bank. RandPhyQuGeA generates each problem from a physical model, records the seed, family, and parameters, and checks the answer against the same model. A fixed seed reproduces the same problem and solution. Numeric, symbolic, multi-select, and multi-part free-response questions use units, dimensional analysis, uncertainty, algebraic equivalence, and rubric-based review. Every generated question carries provenance, assumptions, a solution graph, misconceptions, and validation findings.

## Screenshots

| Learn and practice | Simulations and experiments |
|---|---|
| ![AP Physics 1 practice question with a numerical response, a progressive hint, and model context](docs/assets/practice.png) | ![Projectile motion simulation with a trajectory plot and parameter controls](docs/assets/simulation.png) |

| Home | Examination practice |
|---|---|
| ![RandPhyQuGeA home page with the course contents and study tools](docs/assets/home.png) | ![AP Physics 1 exam setup with multiple-choice and free-response sections](docs/assets/exam.png) |

Screenshots are from the production build. The interface uses the first-party design system described in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

## Quick start

### Use the hosted app

Open the [live demo](https://richie-rich90454.github.io/RandPhyQuGeA/). Install it from your browser menu to run it as an offline PWA.

### Run the web app locally

Requirements: Node.js 22.12 or newer and pnpm 12 or newer.

```bash
git clone https://github.com/richie-rich90454/RandPhyQuGeA.git
cd RandPhyQuGeA
pnpm install
pnpm dev
```

Build the static site with `pnpm build`; the output in `dist/` can be hosted at a domain root or subdirectory. No rewrite rules are required because routes are hash-based.

### Build the desktop app

Rust 1.77 or newer is also required.

```bash
pnpm tauri:dev
pnpm tauri:build
```

## Curriculum

The curriculum model separates universal physical concepts from the framework that presents them. A curriculum supplies objectives, depth, mathematical requirements, representations, prerequisites, exclusions, and assessment expectations; the underlying models, mathematics, and units remain shared.

The first complete curriculum is AP Physics 1: Algebra-Based, following the eight-unit structure of the College Board Course and Exam Description effective Fall 2024:

1. Kinematics
2. Force and Translational Dynamics
3. Work, Energy, and Power
4. Linear Momentum
5. Torque and Rotational Dynamics
6. Energy and Momentum of Rotating Systems
7. Oscillations
8. Fluids

Objective wording and identifiers are project-authored and mapped to topics. They are not official College Board objective identifiers. See [docs/AP_PHYSICS_1.md](docs/AP_PHYSICS_1.md) and [docs/CURRICULUM.md](docs/CURRICULUM.md).

### Planned curricula

The current release includes the AP Physics 1 curriculum. The planned sequence is:

1. AP Physics 2
2. AP Physics C: Mechanics
3. AP Physics C: Electricity and Magnetism
4. Middle-school physics
5. High-school honors physics
6. University introductory physics
7. Advanced classical mechanics
8. Advanced electromagnetism
9. Thermodynamics and statistical mechanics
10. Quantum mechanics
11. Relativity and gravitation
12. Advanced mathematical physics
13. Research-level physics

Each curriculum must reuse the scientific core, carry a versioned curriculum package, provide complete coverage evidence, and pass the same scientific, accessibility, platform, and review gates before it is advertised. See [docs/ROADMAP.md](docs/ROADMAP.md).

## Architecture

```text
SolidJS 2 + Vite 8 + strict TypeScript
        |
        +-- Typed mathematics, units, uncertainty
        +-- Physics models and solvers
        +-- Seeded question generation and validation
        +-- Grading, exams, simulations, experiments
        +-- Dexie / IndexedDB persistence
        |
        +-- Static PWA (Workbox)  ->  GitHub Pages
        +-- Tauri 2 shell         ->  Windows / Linux desktop
```

There is no application server. All computation and persistence run in the browser or the Tauri webview. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for module boundaries and decisions.

## Verification

```bash
pnpm typecheck
pnpm test          # unit, scientific, generation, grading, storage, and curriculum tests
pnpm build
pnpm test:e2e      # Playwright: static site, offline, mobile, accessibility, performance
pnpm audit
```

Current automated status: strict TypeScript pass, 217 Vitest tests pass, 133 Playwright project runs pass (18 Chromium-only accessibility entries skip by design on other browsers), zero dependency advisories, and a successful production build. A scientific audit independently recomputes every numeric and symbolic answer across all 38 question families.

Automated checks are not a substitute for human review. Independent scientific, educational, accessibility, and legal review is still outstanding, so no subsystem is claimed release-ready. See [docs/TESTING.md](docs/TESTING.md), [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md), and [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md).

## FAQ

### Is RandPhyQuGeA affiliated with the College Board?

No. RandPhyQuGeA is an independent open-source project. It is not affiliated with, authorized by, sponsored by, or endorsed by the College Board. AP and Advanced Placement are registered trademarks of the College Board. References to AP Physics 1 identify the curriculum context only. No official AP exam questions or proprietary College Board content are reproduced.

### Does it work offline?

Yes. The web build precaches application assets and content with a service worker. After the first successful load, essential routes work without a network. Progress is stored locally in IndexedDB.

### Are these real AP exam questions?

No. Questions are generated from physical models and project-authored content. Practice scores are not predicted AP scores. The examination environment is independent practice, not the official College Board delivery platform.

### Do I need an account, API key, or internet connection?

No account or API key is required. All core features run locally. A network connection is only needed for the initial download, updates, or optional links to external resources.

### Does it run on phones and tablets?

The PWA is responsive and installable on modern Android and iOS browsers. Emulated mobile Chrome and Safari workflows pass automated tests; physical-device acceptance and manual screen-reader review are still pending.

### Can I use it in a classroom?

The Apache 2.0 license permits reuse and adaptation. The project provides no warranty and is not a substitute for laboratory work, instruction, or professional academic advice. Review [docs/LEGAL.md](docs/LEGAL.md) before distribution.

## Documentation

All project documentation lives in [`docs/`](docs/). Start with the [documentation index](docs/README.md).

- [Architecture](docs/ARCHITECTURE.md)
- [Implementation status](docs/IMPLEMENTATION_STATUS.md)
- [Roadmap](docs/ROADMAP.md)
- [Testing](docs/TESTING.md)
- [Curriculum architecture](docs/CURRICULUM.md)
- [AP Physics 1 coverage](docs/AP_PHYSICS_1.md)
- [Physics engine](docs/PHYSICS_ENGINE.md)
- [Question generation](docs/GENERATION.md)
- [Simulations](docs/SIMULATION.md) and [experiments](docs/EXPERIMENTS.md)
- [Security](docs/SECURITY.md), [privacy](docs/PRIVACY.md), and [legal notices](docs/LEGAL.md)
- [Packaging report](docs/packaging-report.md) and [known limitations](docs/KNOWN_LIMITATIONS.md)

## Contributing

Issues and pull requests are welcome. Read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) and [docs/CODE_OF_CONDUCT.md](docs/CODE_OF_CONDUCT.md) before contributing. Scientific corrections should include a reproducible seed, the expected model behavior, and a derivation or source.

## License and disclaimers

RandPhyQuGeA is released under the [Apache License 2.0](LICENSE). Third-party software and fonts remain under their respective licenses; see [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md) and `release/sbom.cdx.json`.

The application is provided on an "AS IS" basis, without warranties or conditions of any kind. Nothing in the application or repository is legal, medical, financial, or professional academic advice. Generated content may contain errors. Virtual experiments do not satisfy hands-on laboratory requirements. This project is independent and is not endorsed by the College Board or any educational institution. See the full [legal notices](docs/LEGAL.md).
