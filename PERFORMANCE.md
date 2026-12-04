# Performance

## Measured build

- Main JavaScript bundle: approximately 1.34 MB minified, 383 kB gzip.
- CSS: approximately 67 kB, 15 kB gzip.
- Precached application assets: approximately 4.3 MB, including self-hosted fonts and KaTeX.
- No remote runtime requests.

## Automated budgets

`tests/browser/performance.spec.ts` enforces budgets in headless Chromium against the production build:

| Workflow | Normal budget | 4× CPU-throttled budget |
|---|---:|---:|
| DOMContentLoaded | 3000 ms | 8000 ms |
| Local search after input | 1500 ms | — |
| Generate 10-question practice set | 3000 ms | 6000 ms |
| Generate and open full examination | 5000 ms | 10000 ms |

The 4× CPU throttle is a degraded-device proxy, not a physical low-memory phone measurement. Both budget sets pass.

## Implemented efficiency measures

- Deterministic generation with bounded batches (maximum 200).
- Exact rational arithmetic only where it is small; float evaluation for numerical work.
- Bounded parser input and guarded domain failures.
- Fixed-step RK4 with substep limits.
- Local in-memory search over installed content.
- Workbox precache for repeat visits.
- No continuous background computation when a simulation is paused.
- Lazy rendering of solution content and bounded history arrays in simulations.

## Known cost

The main bundle exceeds Vite's 500 kB advisory. Route-level code splitting and separate vendor chunks for KaTeX, uPlot, Dexie, and authoring remain possible. The current measured budgets pass; optimization must preserve correctness and be justified by further measurement.

## Required work

- Measure on physical low-memory Android and iOS hardware.
- Benchmark 200-question batches, symbolic equivalence at scale, simulation frame time, large library search, and export size.
- Profile memory during long practice sessions and extended simulations.
- Establish regression thresholds for every major subsystem from those measurements.
- Evaluate and adopt code splitting where it improves real startup on constrained devices.

## Principle

Optimization follows a baseline, a target workload, a measurement, a correctness check, and a regression threshold. No optimization is accepted solely because it appears modern.
