# UX Specification

## Environments

1. **Learn**: curriculum index, unit pages, lessons, objectives, key equations, misconceptions, diagrams, simulation links, print.
2. **Practice**: scope and difficulty setup, generated sessions, hints, worked solutions, grading feedback, save question, review summary, printable worksheet and key, resume after reload.
3. **Examine**: full, mixed, and unit papers; timer, navigation, flags, reference sheet, calculator, answer saving, resume, submit, score report, question review, printable paper and key.
4. **Explore**: seven simulations with parameter controls and state plots; six experiments with synthetic data, regression, uncertainty, export, and notebook saving.
5. **Library**: overview and recommendations, due review, attempt history, saved questions and collections, notebook, experiment records, profiles, backup and restore.
6. **Create**: validated JSON drafts for questions, lessons, and collections; mathematical and unit syntax tools; package export and verified import.

## Navigation

- Persistent left rail on desktop with Home and the six environments.
- Top bar search entry with Ctrl+K / Cmd+K command palette.
- Command palette combines navigation and installed-content search.
- Bottom navigation on phones.
- Breadcrumbs on curriculum, lesson, simulation, and experiment pages.
- Hash routes make deep links work on any static host.

## Core workflows

- Read a lesson, open its linked practice or simulation without losing context.
- Start practice from all units, one unit, one topic, or a recommendation.
- Request hints progressively; reveal a full solution; save a question; print a worksheet.
- Start a full examination; flag questions; consult the reference sheet and calculator; submit; inspect section, question, and rubric review.
- Change simulation parameters; run, pause, step, reset; inspect observables and recorded plots.
- Generate a synthetic dataset; inspect trials; view linearized regression and uncertainty; export CSV; save to the library.
- Create a local profile; rename it; switch profiles; export and restore a backup.
- Validate a draft or package; import verified questions into the library.

## States

Every data-driven view distinguishes loading, empty, error, and ready states. Storage failures, unsupported operations, invalid content, and blocked pop-ups produce explicit messages. No control is intentionally inert.

## Responsive behavior

Desktop, tablet, and phone layouts are designed separately. Touch targets are at least 32–44 px where practical. Tables scroll horizontally when necessary. Mathematical expressions scroll rather than clipping. Practice and exam navigation remain reachable on small screens.

## Honesty in the interface

Synthetic experiment data is labeled. Virtual laboratories do not claim to satisfy hands-on requirements. Undetermined symbolic grading is labeled. Practice scores are not predicted AP scores. Content source and authorship notes are visible.
