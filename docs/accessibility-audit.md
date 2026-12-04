# Accessibility Audit

Automated verification only. This document does not claim complete WCAG 2.1 A/AA conformance, legal compliance, or human accessibility review.

## Scope and environment

- Date: 2026-12-04
- Application: RandPhyQuGeA static build served from `dist/` by `vite preview`
- Test file: `tests/browser/accessibility-comprehensive.spec.ts`
- Browser: Chromium (Playwright `chromium`, Desktop Chrome device)
- Playwright: 1.65.2
- Axe: axe-core 4.14.1 via `@axe-core/playwright` 4.14.1
- Rules: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`
- Reported severities: serious and critical only; moderate and minor results were not comprehensively evaluated.

## Command and result

```text
pnpm exec playwright test tests/browser/accessibility-comprehensive.spec.ts --project=chromium
```

Final result: **9 tests passed**. The sweep covers 21 application states plus dark and high-contrast variants.

## Defects found and corrected

| Finding | Rule/impact | Resolution |
|---|---|---|
| Choice buttons emitted `aria-pressed` while using `role="radio"` or `role="checkbox"` | `aria-allowed-attr`, critical | Removed `aria-pressed`; selection is exposed with `aria-checked` only |
| Experiment design facts used `dt`/`dd` inside a `div` | `dlitem`, serious | Changed the container to `<dl>` |
| Skip link changed the hash route to `#main-content` and rendered not-found | Keyboard navigation | The link now prevents default hash navigation, focuses main content, and scrolls to it |
| Library dialogs shared the hardcoded ID `dialog-title` | Accessible naming | Each dialog now generates a unique title ID and uses `aria-labelledby` |

All four corrections are covered by the comprehensive test.

## Passing checks

- Home, curriculum, full lesson, practice setup, practice session, examination setup, started examination, Explore, simulation after running, experiment after data generation, library tabs, Create tabs, search results, and settings.
- Axe serious/critical checks in light, dark, and high-contrast modes.
- Skip link focus without leaving the page.
- Ctrl+K opens the command palette; Escape closes it.
- Tab order reaches the primary navigation.
- Native dialogs close with Escape.
- Each dialog exposes its own visible title as its accessible name.
- Form controls have accessible names on practice, settings, and examination setup.
- Reduced-motion emulation loads and simulation controls remain usable.
- The existing primary-page and mobile Playwright suites also pass.

## Still required

- Manual screen-reader testing with representative assistive technology.
- Physical Android and iOS device testing.
- Manual keyboard-only and high-contrast review beyond automated checks.
- Canvas and KaTeX semantic review by assistive-technology users.
- WCAG conformance audit by a qualified human reviewer.

This report does not replace human accessibility review or legal compliance assessment.
