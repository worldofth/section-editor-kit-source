# Documentation — ifm-6-2: Admin page registration + React island shell + last-indexed badge + rebuild button integration

You are the documentation step in a standard task pipeline. This adapts `templates/documentation/deviation.md` — the deviation variant is chosen because this is the first premium admin React island authored from scratch (the section-usage-list precedent exists, but this task introduces a new admin page slug, menu position, island bundle entry, and rebuild-button integration choice — each with per-task discovery shape).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-6-2`
- `task_title`: "Admin page registration + React island shell + last-indexed badge + rebuild button integration"
- `task_complexity`: 4hr
- `generator_handoff`, `evaluator_handoff`, `verdict`, `last_session` — as provided by the orchestrator.

## Step 1 — Read prior handoffs

Read the generator-result handoff and the evaluator-result handoff. Capture:

- **From the generator handoff**: Vite config entry registration, React island file structure, PHP admin page registration + render + enqueue method shapes, last-indexed badge implementation choice (Shape A: read from `/wce/v1/usage/sections-ranked`, OR Shape B: new `/wce/v1/usage/last-indexed` endpoint), rebuild button integration choice (Shape A: reuse `usage-rebuild.js`, OR Shape B: re-implement in React), Playwright spec coverage, Vitest unit-test coverage, file paths, deviations narrative (quoted verbatim — load-bearing), lessons-applied narrative.
- **From the evaluator handoff**: all five mechanical check results (type-check / lint / test / build / browser), free-build leak audit results (3 greps), scope boundary audit results, Vite gate check, Playwright spec multi-layer audit, qualitative findings.

Do not paraphrase the generator's Deviations section — quote it verbatim into the progress session.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `templates/session.md` as the structural starting point. Populate:

- **Summary**: One or two sentences. Example: "Added Mass Migration premium admin page under Config Editor menu. React island fetches /wce/v1/migrations/preview on mount, renders pending changes table with per-row Apply + Apply All actions, exposes Rebuild Index button (reused existing usage-rebuild.js driver), and shows last-indexed badge derived from /wce/v1/usage/sections-ranked. Playwright spec covers admin nav + preview load + rebuild + apply with multi-layer assertions; free-build leak audit clean."

- **What was implemented**: The Vite entry (premium-only gate via `!isFreeBuild()`), the React island (main.tsx entry + MassMigrationPage.tsx component + types), the PHP submenu registration (under wce-config, manage_options), the render method, the enqueue hook with wp_localize_script for runtime config, the Playwright spec, the Vitest unit test. The two Shape A/B decisions (last-indexed reading + rebuild button integration) with rationale.

- **Files changed**: Group as new vs modified.
  - New: `src/admin/mass-migration/main.tsx`, `src/admin/mass-migration/MassMigrationPage.tsx`, `src/admin/mass-migration/MassMigrationPage.test.tsx`, `tests/e2e/premium/mass-migration-admin.spec.ts`, plus any sibling files the generator chose (e.g., `types.ts`, `useMigrationPreview.ts` hook if split out).
  - Modified: `vite.config.ts`, `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php`, possibly `Bootstrap.php` if the enqueue hook was wired separately.

- **Validation**: `type-check`, `lint`, `test` (Vitest count delta), `build` (manifest includes the new entry), `browser` (Playwright spec passes); `php-test` is `not-applicable` for this task. The free-build leak audit (3 greps all zero hits — AC-12 closed).

- **Deviations**: Quote every deviation from the generator's handoff verbatim:

  ```
  ### Deviation N

  Description: <verbatim quote>

  Pre-approved at task-creation time: yes / no.

  Budget counted: yes / no. <Rationale.>

  Why this matters for ifm-6-review and downstream:
  <one short paragraph on the cross-task implication — e.g., "the Shape A choice for
  last-indexed badge reads max(updated_at) client-side from the existing ranked-sections
  endpoint; no new endpoint added. ifm-6-3 may extend this if scale-test perf surfaces
  concerns. Documented for ifm-6-review's REST endpoint contract audit.">
  ```

  If the generator reports zero deviations, write: "No deviations from the task plan. The React island and admin page registration mirrored the established section-usage-list precedent cleanly."

- **Lessons applied**: Narratives for each lesson:

  1. **`wp-cross-plugin-hook-contract` (prescribed, weight 3)** — the free plugin owns wce-config; the premium plugin adds the submenu via `add_submenu_page('wce-config', ...)`. No inverted dependency; no priority-hierarchy regression.

  2. **`bundle-rebuild-precondition-for-typescript-regressions` (applied, weight 5)** — `npm run build:premium` ran between source edits and Playwright dispatch. Without the rebuild the browser would have seen stale code. The evaluator's bundle check confirmed the dist/assets/ hash transitioned.

  3. **`playwright-spec-multi-layer-assertion-shape` (applied, weight 4)** — the spec asserts both Layer 1 (UI elements visible) and Layer 2 (REST `/wce/v1/migrations/preview` returns expected shape). UI-only assertions would have masked a JSON-encoding regression.

  4. **`portal-container-radix` (applied, weight 2 — IF the island uses Radix Dialog)** — if any Apply confirmation dialog opened via Radix, the parent PortalContainerProvider scaffolding was set up so scoped Tailwind reached the overlay.

  5. **`mock-referential-stability` (applied, weight 2)** — Vitest `@wordpress/api-fetch` mock declared at module level; stable references in mockReturnValue.

  6. **`test-failures-never-out-of-scope` (universal, weight 5)** — any baseline test failures encountered during iteration were fixed in scope or escalated; never passed with caveats.

- **Cross-task continuity**: One paragraph. ifm-6-3 (write strategy) will replace the `preview_only: true` envelope from ifm-6-1's apply handlers with the actual `wp_save_post_revision` → `update_post_meta` → `UsageIndexer::index_post()` write. The React island's banner ("Write integration pending — preview only") will become a success toast; the UI logic is already coded to handle either envelope. ifm-7-1 (per-change interactive surface) and ifm-7-2 (preview popup) consume the MassMigrationPage shell — the scope selector, the per-row Apply action affordances, the apply-all UX scaffolding are all interfaces ifm-7-* extend. ifm-6-review audits:
  - REST endpoint integration (Appendix B): the React island's apiFetch calls match ifm-6-1's contracts
  - Free/premium boundary (Appendix E): the new bundle does not leak into the free dist
  - Bundle-rebuild discipline applied (universal)
  - Playwright multi-layer assertion shape

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a `sessions` entry:
   - `id`: new session number (zero-padded)
   - `file`: `session-{NNN}.md`
   - `task_id`: `ifm-6-2`
   - `phase`: 6
   - `date`: today's actual date
   - `type`: `implementation`
   - `verdict`: pass / iterate / fail
   - `iterations`: from handoffs index
   - `lessons_applied`: `[wp-cross-plugin-hook-contract, bundle-rebuild-precondition-for-typescript-regressions, playwright-spec-multi-layer-assertion-shape, portal-container-radix, mock-referential-stability]`

Match the entry shape of recent sessions.

## Step 4 — Update the task index

Read `{spec_path}/tasks/index.yaml`. Edit the `ifm-6-2` entry:

- `status: passed` (if verdict is `pass`)
- `failure_count`: from handoffs
- `last_failure_reason`: empty if pass
- `deviations`: list of entries quoted from generator-result

Top-level:
- `current_phase`: stay at 6
- `next_task`: `ifm-6-3`

Increment `meta.deviation_tracking.current_count` if deviations were captured; add `ifm-6-2` to `tasks_with_deviations`.

## Step 5 — Evaluate diagrams

- **`overall-architecture.md`**: this task adds the first migration-admin React island. If the diagram enumerates admin React islands (section-usage-list is shown), add MassMigrationPage. If the diagram is more abstract, defer to ifm-6-review or note the addition with an inline note.
- **`crud-operations.md`**: no change in this task — writes are ifm-6-3's territory.
- **`reconciliation-flow.md`**: no change.

Flag in documentation-result which diagram updates were applied or deferred.

## Step 6 — Craft commit message

```
[ifm-6-2]: feat - Add Mass Migration admin page + React island

