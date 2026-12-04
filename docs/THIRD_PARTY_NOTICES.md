# Third-Party Notices

This file provides attribution for third-party software and fonts used by RandPhyQuGeA. It is not a license grant and does not replace the license terms of any component. Full license texts are in [docs/licenses](licenses/).

## Runtime components in the distributed web build

The static web build in `dist/` distributes the following runtime components. Versions reflect the locked dependency set at the time of writing.

| Component | Version | License | Copyright and attribution | Distributed as |
|---|---|---|---|---|
| Noto Sans, via `@fontsource/noto-sans` | 5.3.0 | SIL Open Font License 1.1 | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/latin-greek-cyrillic) | Webfont files in `dist/assets` |
| KaTeX | 0.19.1 | MIT | Copyright (c) 2013-2020 Khan Academy and other contributors | Runtime JavaScript, CSS, and font files |
| SolidJS (`solid-js`) | 2.0.4 | MIT | Copyright (c) 2016-2025 Ryan Carniato | Runtime JavaScript |
| `@solidjs/web` | 2.0.4 | MIT | Copyright (c) 2016-2025 Ryan Carniato | Runtime JavaScript |
| `@solidjs/signals`, transitive dependency of `solid-js` | 2.0.4 | MIT | Copyright (c) 2023-2025 Ryan Carniato | Reactivity runtime bundled through SolidJS |
| Dexie | 4.4.7 | Apache License 2.0 | Copyright (c) 2014-2017 David Fahlander; see the NOTICE below | Runtime JavaScript |
| decimal.js | 10.6.0 | MIT | Copyright (c) 2025 Michael Mclaughlin | Runtime JavaScript |
| uPlot | 1.6.32 | MIT | Copyright (c) 2022 Leon Sorokin | Runtime JavaScript and CSS |
| Workbox runtime, generated into `dist/workbox-*.js` | 7.4.x | MIT | Copyright 2018 Google LLC | Service-worker caching runtime |
| `vite-plugin-pwa` | 2.0.0 | MIT | Copyright (c) 2020-PRESENT Anthony Fu (https://github.com/antfu) | Build-time plugin; generates the service worker and Workbox assets |

The build also embeds first-party project code and assets. The project's own code and original content are licensed under Apache License 2.0 unless a file states otherwise; see [LICENSE](../LICENSE).

## Dexie NOTICE

Dexie is licensed under the Apache License 2.0. Its NOTICE file contains the following text:

```text
Dexie.js

Copyright (c) 2014-2017 David Fahlander

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

The full Apache License 2.0 text is in [Dexie-Apache-2.0.txt](licenses/Dexie-Apache-2.0.txt).

## Build and test tools

The following tools are used to build, test, or audit the project. They are not part of the distributed web runtime bundle.

| Tool | Version | License |
|---|---|---|
| Vite | 8.4.1 | MIT |
| Vitest | 5.1.2 | MIT |
| Playwright and `@playwright/test` | 1.65.2 | Apache License 2.0 |
| TypeScript | 6.0.3 | Apache License 2.0 |
| axe-core, via `@axe-core/playwright` | 4.14.1 | Mozilla Public License 2.0 |

Other build and test dependencies, including Babel, jsdom, `fake-indexeddb`, and `fast-check`, are resolved in the lockfile and listed in the machine-readable inventory described below. Playwright browser binaries, when installed, are separate downloads governed by their own notices.

## Full license texts

| Component | License | Text |
|---|---|---|
| Noto Sans | SIL Open Font License 1.1 | [Noto-Sans-OFL-1.1.txt](licenses/Noto-Sans-OFL-1.1.txt) |
| KaTeX | MIT | [KaTeX-MIT.txt](licenses/KaTeX-MIT.txt) |
| Dexie | Apache License 2.0 | [Dexie-Apache-2.0.txt](licenses/Dexie-Apache-2.0.txt) |
| SolidJS and `@solidjs/web` | MIT | [SolidJS-MIT.txt](licenses/SolidJS-MIT.txt) |
| uPlot | MIT | [uPlot-MIT.txt](licenses/uPlot-MIT.txt) |

The MIT-licensed components without a separate file use the following MIT terms. The copyright lines above and below are the notices for those components.

```text
MIT License

Copyright (c) 2016-2025 Ryan Carniato (solid-js and @solidjs/web)
Copyright (c) 2023-2025 Ryan Carniato (@solidjs/signals)
Copyright 2018 Google LLC (Workbox)
Copyright (c) 2020-PRESENT Anthony Fu <https://github.com/antfu> (vite-plugin-pwa)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Machine-readable inventory

The authoritative machine-readable inventory is:

- `release/licenses.json`, which maps every resolved package (`name@version`) to its reported license.
- `release/sbom.cdx.json`, which is a CycloneDX software bill of materials for the resolved dependency graph.

These files cover the full resolved dependency graph, including build and test dependencies that are not present in the distributed web bundle. If this human-readable summary and the machine-readable inventory differ, the inventory and the component's own license text are authoritative.

## Corrections

If a component is missing from this notice or an attribution is incomplete, open an issue at <https://github.com/richie-rich90454/RandPhyQuGeA/issues> with the component name, version, and the license or notice text that should be included. These notices have not been reviewed by an attorney.
