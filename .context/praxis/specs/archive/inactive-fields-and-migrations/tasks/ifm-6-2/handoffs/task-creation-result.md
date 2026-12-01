# Task Creation Result — ifm-6-2

## Task overview

ifm-6-2 implements the Mass Migration premium admin page: a new submenu under the free plugin's Config Editor menu, backed by a React island (`src/admin/mass-migration/`) that consumes ifm-6-1's `/wce/v1/migrations/*` REST endpoints. The page registers via `AdminPages.php`, renders the migration rule list + affected pages preview, shows a "Last indexed" timestamp badge, exposes a Rebuild Index button, and provides per-row Apply + Apply All actions. Playwright spec coverage applies the multi-layer assertion shape (UI + REST readback); Vitest unit-test coverage pins the React island's basic rendering behaviour.

Critical correction at task-creation time: the project-plan prose called for `src/premium/MassMigrationPage.tsx` as the entry path. The established codebase convention is `src/admin/<page-name>/main.tsx` (see existing `src/admin/section-usage-list/`, `src/admin/global-sections-list/`, `src/admin/sections-list/`). The integration-sites static-context file overrides the plan with the actual convention. New entry path: `src/admin/mass-migration/main.tsx` + `MassMigrationPage.tsx`.

The Vite config entry registration is gated by `!isFreeBuild()` per the established premium-only pattern, ensuring AC-12 ("Free build excludes premium code") holds. The evaluator runs a three-grep free-build leak audit against `site/web/app/plugins/wp-component-editor/dist/assets/` after a free build — any hit is a Critical finding.

The task makes two implementation choices the generator is free to default on:

- **Last-indexed badge — Shape A vs Shape B**: read `max(updated_at)` client-side from the existing `/wce/v1/usage/sections-ranked` endpoint (Shape A — default, no new endpoint), or add a minimal `/wce/v1/usage/last-indexed` endpoint (Shape B — more efficient at runtime). Shape A is faster to author and reuses tested infrastructure; Shape B is cleaner separation of concerns. Default to A.
- **Rebuild button integration — Shape A vs Shape B**: reuse the existing `admin/usage-rebuild.js` driver (Shape A — enqueue the JS on this screen too; render button+progress with the existing IDs) or re-implement the rebuild flow inside React (Shape B). Default to A.

