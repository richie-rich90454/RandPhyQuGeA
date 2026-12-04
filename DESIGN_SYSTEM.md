# Design System

## Direction

Scientific Editorial Minimalism: Swiss typographic structure, academic editorial hierarchy, scientific instrument precision, modern software interaction, and restrained scientific illustration. The result should read as a distinguished scientific publication translated into software, not a generic dashboard.

## Typography

- Noto Sans for all interface text, headings, navigation, controls, tables, metadata, numbers, and authoring.
- Self-hosted WOFF2 font assets.
- Tabular numerals for scientific values where alignment matters.
- KaTeX and its required fonts are the only mathematical exception.
- No serif or monospace interface typefaces.

## Color

Light: background `#F7F8FA`, surface `#FFFFFF`, primary text `#202630`, secondary text `#5B6672`, navy `#263F59`, academic blue `#41698D`, border `#DCE3EA`, warm paper `#F2F0E9`.

Dark: background `#111820`, surface `#1B2631`, primary text `#EDF1F5`, secondary text `#A5B1BD`, navy `#25394D`, academic blue `#8EAFCD`, border `#34424F`.

Themes: system, light, dark, warm paper, high contrast. Accent and text combinations are checked for contrast. Color never carries meaning alone.

## Layout

- Eight-point spacing foundation with four-point adjustments.
- Reading width approximately 46 rem; practice and scientific workspaces wider.
- Persistent rail on desktop, top bar, and compact bottom navigation on phones.
- Thin rules and restrained borders instead of card-heavy composition.
- Limited elevation; no glassmorphism, neon, decorative gradients, or excess rounding.

## Components

Buttons, icon buttons, fields, selects, textareas, checkboxes, tabs, dialogs, breadcrumbs, page headers, callouts, badges, progress bars, statistics, flat lists, tables, choice lists, feedback panels, sliders, simulation stages, and a command palette. All are first-party CSS with shared tokens.

## Motion

Motion communicates state or physical behavior. Durations are short, respects reduced motion, and never delays a scientific workflow. Simulation animation is driven by the physical integrator, not decorative interpolation.

## Diagrams and mathematics

SVG diagrams use thin strokes, readable labels, accessible titles and descriptions, and the shared palette. KaTeX renders equations with `trust: false` and HTML+MathML output. Equation images are not used.

## Prohibited

Random dots, floating blobs, decorative grids, arbitrary dividers, unrelated stock imagery, excessive cards, all-caps headings, decorative serif type, gratuitous code snippets, glassmorphism, neon, excessive gradients or shadows, gratuitous animation, emoji interface icons, decorative 3D, and particle effects without scientific purpose.