Registered new Mass Migration submenu under Config Editor (manage_options).
Added src/admin/mass-migration/ React island consuming ifm-6-1's REST endpoints
for preview/apply/apply-all flows. Last-indexed badge reads max(updated_at)
from /wce/v1/usage/sections-ranked (Shape A); rebuild button reuses existing
usage-rebuild.js driver (Shape A). Playwright spec at tests/e2e/premium/
mass-migration-admin.spec.ts pins Layer 1 UI + Layer 2 REST coverage. Free-build
leak audit confirms no premium symbols in free dist (AC-12).

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Adjust the Shape A/B descriptions to match the generator's actual decisions.

## Step 7 — Write process reflection

Write to `handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`.

## Step 8 — Report

Return per `templates/handoff/documentation-result.md`. Include: session number, task status, index updates, diagrams evaluated, commit message proposed, anomalies.

## Boundaries

- Do not modify source code or fixture files.
- Do not re-run tests / validation.
- Do not run git commands modifying state.
- Do not interpret the evaluator's verdict — pass through.

## Deviation template variant choice

This task uses `documentation/deviation.md` not `documentation/standard.md` because:

- **First premium admin React island** (the section-usage-list is a precedent, but this task's slug, position, and integration choices are new).
- **Two Shape A/B decisions** (last-indexed reading, rebuild integration) where either is valid — the chosen shape is a deviation candidate worth documenting.
- **Plan-prose vs codebase-convention divergence**: the plan said `src/premium/MassMigrationPage.tsx`; the codebase convention is `src/admin/mass-migration/main.tsx`. The integration-sites file corrected this; document the rationale.
- **Rebuild button integration choice surfaces JS-driver coupling**: if the generator chose Shape A (reuse usage-rebuild.js), the static JS dependency is documented for future evolution. If Shape B (re-implement in React), the JS file's pa-9.5-5 maintenance burden is reduced.
- **Browser-test fixture data dependencies** may have required fixture additions under `tests/e2e/fixtures/sections/` — document those.

If the generator reports zero deviations, the template degrades gracefully to "No deviations" + the cross-task continuity paragraph.
