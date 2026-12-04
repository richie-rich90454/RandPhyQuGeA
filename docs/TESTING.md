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
- Vitest: 18 files, 163 tests passing.
- Playwright: 34 project runs passing across Chromium, Firefox, WebKit, mobile Chrome, and mobile Safari.
- Production build: pass, with a generated Workbox service worker.
- Tauri 2 Rust shell: `cargo check` pass, release binary launches, Windows NSIS installer built.

## Test areas

| Area | Coverage |
|---|---|
| Mathematics | Exact rationals, parser safety, simplification, identities, calculus, limits, solving, linear algebra, regression |
| Units | Dimensions, compound units, derived units, uncertainty records, invalid units |
| Physics | Kinematics, projectiles, friction bounds, collisions, rotation, oscillation, fluids |
| Curriculum | Units, topics, objectives, lesson mappings, family mappings, simulation references |
| Generation | 38 families, all topics/units, determinism, 200-question sweeps, self-grading, FRQ parts |
| Grading | Numeric units, dimensional errors, symbolic equivalence, MCQ, multi-select, rubric parts |
| Assessment | Blueprint structure, seeded exams, timers, flags, navigation, section scoring |
| Storage | Backup validation, schema migration, tamper rejection |
| Learning | Mastery evidence, single-answer cap, recency, hints, recommendations, review schedule |
| Authoring | Question/lesson/package validation, math/unit syntax, invalid draft rejection |
| Browser | Home, curriculum, math rendering, practice, grading, simulation, experiment analysis, package round trip, practice resume, fixed-seed reproduction, exam generation and scoring, full disconnected workflow, offline reload, axe A/AA, performance budgets |

## What is not yet tested

- Firefox, WebKit, iOS Safari, Android Chrome.
- Real-device touch, screen-reader, keyboard-only, high-contrast, and reduced-motion workflows.
- IndexedDB quota exhaustion and interruption on real browsers.
- Tauri installer builds and platform file dialogs.
- Low-memory mobile performance and long-duration numerical drift beyond unit-test horizons.

## Scientific verification policy

Automated tests establish invariants and regression behavior; they do not replace peer review. Each question family includes model assumptions, parameter checks, a solution verification statement, and provenance. Independent human review is required before a family is classified release-ready.
`tests/browser/accessibility-comprehensive.spec.ts` adds 9 broad accessibility checks and `tests/browser/offline.spec.ts` exercises disconnected essential workflows; `tests/browser/performance.spec.ts` enforces normal and throttled budgets.
