# Testing

## Commands

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

`pnpm test` excludes `tests/browser/**`; Playwright owns those tests and runs against the production `dist/` build through `vite preview`.

## Current results

- TypeScript 6.0.3 strict typecheck: pass.
- Vitest: 27 files, 217 tests passing.
- Playwright: 133 project runs passing across Chromium, Firefox, WebKit, mobile Chrome, and mobile Safari, including timed and untimed custom examinations, backup restore, package collection round trips, annotated saved questions, editable notebooks, collection worksheets, authoring publication, storage integrity, practice flags, and all seven simulation models; 18 comprehensive accessibility entries skip on non-Chromium browsers by design across 151 scheduled entries.
- Coverage: 74.77% statements, 63.75% branches, 77.69% functions, and 80.87% lines across the modules imported by Vitest; Playwright verifies the browser actions separately.
- Production build: pass, with a generated Workbox service worker.
- Tauri 2 Rust shell: `cargo check` pass, Windows release binary and NSIS/MSI installers built, Linux `.deb` built under WSL; see `docs/packaging-report.md`.

## Test areas

| Area | Coverage |
|---|---|
| Mathematics | Exact rationals, complex and interval arithmetic, arbitrary-precision evaluation, polynomial roots, parser safety under fuzzing, simplification, identities, calculus, limits, solving, linear algebra, regression |
| Units | Dimensions, compound units, derived units, uncertainty records, invalid units |
| Physics | Kinematics, projectiles, friction bounds, collisions, rotation, oscillation, fluids |
| Curriculum | Units, topics, objectives, lesson mappings, family mappings, simulation references |
| Generation | 38 families, all topics/units, determinism, 200-question sweeps, independent recomputation of every family and variant, rubric totals, self-grading, FRQ parts including rubric-only qualitative review |
| Grading | Numeric units, dimensional errors, symbolic equivalence, MCQ, multi-select, rubric parts |
| Assessment | Blueprint structure, seeded exams, timers, flags, navigation, section scoring |
| Storage | Backup validation, schema migration, tamper rejection |
| Learning | Mastery evidence, single-answer cap, recency, hints, recommendations, review schedule |
| Authoring | Question/lesson/package validation, math/unit syntax, invalid draft rejection |
| Browser | Home, curriculum, math rendering, practice, grading, simulation, experiment analysis, package round trip, practice resume, fixed-seed reproduction, exam generation and scoring, full disconnected workflow, offline reload, all answer formats, free-response persistence, every simulation model, axe A/AA, performance budgets |

## What is not yet tested

- Physical iOS Safari and Android Chrome devices.
- Real-device touch, screen-reader, keyboard-only, high-contrast, and reduced-motion workflows.
- IndexedDB quota exhaustion and interruption on real browsers.
- Installer smoke tests on clean machines and platform file dialogs.
- Low-memory mobile performance and long-duration numerical drift beyond unit-test horizons.

## Scientific verification policy

Automated tests establish invariants and regression behavior; they do not replace peer review. Each question family includes model assumptions, parameter checks, a solution verification statement, and provenance. Independent human review is required before a family is classified release-ready.
`tests/browser/accessibility-comprehensive.spec.ts` adds 9 broad accessibility checks and `tests/browser/offline.spec.ts` exercises disconnected essential workflows; `tests/browser/performance.spec.ts` enforces normal and throttled budgets.
