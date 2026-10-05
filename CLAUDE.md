# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Status

TypingSpeed is a typing-speed test/practice web app (Angular 22). Product and UI direction live in two specs — read the relevant section before building a feature:

- `docs/PRD.md` — features, MVP scope (§4), information architecture/routes (§5), metric formulas (§3), test states (§8), data model (§27), typing engine responsibilities (§29), development phases (§39).
- `docs/Design System.md` — stack, state ownership, tokens, component inventory, folder layout.

Known spec conflicts — resolve them this way:
- PRD §28 recommends Svelte/SvelteKit. Ignore it; the app is Angular.
- Design System examples show `standalone: true` and Reactive Forms. Follow the rules below instead (no `standalone`, prefer Signal Forms).
- Design System wants the `ts-` selector prefix, but `angular.json` still has `prefix: "app"`. Use `ts-` for new components.

## Commands

No lint script or ESLint config exists yet. The `angular-cli` MCP server (`.mcp.json`) is enabled. Prefer its tools (`list_projects`, `get_best_practices`, `search_documentation`, `run_target`, `devserver_*`) over raw shell for CLI work.

## Architecture (target, per Design System)

- **Styling split:** Angular Material (M3, `src/material-theme.scss`, azure/blue palettes, Roboto) handles behavior and accessibility: dialogs, menus, form fields, snackbar, tabs, progress. Tailwind v4 (`src/styles.css` via `@tailwindcss/postcss`) handles layout, spacing, color, and typography. Don't rebuild Material components. Tailwind should consume centralized tokens (`@theme`) rather than one-off values. Fonts and Material Symbols load from Google Fonts in `src/index.html`.
- **State:** component signals hold ephemeral UI state (focus, modal open). Shared/domain state goes in NgRx Signal Stores (`TypingTestStore`, `SettingsStore`, `ProgressStore`, `UserStore`, etc.; see the ownership table in Design System §4). `@ngrx/signals` is not installed yet.
- **Typing engine:** keep it isolated from the UI as a pure, testable unit (`start/reset/processKey/calculateWpm/calculateAccuracy/calculateConsistency/finish`) that runs entirely client-side. Only the final `TestResult` is persisted; don't collect raw keystroke data. WPM = (correct chars / 5) / minutes; accuracy = correct / total typed × 100.
- **Folders:** `src/app/core/` (auth, http, guards, services), `src/app/shared/ui/` (reusable `ts-*` components such as keyboard and stat-card), `src/app/features/<feature>/` (lazy-loaded routes: home, typing-test, practice, lessons, progress, leaderboard, profile, settings), `src/app/store/`.
- MVP (PRD §4) excludes social features. Phase 1 is the core typing engine, test screen, and results.

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- Do NOT import `CommonModule`, import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe`
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Use the `providedIn: 'root'` option for singleton services
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection
