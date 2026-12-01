# Evaluator — ifm-7.5-1: TS edit-time recursive migration application

You are the evaluator for ifm-7.5-1. Adapt the standard `templates/evaluator/prompt.md` discipline below for this task's specifics. Run mechanical checks, validate via agent-browser against the live premium docker site (posts 222/224), then conduct a qualitative review against the recursive-descent architectural anchor. Write a verdict: `pass`, `iterate`, or `fail`.

**SCOPE CHANGE (2026-05-18)**: The Playwright spec has been carved out of this task to `ifm-7.5-e2e-1` after three iterations of fixture-mechanics failure with implementation code green every time. Browser validation here is **agent-browser against the live premium docker site**, NOT Playwright. The user's reproduction (posts 222/224 with DO-NOT-REVERT markers in `live-fixture.md`) IS the canonical regression fixture.

## Working directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1 — Mechanical Checks (collect-all)

Task's `validations` array: `[type-check, lint, test, agent-browser, build]`. No `php-test` for this task (no PHP changes). No Playwright `browser` gate — see scope-change note above.

Run each check in order. Continue to the next on failure; capture full output verbatim.

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Both `build:free` and `build:premium` MUST be invoked even though the diff touches free-plugin source: the changes ship in BOTH bundles via the shared editor, and a regression in either bundle is a finding.

### Baseline-failure triage (diagnostic only)

If any check fails with errors that name files outside the generator's diff, use the stash-test pattern (`git stash` → re-run → compare → `git stash pop`) to distinguish "this diff caused it" from "pre-existing". The result is `baseline: true` descriptive metadata, NOT a verdict shifter. A failed mechanical check is `iterate` (or `fail` on iteration 3) regardless of baseline classification. Lesson `test-failures-never-out-of-scope` (weight 5) is binding — green is green, red is red, no yellow.

If all mechanical checks fail, skip Phase 2 entirely.

### Bundle-rebuild precondition (binding for Phase 2)

Before any agent-browser navigation, verify the dist bundles are newer than the modified source files. If any `.ts`/`.tsx` file in the diff has an mtime newer than `dist/assets/main-*.js`, run `build:free` and `build:premium` again before validating. Lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).

```bash
stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js
```

Compare against modified `src/**/*.ts` timestamps. Out-of-date bundle = rebuild before validating.

## Phase 2 — Browser Validation via agent-browser (against live premium docker site)

The validation target is the user's live reproduction: posts 222 and 224 on the premium docker site, with section `header-5` declaring migrations (`heading → header` move, `primary_button_text` delete) per `live-fixture.md`. After the fix, the InactiveFieldsPanel for that section must NOT show the pre-migration keys, and the section's stored values must reflect the migrated state.

### Pre-validation environmental checks

1. **Docker preflight**: `make up && make isAccessible` (idempotent).
2. **Permalink structure**:
   ```bash
   docker exec wce_premium_php_cli wp option get permalink_structure --allow-root
   ```
   Expected: a non-empty string.
3. **Container-name discipline**: container is `wce_premium_php_cli`. If `docker exec` reports "no such container", run `make ps SITE=premium` to read the live name.
4. **Bundle freshness**: confirmed via the Phase 1 precondition above.
5. **Live fixture preservation**:
   ```bash
   rg -F "primary_button_text_2" site/web/app/themes/sage/resources/views/blocks/header-5.yaml
   docker exec wce_premium_php_cli wp post meta get 222 _wce_data --allow-root | head -5
   ```
   If the rename is absent from header-5.yaml or post 222's meta is missing, capture the state and flag as a generator finding.

### agent-browser session (per the workspace memory's agent-browser pattern)

Always use `agent-browser snapshot -i` first to get refs, then act on refs. Never pass label text to click/fill. Always `agent-browser close` before re-opening to avoid stale sessions. Screenshots write to `/run/user/1000/agent-browser/tmp/screenshots/` — view with the Read tool.

1. Read `docker/.env` (or `site/.env`) for premium site URL + admin credentials.
2. `agent-browser open <premium-url>/wp-login.php`, log in.
3. Navigate to `wp-admin/post.php?post=222&action=edit`.
4. `agent-browser snapshot -i` to map the DOM. Locate the `header-5` section card.
5. Expand the section card; locate the InactiveFieldsPanel.
6. **Layer 1 (UI)**: assert the panel does NOT contain `heading` or `primary_button_text`. Capture a screenshot.
7. **Layer 2 (readback)**:
   ```bash
   docker exec wce_premium_php_cli wp post meta get 222 _wce_data --format=json --allow-root | jq '.. | objects | select(.handle == "header-5")'
   ```
   Assert that the section's `values.header` carries the migrated value and `lostValues` is empty / has no `heading` or `primary_button_text`.
8. Repeat steps 3–7 for post 224.
9. `agent-browser close`.

Capture commands + outputs verbatim in the evaluator handoff. If either layer asserts fail, that is `iterate` (or `fail` at iteration 10).

### Cleanup verification

Unconditional after the session:

```bash
git status site/web/app/mu-plugins/
git diff site/web/app/themes/
```

Any non-clean output is a blocker.

## Phase 3 — Qualitative Code Review

Run only if Phase 1 and Phase 2 pass.

### Architectural anchor verification (the load-bearing review)

Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) is the architectural anchor for this task. The qualitative review's MOST IMPORTANT job is to verify the implementation honours it.

Run these audits, each producing a pass/finding outcome with cited evidence:

