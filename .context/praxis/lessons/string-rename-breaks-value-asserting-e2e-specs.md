# String rename/rewrite breaks value-asserting e2e specs

**What we learned**: When a task renames or rewrites a user-facing string, e2e specs that assert that string *by value* — via `getByText(/…/)` / `getByRole('button', { name: /…/ })` regex locators, or via concrete-valued literals passed to `getByText('…')` — break even though the spec file is never diff-touched. The lockstep sweep therefore cannot key on diff-touched spec files, nor on the source-form interpolated literal (a spec that hardcodes a concrete argument won't match a `${placeholder}` literal). It must search the whole `tests/e2e/` tree by a **stable substring of the changed value**, with placeholders stripped, and search the human-readable stem for regex-locator forms. A non-empty match set forces a Playwright dispatch of every matched spec, overriding any "no e2e-asserted string changed" skip.

**Origin story**: sek-brand-application Phase 7 (sba-7-review, H1 + H2). sba-7-1 renamed the add-section button copy from "Add Component" to "Add a section"; three premium specs (`kitchen-sink`, `spot-check-live-preview-fragment-update`, `spot-check-relational-dropdown-data-refresh`) located the button by a `/add component/i` regex locator and all timed out — none was in the diff, so the scoped dispatch (3 diff-touched specs) never ran them. sba-7-2's straggler rewrite changed the migration-failure toast; `migrations-per-page.spec.ts` hardcoded the pre-rewrite copy with a concrete `nonexistent_path` argument, which the source-form `${to}` literal sweep could not match, so the dispatch was skipped entirely. All four slipped past both task evaluators and surfaced only at the phase-exit Playwright gate — a red gate under `test-failures-never-out-of-scope` (weight 5).

**When it applies**:
- Any task that renames or rewords a user-facing string that reaches the rendered DOM (button labels, toasts, banners, empty-state copy, alerts).
- Voice-pass / terminology-sweep / brand-rename phases where many string values change at once.
- Any phase whose exit gate includes a Playwright run — the lockstep must reach the e2e assertion surface, not just Vitest/PHPUnit.

**Counter-examples**:
- Internal-only renames (variable names, store keys, method names) that never render to the DOM — those are caught by type-check / orphan-key sweeps, not by e2e value assertions.
- A string change whose whole-tree substring sweep genuinely returns zero e2e matches — then no e2e dispatch is forced (but the sweep must actually run, not be assumed empty).

**Validation**: Authored from sek-brand-application sba-7-review (two independent High findings, H1 across three specs via regex locator, H2 across one spec via concrete-valued literal). Sharpens `enumerate-then-reconcile-for-completeness-contracts` (weight 3) onto the e2e surface; the failure mode (regex locators and concrete-argument literals defeating a full-literal `rg -F` sweep) is specific and mechanical enough to stand alone. The mechanical fix is codified in `templates/evaluator/prompt.md`'s Playwright-Dispatch Variant (changed-value substring sweep).
