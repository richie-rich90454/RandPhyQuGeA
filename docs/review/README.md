# Scientific and Educational Review

Independent human review is a release gate. Automated tests and self-grading do not satisfy it.

## Required review record

For each reviewed model, family, lesson, rubric, or curriculum mapping, record:

- Reviewer name and relevant qualification.
- Date and application/content version.
- Artifact identifier and version.
- Physical assumptions and validity conditions checked.
- Dimensional and limiting-case checks performed.
- Question wording, ambiguity, difficulty, and curriculum alignment.
- Solution correctness and independent derivation notes.
- Findings by severity.
- Disposition: accepted, accepted with corrections, or rejected.
- Corrections made and re-review evidence.

## Current status

No independent human review records exist yet. All 38 question families, the physics solvers, the 24 lessons, the 80 objective mappings, the examination rubrics, and the misconception register remain unreviewed.

Automated evidence available to reviewers:

- `pnpm test` scientific, generation, grading, curriculum, and storage suites.
- `pnpm test:e2e` browser, offline, and accessibility checks.
- `GENERATION.md` family inventory and pipeline.
- `PHYSICS_ENGINE.md` solver assumptions and coverage.
- `AP_PHYSICS_1.md` coverage table and source verification.
- `KNOWN_LIMITATIONS.md` verified limitations.

## Review queue

1. Solvers: kinematics, incline friction, connected blocks, circular motion, energy, collisions, rotation, oscillations, fluids.
2. Families: see `family-inventory.md`.
3. Lessons and objective mappings: all eight units.
4. Examination blueprints, rubrics, and free-response scoring.
5. Misconception statements and distractors.
6. Reference-sheet constants and equations.

## Release decision

The project must not be described as release-ready, scientifically verified by humans, or officially aligned until this evidence exists and is linked here.
