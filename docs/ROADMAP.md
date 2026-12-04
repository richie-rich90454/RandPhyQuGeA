# Roadmap

## Product scope

RandPhyQuGeA is a physics learning and exploration environment, not a single-course product. Curricula are versioned packages over one shared scientific core of models, mathematics, units, generation, grading, simulations, and experiments.

The current release includes the complete AP Physics 1 curriculum. Later curricula follow the sequence below and must not be advertised until their models, content, assessment, and review gates are complete.

## Current foundation

- Clean-slate reconstruction and static application baseline.
- Scientific domain, mathematics, units, physics solvers, generation, solutions, and grading.
- AP Physics 1 curriculum, textbook, question families, practice, and examinations.
- Simulations, experiments, diagrams, storage, learning analytics, authoring, and export.
- PWA/offline operation, Tauri shell, automated tests, and accessibility checks.

## Release qualification

1. Independent scientific, mathematical, and educational review of every model, family, lesson, rubric, and curriculum mapping.
2. Cross-browser and real-device testing.
3. Runtime lesson-package installation.
4. Manual assistive-technology review.
5. Tauri installers and platform smoke tests.
6. Performance measurement and budgets.
7. SBOM, dependency/license report, signed builds, and release reports.

## Curriculum sequence

| Order | Curriculum | Status |
|---|---|---|
| 1 | AP Physics 1: Algebra-Based | Included in the current release |
| 2 | AP Physics 2: Algebra-Based | Planned |
| 3 | AP Physics C: Mechanics | Planned |
| 4 | AP Physics C: Electricity and Magnetism | Planned |
| 5 | Middle-school physics | Planned |
| 6 | High-school honors physics | Planned |
| 7 | University introductory physics | Planned |
| 8 | Advanced classical mechanics | Planned |
| 9 | Advanced electromagnetism | Planned |
| 10 | Thermodynamics and statistical mechanics | Planned |
| 11 | Quantum mechanics | Planned |
| 12 | Relativity and gravitation | Planned |
| 13 | Advanced mathematical physics | Planned |
| 14 | Research-level physics | Planned |

Additional frameworks, including IB, A-level, and institution-specific curricula, are supported by the curriculum-package model. Each expansion must reuse the scientific core, add a versioned curriculum package, provide complete coverage evidence, and pass the same scientific, accessibility, platform, and review gates.

## Engineering phases

1. **Scientific domain.** Physical systems, objects, interactions, quantities, units, constraints, coordinate systems, laws, initial conditions, assumptions, and compositional models.
2. **Mathematics.** Expression graph, parser, evaluator, simplifier, symbolic adapters, numerical operations, units, dimensional analysis, and regression suite.
3. **Generation.** Question-family schemas, model-driven generation, parameter selection, constraint solving, reasoning structures, solutions, verification, reproducibility, and diversity.
4. **Curriculum content.** Knowledge graph, official curriculum package, topic coverage, objectives, essential knowledge, lessons, equations, misconceptions, prerequisites, question-family mapping, and experimental mapping.
5. **Learn and practice.** Textbook, practice, mathematical editors, grading, hints, solutions, progress, mastery, and recommendations.
6. **Examination.** Blueprints, multiple-choice, applicable free-response categories, timers, navigation, scoring, rubrics, printable materials, and reports.
7. **Explore.** Diagrams, graphs, mechanics simulations, rotational simulations, oscillations, fluids, experimental datasets, uncertainty, and laboratory notebooks.
8. **Create.** Visual and structured editors, model editor, question-family editor, curriculum editor, validation, preview, package import/export, and documentation generation.
9. **Offline and platforms.** PWA, service worker, local storage, offline content, local search, mobile workflows, static deployment verification, and Tauri packaging.
10. **Release qualification.** Scientific, mathematical, curriculum, accessibility, security, performance, and cross-browser audits, documentation, SBOM, signed releases, and release verification.

## Status rule

A feature is complete only when its implementation, integration, tests, documentation, and review evidence all exist. A page, route, or control that only appears to work does not satisfy a phase.
