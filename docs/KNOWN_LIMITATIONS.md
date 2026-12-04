# Known Limitations

This file records verified limitations. It is not a claim that the list is exhaustive.

## Scientific and educational

- Question families and physics models have automated invariant, dimensional, and self-grading checks, but no independent human scientific review. They are not release-ready.
- AP Physics 1 objective statements and identifiers are project-authored and mapped to CED topics. They are not official College Board objective identifiers or verbatim CED text.
- Generated problems use idealized models: uniform gravity `g = 9.8 m/s²`, massless strings, ideal pulleys and springs, no air resistance unless a family explicitly states otherwise, small-angle pendulum period, and steady incompressible nonviscous flow for Bernoulli applications.
- Collisions are treated as instantaneous and one- or two-dimensional point-mass events. Rotation is treated with standard rigid-body moments of inertia; no general rigid-body contact solver exists.
- Qualitative free-response reasoning is not automatically graded. It is flagged for rubric or human review and receives no fabricated credit.
- No AP score is predicted. Mastery and examination percentages are practice evidence, not empirically calibrated score predictions.
- Virtual experiments do not satisfy any hands-on laboratory requirement and are labeled synthetic.

## Platform

- Automated browser acceptance passes in Chromium, Firefox, WebKit, emulated Android Chrome, and emulated iOS Safari. Real physical devices and real mobile browsers have not been tested.
- The Tauri release binary compiles and launches, and a Windows x64 NSIS installer was built. The MSI bundler failed while downloading WiX; macOS and Linux installers have not been built. Installed-app launch has not been separately exercised beyond the unpackaged binary.
- The PWA installs and works offline after caching. Clearing site data removes local records; profile backups are the recovery mechanism.
- Offline updates are controlled by the generated Workbox service worker. No delta-update or version-pinning UI is exposed.
- OPFS and File System Access API fallbacks are not used because large binary files are not part of the current AP Physics 1 release. Downloads use Blob URLs.
- No WebGPU or GPU acceleration is used or required.

## Mathematics

- The symbolic engine covers exact rational arithmetic, polynomial expansion, simplification, differentiation, basic symbolic integration, limits, linear and quadratic equations, linear systems, and trigonometric identity reduction. General high-degree closed-form polynomial solving, advanced symbolic integration, and general differential-equation solving are not implemented; unsupported requests fail explicitly. High-degree polynomial roots can be found numerically.
- Complex arithmetic is implemented in a dedicated module, but the shared real-valued expression AST and evaluator do not carry complex-valued nodes. Complex roots of quadratics are reported as no real solution by the real solver.
- Arbitrary-precision decimal evaluation and interval arithmetic are implemented as dedicated modules. Grading and default numerical evaluation still use floating-point arithmetic with explicit failure checks.
- Equivalence is proven by symbolic simplification or expansion where possible. Otherwise bounded numerical sampling reports `undetermined`.

## Content and packages

- Imported content packages are schema- and integrity-validated, and imported questions can be stored in the library. Imported lessons can be installed into the Learn environment and persist across reloads.
- The authoring environment uses structured JSON editing with validation and preview, not visual drag-and-drop diagram construction.
- No community repository, signing authority, or social sharing service is provided. Sharing is file-based.

## Accessibility

- axe-core finds no serious or critical WCAG A/AA violations on the primary pages tested. Manual screen-reader, keyboard-only, high-contrast, and reduced-motion workflows still require human verification.
- Mathematical accessibility relies on KaTeX's HTML+MathML output. Complex multi-step derivations may still be difficult for some assistive technologies.

## Quality process

- Security has not been independently audited. There is no claim of zero vulnerabilities.
- Performance budgets and regression thresholds have not been measured on real low-memory mobile hardware.
- Scientific and mathematical release reports, an SBOM, signed artifacts, and independent curriculum review remain outstanding.