Both choices are documented in the integration-sites file and surface as deviation candidates if the generator picks B.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md` (the canonical template for React component tasks with JSX, tests, and browser coverage) and combines it with PHP admin-page registration patterns drawn from the pa-9.5-5 section-usage-list precedent. The combination is necessary because the task straddles two surfaces — TypeScript/React on the front-end and PHP on the registration + asset-enqueue layer — and neither template alone covers both. The integration-sites static-context file carries the PHP conventions verbatim (the submenu registration block, the render method shape, the enqueue hook with manifest read + wp_localize_script).

The static-context file `generator/integration-sites.md` adapts how ifm-4-2's own integration-sites.md handled the migrations editor surface in config-editor v2 — both tasks straddle TypeScript + PHP, so the pattern of co-locating the TS and PHP conventions in one file is the right precedent.

The evaluator prompt adapts `templates/evaluator/prompt.md` to a **full TypeScript + PHP + browser profile**: type-check, lint, test (Vitest), build, browser mechanical checks all active; php-test stripped (no PHPUnit coverage added in this task; PHP code exercised via Playwright). The Docker Preflight section is retained verbatim (mandatory for browser testing which dispatches against the Docker site). A new section is added for the **Bundle Rebuild Precondition** — explicit per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — instructing the evaluator to run `npm run build:premium` before invoking Playwright; without it the browser sees the old bundle.

The qualitative review is tuned to four ifm-6-2-specific dimensions: free-build leak audit (3 greps against the free dist for AC-12), scope-boundary audit (no write functions in new React or PHP code), Vite config gate (massMigrationAdmin entry inside `!isFreeBuild()`), Playwright multi-layer assertion shape.

The documentation prompt adapts `templates/documentation/deviation.md` because the task introduces a new admin page slug, menu position, island bundle entry, and two Shape A/B integration choices — each with per-task discovery shape. The deviation template's verbatim-quote discipline ensures these propagate cleanly into ifm-6-review and into ifm-6-3's task-folder context.

## Validations rationale

Validations array is `[type-check, lint, test, browser, build]` per project-plan.

- **type-check** runs `npm run type-check` — gates TypeScript correctness across the new React files and types.
- **lint** runs `npm run lint` — gates project-style conventions in the new TypeScript.
- **test** runs `npm run test --` — gates the Vitest unit test for MassMigrationPage. The test count increases by however many test methods the generator authors (minimum: 3 — renders selector, fetches preview on selection, renders pending changes).
- **browser** runs the Playwright spec `tests/e2e/premium/mass-migration-admin.spec.ts`. The bundle-rebuild precondition is enforced by the evaluator's `npm run build:premium` gate before dispatch; without it the browser asserts against stale code.
- **build** runs `npm run build` — produces the premium profile (per config/commands.json notes). Gates AC-12 (the free-build leak audit runs after).
- **php-test** is excluded because no PHPUnit test coverage is added in this task. PHP code in AdminPages.php (the new submenu/render/enqueue methods) is exercised at the browser-test level via end-to-end navigation. Future PHPUnit coverage for AdminPages could be added but is out of scope here — the existing `AdminPagesTest.php` covers the existing methods; new methods get integration coverage via Playwright.
- **lint-config** is excluded — no YAML config edits in this task.

## Prompt design choices

The generator prompt is optimised for **multi-surface integration** (TypeScript + PHP + browser + Vite config) and **free-build isolation discipline** (the `!isFreeBuild()` gate is the load-bearing mechanism for AC-12). The prompt's "Boundaries — what you do NOT do" section explicitly forbids writing to post meta in any new code, and the closing audit runs the same `rg -F` queries before submission so the generator self-checks the scope boundary.

Notable design decisions in the prompt:

- **Plan-vs-convention override**: the prompt explicitly states the plan's `src/premium/MassMigrationPage.tsx` was incorrect; the actual convention is `src/admin/mass-migration/main.tsx`. This is a deliberate override that prevents the generator from chasing the plan's path and creating a new top-level `src/premium/` directory that doesn't exist.

- **Two Shape A/B decisions surfaced**: both the last-indexed badge implementation and the rebuild button integration have two valid shapes. The prompt names both and defaults to Shape A (the simpler / reuse path) while permitting Shape B with documentation. This avoids over-constraining the generator while still steering toward the default.

- **wp.apiFetch mandated over raw fetch**: the prompt requires `@wordpress/api-fetch` for REST calls (NOT raw `fetch()`). The nonce handling is automatic; raw fetch would require manual X-WP-Nonce headers and is error-prone.

- **Bundle-rebuild precondition explicitly invoked**: the prompt lists `npm run build:premium` as the LAST step before Playwright dispatch, and instructs the generator to verify the dist/assets/ content-hash transitioned. The lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) bit the audit twice in Phase 7 of the e2e spec before being procedurally codified; the explicit invocation here prevents regression.

- **Free-build leak audit baked in**: the closing audit grepping the free dist for `massMigration` / `MassMigrationPage` / `wce-mass-migration` is what gates AC-12. The evaluator re-runs the same audit. Two-layered defence: generator self-check + evaluator confirmatory grep.

Static context files chosen:

- **`generator/predecessor-output.md`** — quotes ifm-6-1's REST endpoint contracts (paths, args, response shapes including the `preview_only: true` envelope from the apply handler), the existing `/wce/v1/usage/sections-ranked` and `/wce/v1/usage/rebuild` endpoint signatures, the existing `src/admin/section-usage-list/` React island structural pattern, the existing AdminPages.php registration pattern with line citations, the vite.config.ts entry registration convention. Without this file the generator would have to read 6+ source files at runtime to derive the same contracts; the briefing front-loads them.

- **`generator/integration-sites.md`** — exact file paths and line citations for each integration point: vite.config.ts at lines 82-117, AdminPages.php submenu registration at lines 49-86, render method shape at lines 139-162, asset enqueue hook at lines 546-650. The PHP enqueue method's hook suffix string (`wp-component-editor_page_wce-mass-migration`) is explicitly named — without it the generator might guess the suffix wrong and the bundle wouldn't enqueue.

Context files considered but excluded:

- A full quoted copy of `RestController.php` — at 954 lines, would consume too much context. The prompt instructs runtime read of the relevant lines.
- A full quoted copy of `AdminPages.php` — same reason. The integration-sites file cites the relevant blocks with line numbers.
- A `react-island-conventions.md` static-context file — the conventions are in the predecessor-output's section-usage-list quote block. Separate file would dilute signal.
- A separate `playwright-spec-shape.md` — the multi-layer assertion shape is documented in the lesson `playwright-spec-multi-layer-assertion-shape` (weight 4) and quoted inline in the prompt.

## Concerns and risks

- **Hook suffix string sensitivity**: the asset enqueue hook checks `$hookSuffix === 'wp-component-editor_page_wce-mass-migration'`. If WP changes the hook suffix format for any reason (unlikely but possible), the bundle silently fails to enqueue and the page renders empty. The Playwright spec catches this end-to-end — but if the test fixture environment differs from production WP, the local test passes while production fails. Mitigation: the generator should log `get_current_screen()->id` during initial dev runs to confirm the suffix. Risk is mild; WP's hook naming has been stable for years.

- **Last-indexed Shape A coupling to ranked-sections endpoint**: Shape A (read `max(updated_at)` from `/wce/v1/usage/sections-ranked`) reuses the existing endpoint. If a future change to that endpoint's response shape drops the `updated_at` field or renames it, the badge silently breaks. Shape B (new dedicated endpoint) isolates the concern. The choice is documented; ifm-6-review may flag it for follow-on hardening if scale-test perf surfaces concerns.

- **Rebuild button Shape A static-JS coupling**: Shape A (reuse `usage-rebuild.js`) couples the React island to a static JS driver. If the existing JS driver's DOM IDs change (`wce-pro-rebuild-button`, `wce-pro-rebuild-progress`), the rebuild button silently breaks. Shape B (re-implement) decouples but duplicates logic. The Playwright spec covers the rebuild click end-to-end, so a regression would be caught — but the failure mode is "Rebuild button clicks do nothing" which is silent until reproduced manually. Mitigation: the generator should document the DOM-ID coupling explicitly in the handoff.

- **`preview_only` vs `applied` envelope handling**: ifm-6-1's apply / apply-all handlers return `{ preview_only: true, transformed: {...} }` (the scope boundary shape). When ifm-6-3 lands, the envelope changes to `{ applied: true, revision_id: N }`. The React island must handle both shapes gracefully. The prompt instructs the generator to render a "Write integration pending" banner for `preview_only` and a success toast for `applied` — the same code path with branching on the response key. Risk: the generator may over-engineer the dual handling. The simpler shape is a single `success` boolean derived from `applied || preview_only` plus a `pending` flag for the banner display.

- **Vitest mock for `@wordpress/api-fetch` interplay with the runtime global**: the production code imports `@wordpress/api-fetch` directly; at runtime in the browser, `wp.apiFetch` is the same module via the wp-api-fetch script. The Vitest mock at module level intercepts the import; the runtime global is irrelevant in tests. If the generator confuses the two (e.g., tries to mock `window.wp.apiFetch` instead of the module import), the test silently passes against the un-mocked module. Lesson `mock-referential-stability` (weight 2) applies — declare the mock at module level via `vi.mock`.

- **Playwright spec fixture-data dependencies**: the spec needs migration rules in at least one section's YAML config AND posts using that section. If the existing fixture site doesn't have these, the generator must add fixtures under `tests/e2e/fixtures/sections/`. The fixture authoring is incremental — not a blocker, but a friction point. The Playwright global setup may need a small extension to register the new fixture. The generator should check what fixtures already exist before authoring new ones.

- **Portal-container-radix scaffolding**: if any Radix Dialog is opened in the React island (e.g., Apply confirmation, Apply All confirmation), the parent must wrap in PortalContainerProvider so scoped Tailwind reaches the overlay. The section-usage-list precedent already handles this; copy the scaffolding from `src/admin/section-usage-list/main.tsx`. If no Dialog is opened, the scaffolding can be omitted — but the cheaper path is to include it preemptively in case ifm-7-* extensions open Dialogs later.

- **Plan-vs-codebase convention override risk**: by directing the generator to ignore the plan's `src/premium/` path in favour of `src/admin/`, the prompt creates a precedent for plan-override at task-creation time. If the generator is unsure whether the override is correct, the handoff should explicitly cite the existing convention (`src/admin/section-usage-list/`) as the authority. The risk is mild — the convention is well-established with three existing islands — but worth flagging for ifm-6-review's task design assessment.

No predecessor task is missing. ifm-6-1 (REST endpoints) lands before this task in execution sequence; the generator runtime-reads `tasks/ifm-6-1/handoffs/generator-result-*.md` for the actual endpoint contracts (the briefing's expected shapes are best-estimate, not authoritative). The validation suite is comprehensive (5 mechanical checks + free-build leak audit + scope-boundary audit). Risk profile is medium-high: multi-surface integration with two Shape A/B choices and a plan-vs-convention override; the deviation budget should accommodate 1-2 deviations comfortably within the spec's 4-6 plan budget.
