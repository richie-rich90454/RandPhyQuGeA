# Implementation Status

Status vocabulary: Not started, In design, Implemented, Integrated, Automated tests passing, Scientifically verified (automated checks only), Independently reviewed, Release-ready.

RandPhyQuGeA is a physics learning and exploration environment. AP Physics 1 is the first complete curriculum, not the boundary of the product. Later curricula in [ROADMAP.md](ROADMAP.md) are planned and are not claimed as implemented.

No subsystem is marked Independently reviewed or Release-ready. That judgment requires human scientific, mathematical, and educational review, which has not occurred.

| Area | Status | Evidence |
|---|---|---|
| Clean-slate reconstruction | Implemented, integrated | 116 bounded deletion commits; `RESET_LOG.md`; new baseline |
| Static build and PWA | Implemented, integrated, automated tests passing | `pnpm build`; Playwright offline reload |
| Design system | Implemented, integrated, automated tests passing | Tokens, shell, responsive layouts, axe serious/critical clean |
| Search | Implemented, integrated, automated tests passing | Offline index across units, topics, concepts, objectives, lessons, equations, misconceptions, families, saved questions, collections, notebooks, and experiments |
| Mathematics | Implemented, integrated, automated tests passing | Focused tests incl. rational, complex, interval, precision, polynomial roots, parser fuzzing, algebra, calculus, limits, linear algebra |
| Units and uncertainty | Implemented, integrated, automated tests passing | Unit/dimension/uncertainty tests |
| Physics solvers | Implemented, integrated, automated tests passing | Scientific tests for mechanics, rotation, oscillations, fluids |
| AP Physics 1 curriculum | Implemented, integrated, automated tests passing | 8 units, 40 topics, 80 objectives; coverage tests |
| Textbook | Implemented, integrated, automated tests passing | 24 lessons; objective and topic coverage tests |
| Question generation | Implemented, integrated, automated tests passing | 38 families; every topic and unit covered; 200-question sweeps |
| Solutions and hints | Implemented, integrated, automated tests passing | Every family supplies steps, hints, verification |
| Grading | Implemented, integrated, automated tests passing | Numeric, units, symbolic equivalence, choices, FRQ parts, rubric-only qualitative parts left undetermined |
| Practice | Implemented, integrated, automated tests passing | Session creation, grading, hints, flags, repeat configuration, persistence, review, misconception-linked topic practice |
| Examinations | Implemented, integrated, automated tests passing | 42 MCQ / 85 min + 4 FRQ / 95 min full paper; mixed, unit, and custom scope/count/duration papers with timed or untimed modes; resume, flags, reference sheet, calculator, scoring, review, and save-to-library |
| Simulations | Implemented, integrated, automated tests passing | Seven models, RK4, plots, parameter changes, recorded-state CSV export |
| Experiments | Implemented, integrated, automated tests passing | Six investigations, regression, uncertainty, CSV export |
| Learning analytics | Implemented, integrated, automated tests passing | Mastery, recommendations, spaced review |
| Storage and backup | Implemented, integrated, automated tests passing | Dexie schema, repository, visible integrity check, active-profile and all-profile backup, restore |
| Authoring and packages | Implemented, integrated, automated tests passing | Validated drafts, update-in-place, publish to questions/lessons/collections, package integrity, collection import/export |
| Desktop shell | Implemented, integrated, smoke tested | Tauri 2 `cargo check`; release binary launched; Windows NSIS installer built |
| Cross-browser testing \| Implemented, automated tests passing \| Chromium, Firefox, WebKit, emulated mobile Chrome and Safari; real devices pending |
| Scientific peer review | Not started | Required before release-ready classification |
| Accessibility audit | Implemented, automated partial | axe A/AA primary pages; manual screen-reader review pending |
| Security audit | Implemented, automated partial | No `eval`, safe parser, package validation, CSP; no external audit |
| Performance benchmarks | Implemented, automated tests passing | Startup, search, practice, and exam budgets pass at normal and 4× CPU throttle; physical-device measurements pending |

## Current counts

- 8 units, 40 topics, 80 objectives, 73 equations, 39 misconceptions.
- 24 lessons.
- 38 question families.
- 7 simulations, 6 experiments.
- 217 Vitest tests; 133 Playwright project runs passing plus 18 chromium-only accessibility skips (151 scheduled entries across Chromium, Firefox, WebKit, mobile Chrome, and mobile Safari).
- AP Physics 1 exam blueprint: 42 multiple-choice (85 minutes) and 4 free-response (95 minutes), 50% each.

## Release blockers

1. Independent human review of physics models, curriculum mappings, lessons, and all question families.
2. Real physical-device acceptance testing; emulated cross-browser and mobile checks pass.
3. Manual accessibility review with assistive technology.
4. Build and test installers for macOS and Linux AppImage; Windows NSIS/MSI and Linux `.deb` are built but not smoke-tested on clean machines.
5. Performance measurements on physical low-memory devices; automated normal and 4× CPU-throttled budgets pass.
6. Signed builds and human-reviewed scientific/mathematical validation reports; SBOM, license inventory, dependency audit, checksums, and build metadata are generated.
