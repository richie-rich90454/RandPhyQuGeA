# Design System

## Direction

Scientific editorial minimalism: Swiss typographic structure, academic hierarchy, instrument precision, and restrained scientific illustration. The interface should read as a working scientific publication rather than a dashboard.

## Typography

- Noto Sans for all interface text, headings, navigation, controls, tables, metadata, numbers, and authoring.
- Self-hosted WOFF2 font assets.
- Tabular numerals for scientific values where alignment matters.
- KaTeX and its required fonts are the only mathematical exception.

## Color

Light: background `#FFFFFF`, surface `#FFFFFF`, sunken surface `#F6F6F4`, primary text `#1C1C1E`, secondary text `#56565E`, tertiary text `#6C6C73`, vermilion accent `#B5403A`, border `#E6E5E2`. The page background is pure white.

Dark: background `#131313`, surface `#181818`, sunken surface `#1B1B1B`, primary text `#F2F1ED`, secondary text `#A7A59F`, tertiary text `#8D8A84`, accent `#E0655E`, border `#2A2A28`. Dark mode is designed independently, not inverted.

Themes: system, light, dark, and high contrast. The warm-paper theme has been retired. Accent and text combinations are checked for contrast. Color never carries meaning alone.

## Brand

The identity mark is the phase-interference symbol defined in `public/favicon.svg`. It contains no letters, atom icon, or radial emblem. The mark uses graphite, vermilion, and warm white only. The application chrome does not repeat a wordmark above the navigation.

## Layout

- Eight-point spacing foundation with four-point adjustments.
- Reading width approximately 46 rem; practice and scientific workspaces wider.
- Persistent rail on desktop, top bar, and compact bottom navigation on phones.
- Thin rules, restrained borders, and limited elevation.
- No glassmorphism, neon, decorative gradients, or excess rounding.

## Components

Buttons, icon buttons, fields, selects, textareas, checkboxes, tabs, dialogs, breadcrumbs, page headers, callouts, badges, progress bars, statistics, flat lists, tables, choice lists, feedback panels, sliders, simulation stages, and a command palette. All are first-party CSS with shared tokens.

## Motion

Motion communicates state or physical behavior. Durations are short, respect reduced motion, and never delay a scientific workflow. Simulation animation is driven by the physical integrator, not decorative interpolation.

## Diagrams and mathematics

SVG diagrams use thin strokes, readable labels, accessible titles and descriptions, and the shared palette. KaTeX renders equations with `trust: false` and HTML+MathML output. Equation images are not used. Plot palettes use the vermilion and neutral family; color is never the only series distinction.

## Prohibited

Random dots, floating blobs, decorative grids, arbitrary dividers, unrelated stock imagery, excessive cards, all-caps headings, decorative serif type, gratuitous code snippets, glassmorphism, neon, blue/gold/green brand accents, excessive gradients or shadows, gratuitous animation, emoji interface icons, decorative 3D, and particle effects without scientific purpose.
