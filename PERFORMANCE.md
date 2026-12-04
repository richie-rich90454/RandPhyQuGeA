# Performance

## Current measurements

No formal device-level budgets have been established yet. The production build currently precaches about 4.3 MB of scripts, styles, fonts, icons, and HTML. The main JavaScript chunk exceeds Vite's default 500 kB warning threshold after minification. This is recorded rather than hidden.

Known costs:

- KaTeX and its fonts dominate static asset weight.
- Noto Sans ships multiple weights and unicode ranges; only used ranges are loaded by the browser.
- Dexie, uPlot, and the scientific engines are included in the main application bundle.
- A full 46-question examination generates quickly in Playwright Chromium but has not been benchmarked on low-memory mobile hardware.

## Implemented efficiency measures

- Deterministic generation with bounded batches (maximum 200).
- Exact rational arithmetic only where it is small; float evaluation for numerical work.
- Bounded parser input.
- Fixed-step RK4 with substep limits.
- Local search over an in-memory index rather than remote queries.
- Workbox precache for repeat visits.
- No continuous background computation when a simulation is paused.

## Required work

- Measure first contentful paint, time to interactive, and route transitions on desktop and low-memory mobile profiles.
- Benchmark generation for 200-question sweeps, symbolic equivalence, grading batches, simulation frame time, and search.
- Set regression budgets from measurements, not guesses.
- Evaluate route-level code splitting and manual chunk separation for KaTeX, uPlot, Dexie, and authoring.
- Profile memory use while running simulations and long practice sessions.
- Verify long-duration numerical drift and storage behavior under quota pressure.

## Principle

Optimization follows a baseline, a target workload, a measurement, a correctness check, and a regression threshold. No optimization is accepted solely because it appears modern.
