# Architecture Decisions

## ADR-0001: Clean-slate reconstruction

Accepted 2026-12-04. The existing application implementation was removed through forward-only, five-file deletion commits after recording the original HEAD, branch, remote, and clean working tree. Git history, the Apache license, repository identity, and the master specification were preserved. No old application code was imported into the new core.

## ADR-0002: Static-first single application

Accepted. The primary product is an ordinary static site with no application backend. The browser owns computation, grading, content, persistence, and offline caching. Tauri packages the same build; it does not host a separate scientific engine.

## ADR-0003: Hash routing

Accepted. Routes use the URL hash so GitHub Pages, subdirectory hosting, and file-based static servers require no rewrite rules. Deep links work without server configuration.

## ADR-0004: First-party typed mathematics

Accepted. The expression engine is a typed immutable AST with a closed parser and evaluator. The application does not evaluate user strings as JavaScript. Established external libraries may be adapted later behind interfaces, but the domain contract remains first-party.

## ADR-0005: Current dependency baseline

Accepted. The project uses current stable packages, including SolidJS 2 with `@solidjs/web` and `@solidjs/vite-plugin`, Vite 8, Vitest 5, Dexie 4, KaTeX 0.19, and TypeScript 6.0.3 as directed. The older Solid 1 and `vite-plugin-solid` APIs are not used.

## ADR-0006: Scientific review is a release gate

Accepted. Automated tests and self-grading are necessary but insufficient. No physics model, question family, curriculum mapping, or lesson is classified release-ready without independent human review evidence.