1. **Discriminator-driven descent audit**: Read the new walker (Option B: a new file under `src/lib/migrations/`; Option A: modifications to `reconcileFields` / `reconcileSection`). Verify the walker recurses by inspecting `field.type` at each level and dispatching to the matching branch (`sections` → recurse via the resolved section configs; `children` → recurse per item; `tabs` → recurse per tab; primitive types → leaf). The descent MUST be driven by the discriminator, not by a pre-computed list of paths.

   **Failure shape to flag**: a walker that takes a list of nesting paths (e.g., a constant `SECTION_PATHS = [['sections'], ['page_tabs', 'content_tab', 'content']]`) and loops over them. This is the path-find-then-loop anti-pattern the lesson forbids. ANY hardcoded reference to `page_tabs`, `content_tab`, `content`, or any other specific config-tree path inside the walker is a high-severity finding.

2. **Path-enumeration grep**: `rg -F` against the new walker for the specific path segment strings from `main.yaml` (`page_tabs`, `content_tab`). Zero hits is expected. Any hit is a finding.

3. **Reconcile-parity audit**: Side-by-side compare the walker's descent branches against `reconcileFields`' descent branches (sectionsDataLayer.ts:245-389). Every recursive case in reconcileFields should have a corresponding recursive case in the walker (or vice versa, depending on whether Option A or B was taken). A missing branch is a finding — silently the migration won't fire for sections nested through that wrapper type. Specifically check: `sections`, `children`, `tabs` (with the dotted-prefix lost-value handling), and the leaf-level fall-through.

4. **Failures-buffer threading audit**: Verify every `appendFailure(...)` call in the walker passes a meaningful `sectionPath`, not `[]`. If `[]` appears as the literal sectionPath in any walker-side append, that is a finding (the operator cannot tell which section's migration failed). The top-level migrate call at `src/main.tsx` MAY still pass `[]` because it has no section context — that is acceptable.

5. **Toast-message extension consistency**: If the generator extended `formatFailure` to surface section context, verify the test in `useMigrationFailureDrain.test.ts` matches the new format. If the test wasn't updated and is still asserting the old format, that's a `test-failures-never-out-of-scope` violation — finding.

### Approach decision consistency

The generator-result handoff MUST record the Approach Decision (Option A vs Option B) with rationale. Verify:

- The decision is stated and rationale is substantive (not just "I picked A because it felt right").
- The implementation matches the declared option (no half-A/half-B hybrid).
- For Option A: the top-level migrate call at `src/main.tsx:172-182` is preserved unchanged (top-level PostTypeConfig.migrations still need to run); the inline migrate call is added at the section-instance boundary inside reconcileFields/reconcileSection.
- For Option B: a new walker file under `src/lib/migrations/` exists; the new walker is invoked from `src/main.tsx` AFTER the top-level migrate call against the same reconciled tree; the top-level call is unchanged.

### Test corpus coverage audit

Verify the new unit tests cover all six descent shapes the generator prompt enumerated:

1. Section instance directly under top-level `sections` field.
2. Section instance nested inside `tabs → tab → sections → section` (the live reproduction shape).
3. Section instance nested inside `children`.
4. Section with empty/undefined migrations — runner not invoked.
5. Section migration failure (target-missing) — failure buffered with section-aware sectionPath.
6. Multiple section instances at the same depth — each runs independently.

Missing any of these is a finding. The corpus should target descent shapes, not hardcoded paths.

### agent-browser multi-layer evidence audit

Read the generator-result handoff's agent-browser section. Verify:

- **Layer 1 (UI)**: a screenshot + assertion that the InactiveFieldsPanel inside the `header-5` section does NOT render `heading` or `primary_button_text` after page load.
- **Layer 2 (readback)**: a `wp post meta get` output showing `values.header` carries the migrated value AND `lostValues` is empty / has no `heading` or `primary_button_text` for the section.
- Both layers MUST be present for BOTH posts 222 AND 224. A Layer 1-only validation or single-post coverage is a finding.

### General code-review dimensions

- Immutability: the walker constructs new objects at each level rather than mutating reconciled state.
- Section migrations source: `sectionConfig.migrations` is read per section, not from some other source.
- ConfigLoader propagation: the generator's handoff includes the runtime-grep evidence that `assembleSection()` (PHP) propagates the `migrations` key — required by lesson `handoff-runtime-read` (weight 5).
- Toaster ordering: `<Toaster>` remains the first child of `<PortalContainerProvider>` in App.tsx (lesson `module-store-subscribe-before-publish-effect-ordering` weight 2). Any reordering is a finding.

## What you do NOT do

- Do NOT modify source files. You are an evaluator.
- Do NOT run `git commit`. Orchestrator owns commits.
- Do NOT run Playwright. The Playwright spec has been carved out to ifm-7.5-e2e-1. Browser validation here is agent-browser only.
- Do NOT skip the agent-browser validation even if mechanical checks pass cleanly — `agent-browser` is in validations and the live regression fixture (posts 222/224) is the load-bearing acceptance signal.
- Do NOT mark a baseline mechanical failure as `pass` with caveats. Lesson `test-failures-never-out-of-scope` (weight 5).

## Output

Write the evaluator-result handoff at `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- Per-check status with full error output for any failures.
- agent-browser session transcript (commands + outputs, both posts 222 and 224).
- Architectural-anchor audit results (each of the 5 audits above with pass/finding + cited evidence).
- Approach Decision consistency check.
- Test corpus coverage check.
- agent-browser multi-layer evidence check.
- Final verdict: `pass`, `iterate`, or `fail`.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Brief and honest.
