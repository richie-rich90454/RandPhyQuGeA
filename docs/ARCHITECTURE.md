# Architecture

## Shape

RandPhyQuGeA is a modular monolith built as a single Vite application. Scientific engines are pure TypeScript modules; the SolidJS interface is an outer adapter. There is no server, database server, or remote computation path.

```text
src/
  core/          identifiers, exact rationals, deterministic RNG, structured errors
  units/         dimensions, unit catalogue, quantities, uncertainty, parsing
  math/          typed AST, parser, simplifier, solvers, calculus, linear algebra, numerics
  physics/       analytic mechanics, rotation, oscillation, fluid solvers and validation
  generation/    question families, seeded API, structural validation
  solutions/     solution graphs live inside generated-question contracts
  grading/       numeric, symbolic, choice, multi-select, and rubric grading
  curriculum/    AP Physics 1 units, topics, objectives, equations, misconceptions
  content/       structured textbook lessons
  learning/      mastery evidence, recommendations, spaced review
  assessment/    blueprints, exam lifecycle, scoring, reference sheets
  simulation/    models, RK4 controller, state observability
  experiments/   synthetic measurement models and analysis
  diagrams/      accessible SVG renderers derived from diagram specifications
  storage/       Dexie/IndexedDB persistence, repository, integrity, backup
  export/        worksheets, CSV, verified content packages
  authoring/     content validation and guarded drafts
  app/           routing, session state, workflows
  ui/            first-party design system and shared components
  styles/        tokens, base styles, component styles
```

## Dependency direction

```text
UI and workflows -> application session/state -> domain contracts
                                            -> scientific engines
application state -> storage ports -> IndexedDB adapter
```

- Scientific engines do not import UI components.
- Generation depends on physics, mathematics, and units, never on rendering.
- Simulation models do not own charts or canvases.
- Curriculum content is independent of screen implementation.
- Storage adapters are replaceable behind repository functions.

## Scientific data flow

1. A curriculum objective and family definition select a physical model.
2. The family constructs parameters from a seeded RNG and validates physical admissibility.
3. The shared solver computes observables; the family derives an answer and a reasoning graph.
4. Structural validation rejects non-finite values, missing units, invalid choices, or incomplete provenance.
5. The UI renders the question and diagram from the same specification.
6. Grading parses the learner response, checks dimensions and tolerance or proves symbolic equivalence.
7. Attempt evidence flows to mastery, recommendations, review scheduling, and local persistence.

## Generation contract

Every question records family ID and version, content version, seed, model kind, parameters, validation tags, objectives, topics, and concepts. `generateQuestions` is bounded to 200 questions per request, deterministic for a compatible seed, and cycles families deterministically. The same family, seed, and difficulty reproduce the same question and solution.

## Mathematics

The expression graph is immutable and typed. Numeric literals are exact rationals where possible. The parser accepts validated infix and common LaTeX notation and never executes JavaScript. Unsupported operations fail with a stable code. Symbolic equivalence is only reported as proven after simplification or expansion; numerical sampling can produce `undetermined`, never a false proof.

## Persistence

Dexie 4 wraps IndexedDB. Schema version 3 adds imported lesson installation; version 2 added examination instances and attempts to the version 1 profile, attempt, saved-question, collection, notebook, experiment, draft, review, and settings tables. Repository functions return structured results. Backup restore validates the envelope and applies writes transactionally.

Active practice sessions are stored in the settings table under a profile-scoped key so a reload can resume work. Examination instances and attempts are separate records so an in-progress paper can be resumed.

## Static site and offline

- Vite builds relative asset URLs for subdirectory hosting.
- The router is hash-based, so static hosts require no rewrite rules.
- `vite-plugin-pwa` generates a Workbox service worker that precaches scripts, styles, fonts, icons, and HTML.
- All content is bundled; no runtime fetch is required for the AP Physics 1 release.
- The Tauri application serves the same build and shares the same engines.

## Design system

Scientific Editorial Minimalism governs the interface: Noto Sans throughout, KaTeX only for mathematics, a pure-white light surface, graphite type, a restrained vermilion accent, thin rules, limited elevation, and no decorative elements. CSS custom properties define light, dark, and high-contrast palettes; dark mode is designed independently rather than inverted. Colors are never the sole carrier of meaning.

## Testing boundaries

- Unit and property tests cover mathematics, units, physics, generation, grading, storage validation, learning analytics, assessment, export, and authoring.
- Curriculum tests verify topic, objective, lesson, and family coverage.
- Playwright tests exercise the production static build, including offline reload and WCAG A/AA serious and critical axe checks.
- Selection of solver method, numeric tolerances, and scientific assumptions is documented at the module level.
