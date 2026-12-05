# Contributing

## Before contributing

- Read the master specification and the current `IMPLEMENTATION_STATUS.md` and `KNOWN_LIMITATIONS.md`.
- Do not weaken scientific correctness to add features.
- Do not add a mandatory backend, account system, remote AI service, or remote CDN.
- Do not execute imported content as code.
- Do not claim scientific review or release readiness that has not occurred.

## Engineering standards

- TypeScript strict mode; no `any` unless a narrow adapter boundary requires it.
- Pure functions for scientific computation; inject randomness, clocks, storage, and platform access.
- Domain and scientific modules must not import UI components.
- Validate at trust boundaries: files, storage, user input, imported packages.
- Use structured errors with stable codes and recovery guidance.
- Keep modules cohesive; avoid abstraction without a demonstrated need.
- Preserve accessibility: labels, focus states, keyboard operation, reduced motion, text alternatives.
- Use American English in code, documentation, interface text, and commits.

## Scientific content

New physics models and question families require:

- Model assumptions and validity conditions.
- Parameter domains and physical admissibility checks.
- Dimensional consistency.
- An independent verification path or known-case comparison.
- Solution steps, hints, rubric, and provenance.
- Tests, including reproducibility and boundary cases.
- Human reviewer sign-off before release-ready classification.

## Commit style

Conventional Commits with a precise imperative subject and a substantive body. Keep a commit to five changed files or fewer. Stage only intended files. Do not rewrite history or force-push.

## Verification

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

Report tests exactly as executed. Do not claim a passing suite that was not run.

## Content packages

Packages must be declarative JSON with a versioned manifest, license, author, provenance, dependencies, and integrity. Do not include secrets, executable extensions, or content without source attribution and curriculum mapping.
